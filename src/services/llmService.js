// LLM API 调用服务（支持多种格式）

import { validateMoveCommand } from '../utils/validators.js';

// 从文本中提取JSON
function extractJSON(text) {
  // 尝试直接解析
  try {
    return JSON.parse(text);
  } catch (e) {
    // 尝试提取代码块中的JSON
    const codeBlockMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
    if (codeBlockMatch) {
      try {
        return JSON.parse(codeBlockMatch[1]);
      } catch (e2) {
        // 继续尝试其他方法
      }
    }

    // 尝试提取任何包含direction和distance的JSON对象（更宽松的匹配）
    const jsonMatches = text.matchAll(/\{[^{}]*\}/g);
    for (const match of jsonMatches) {
      try {
        const obj = JSON.parse(match[0]);
        if (obj.direction && obj.distance !== undefined) {
          return obj;
        }
      } catch (e) {
        continue;
      }
    }

    // 尝试提取嵌套的JSON对象
    const nestedMatch = text.match(/\{[\s\S]*?"direction"[\s\S]*?"distance"[\s\S]*?\}/);
    if (nestedMatch) {
      try {
        return JSON.parse(nestedMatch[0]);
      } catch (e) {
        // 继续
      }
    }

    // 最后尝试：查找direction和distance字段并手动构建
    const dirMatch = text.match(/"direction"\s*:\s*"(up|down|left|right)"/i);
    const distMatch = text.match(/"distance"\s*:\s*(-?\d+(?:\.\d+)?)/);

    if (dirMatch && distMatch) {
      return {
        direction: dirMatch[1].toLowerCase(),
        distance: parseFloat(distMatch[1])
      };
    }

    throw new Error('无法从响应中提取有效的JSON');
  }
}

// 提取thinking内容
function extractThinking(text) {
  // 尝试提取 <thinking> 标签
  const thinkingMatch = text.match(/<thinking>([\s\S]*?)<\/thinking>/);
  if (thinkingMatch) {
    return {
      hasThinking: true,
      thinking: thinkingMatch[1].trim(),
      content: text.replace(/<thinking>[\s\S]*?<\/thinking>/g, '').trim()
    };
  }

  // 尝试提取 <think> 标签（某些模型使用这个）
  const thinkMatch = text.match(/<think>([\s\S]*?)<\/think>/);
  if (thinkMatch) {
    return {
      hasThinking: true,
      thinking: thinkMatch[1].trim(),
      content: text.replace(/<think>[\s\S]*?<\/think>/g, '').trim()
    };
  }

  // 尝试提取 reasoning 或 thought 字段（某些API返回结构化思考）
  try {
    const parsed = JSON.parse(text);
    if (parsed.reasoning || parsed.thought) {
      return {
        hasThinking: true,
        thinking: parsed.reasoning || parsed.thought,
        content: JSON.stringify({ direction: parsed.direction, distance: parsed.distance })
      };
    }
  } catch (e) {
    // 不是JSON，继续
  }

  return { hasThinking: false, content: text };
}

// OpenAI 格式调用
async function callOpenAIFormat(config, messages, onChunk) {
  const requestBody = {
    model: config.model,
    messages,
    stream: true,
    temperature: 0.7
  };

  // 添加thinking预算（如果配置了）
  if (config.thinkingBudget) {
    const budget = config.thinkingBudget.trim();
    if (budget) {
      // 判断是数字还是模式
      if (/^-?\d+$/.test(budget)) {
        const num = parseInt(budget);
        if (num >= -1 && num <= 32000) {
          requestBody.reasoning_effort = num;
        }
      } else if (['low', 'medium', 'high', 'xhigh'].includes(budget.toLowerCase())) {
        requestBody.reasoning_effort = budget.toLowerCase();
      }
    }
  }

  // 创建超时控制器
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60秒超时

  try {
    const response = await fetch(`${config.baseURL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    if (!response.ok) {
      clearTimeout(timeoutId);
      throw new Error(`API 请求失败: ${response.status} ${response.statusText}`);
    }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullContent = '';
  let fullReasoning = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') continue;

        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices?.[0]?.delta;

          // 提取普通内容
          const content = delta?.content || '';
          if (content) {
            fullContent += content;
            onChunk?.(content);
          }

          // 提取reasoning内容
          const reasoning = delta?.reasoning_content || '';
          if (reasoning) {
            fullReasoning += reasoning;
          }
        } catch (e) {
          // 忽略解析错误
        }
      }
    }
  }

  clearTimeout(timeoutId);
  return { content: fullContent, reasoning: fullReasoning };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('API 请求超时（60秒）');
    }
    throw error;
  }
}

// Anthropic 格式调用
async function callAnthropicFormat(config, messages, onChunk) {
  // 分离system消息
  const systemMessage = messages.find(m => m.role === 'system');
  const userMessages = messages.filter(m => m.role !== 'system');

  const requestBody = {
    model: config.model,
    max_tokens: 1024,
    system: systemMessage?.content || '',
    messages: userMessages,
    stream: true
  };

  // 添加thinking预算（如果配置了）
  if (config.thinkingBudget) {
    const budget = config.thinkingBudget.trim();
    if (budget) {
      // Anthropic的extended thinking配置
      // 只支持数字token预算，必须小于max_tokens
      if (/^\d+$/.test(budget)) {
        const num = parseInt(budget);
        if (num >= 1024 && num <= 10000) {
          // 确保budget_tokens小于max_tokens
          const maxTokens = Math.max(num + 1024, 4096);
          requestBody.max_tokens = maxTokens;
          requestBody.thinking = {
            type: 'enabled',
            budget_tokens: num
          };
        }
      }
      // 注意：Anthropic不支持字符串模式（low/medium/high）
      // 这些模式仅适用于OpenAI格式
    }
  }

  // 创建超时控制器
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000); // 60秒超时

  try {
    const response = await fetch(`${config.baseURL}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    if (!response.ok) {
      clearTimeout(timeoutId);
      throw new Error(`API 请求失败: ${response.status} ${response.statusText}`);
    }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullContent = '';
  let fullThinking = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);

        try {
          const parsed = JSON.parse(data);

          if (parsed.type === 'content_block_delta') {
            // 处理文本内容
            const content = parsed.delta?.text || '';
            if (content) {
              fullContent += content;
              onChunk?.(content);
            }

            // 处理thinking内容
            const thinking = parsed.delta?.thinking || '';
            if (thinking) {
              fullThinking += thinking;
            }
          }
        } catch (e) {
          // 忽略解析错误
        }
      }
    }
  }

  clearTimeout(timeoutId);
  return { content: fullContent, reasoning: fullThinking };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('API 请求超时（60秒）');
    }
    throw error;
  }
}

// 主调用函数
export async function callLLM(config, messages, onChunk) {
  let result;

  if (config.apiType === 'anthropic') {
    result = await callAnthropicFormat(config, messages, onChunk);
  } else {
    // 默认使用OpenAI格式
    result = await callOpenAIFormat(config, messages, onChunk);
  }

  // 处理返回结果
  let fullContent, reasoning;
  if (typeof result === 'string') {
    // 旧版本或无thinking的响应返回字符串
    fullContent = result;
    reasoning = null;
  } else {
    // 带thinking的响应返回对象 { content, reasoning }
    fullContent = result.content;
    reasoning = result.reasoning;
  }

  console.log('LLM原始响应:', { content: fullContent, reasoning: reasoning?.substring(0, 100) });

  // 如果有reasoning内容，包装成<thinking>标签
  let processedContent = fullContent;
  if (reasoning && reasoning.trim()) {
    processedContent = `<thinking>${reasoning}</thinking>\n${fullContent}`;
  }

  // 提取thinking和JSON
  const { hasThinking, thinking, content } = extractThinking(processedContent);
  console.log('提取thinking后:', { hasThinking, thinking: thinking?.substring(0, 100), content });

  const moveCommand = extractJSON(content);
  console.log('提取的移动指令:', moveCommand);

  // 验证指令
  const validation = validateMoveCommand(moveCommand);
  if (!validation.valid) {
    throw new Error(`无效的移动指令: ${validation.error}`);
  }

  return {
    command: validation.value,
    thinking: hasThinking ? thinking : null,
    rawContent: processedContent
  };
}
