import { useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { callLLM } from '../services/llmService';
import { generateRandomMove, getPreferredDirection } from '../services/randomService';
import { updatePosition, calculateDeviation, determineWinner } from '../services/pathCalculator';
import { generateSystemPrompt, generatePositionUpdate } from '../utils/systemPrompt';
import { checkCollision, generateCollisionMessage } from '../utils/collisionDetector';
import { saveHistory } from '../services/historyService';

const PROJECT_TYPES = ['矿道', '桥', '公路', '隧道', '铁路', '运河'];

export function useRoadBuilder() {
  const { state, dispatch } = useAppContext();

  const startSession = useCallback(async () => {
    // 随机选择项目类型
    const projectType = PROJECT_TYPES[Math.floor(Math.random() * PROJECT_TYPES.length)];

    // 生成初始消息
    const initialMessages = [
      {
        party: 'A',
        type: 'intro',
        content: state.mode === 'llm'
          ? `大家注意，我是${state.partyAConfig.model}`
          : '大家注意',
        timestamp: Date.now()
      },
      {
        party: 'A',
        type: 'intro',
        content: `我们要合作修一条${projectType}`,
        timestamp: Date.now() + 1
      },
      {
        party: 'A',
        type: 'intro',
        content: '谁修偏谁是给',
        timestamp: Date.now() + 2
      }
    ];

    dispatch({
      type: 'START_SESSION',
      payload: { projectType, initialMessages }
    });

    // 捕获当前配置
    const currentMode = state.mode;
    const currentMaxSteps = state.maxSteps;
    const currentPartyAConfig = state.partyAConfig;
    const currentPartyBConfig = state.partyBConfig;

    // 开始执行步骤
    setTimeout(() => {
      executeSteps(projectType, currentMode, currentMaxSteps, currentPartyAConfig, currentPartyBConfig, initialMessages);
    }, 1000);
  }, [state.mode, state.maxSteps, state.partyAConfig, state.partyBConfig, dispatch]);

  const executeSteps = async (projectType, mode, maxSteps, partyAConfig, partyBConfig, initialMessages) => {
    // 初始化对话历史
    const partyAHistory = [
      { role: 'system', content: generateSystemPrompt('A', projectType) }
    ];
    const partyBHistory = [
      { role: 'system', content: generateSystemPrompt('B', projectType) }
    ];

    let partyAPos = { x: 0, y: 0 };
    let partyBPos = { x: 0, y: 0 };

    // 累积路径用于保存历史
    const partyAPathAccumulator = [{ x: 0, y: 0 }];
    const partyBPathAccumulator = [{ x: 0, y: 0 }];
    // 初始化消息累积器，包含初始消息
    const messagesAccumulator = [...initialMessages];

    const executeMove = async (party, currentPos, history, stepCount) => {
      const config = party === 'A' ? partyAConfig : partyBConfig;

      try {
        let command, thinking, rawContent;

        if (mode === 'random') {
          // 随机模式
          const preferredDir = getPreferredDirection(stepCount);
          command = generateRandomMove(currentPos, preferredDir);
          thinking = null;
          rawContent = JSON.stringify(command);
        } else {
          // LLM模式
          const positionPrompt = generatePositionUpdate(currentPos, { x: 0, y: 0 }, stepCount);
          const messages = [...history, { role: 'user', content: positionPrompt }];

          const result = await callLLM(config, messages, (chunk) => {
            // 流式输出回调（可以用于实时显示）
          });

          command = result.command;
          thinking = result.thinking;
          rawContent = result.rawContent;
        }

        // 第一步限制：最大移动距离为5
        if (stepCount === 0) {
          const maxFirstStepDistance = 5;
          if (Math.abs(command.distance) > maxFirstStepDistance) {
            command.distance = Math.sign(command.distance) * maxFirstStepDistance;
          }
        }

        // 更新位置
        const newPos = updatePosition(currentPos, command.direction, command.distance);

        // 添加消息
        const messagePayload = {
          party,
          type: 'move',
          command,
          thinking,
          rawContent,
          position: newPos,
          timestamp: Date.now()
        };
        dispatch({
          type: 'ADD_MESSAGE',
          payload: messagePayload
        });
        messagesAccumulator.push(messagePayload);

        // 更新路径
        dispatch({
          type: 'UPDATE_PATH',
          payload: { party, position: newPos }
        });

        // 同时更新累积器用于历史保存
        if (party === 'A') {
          partyAPathAccumulator.push(newPos);
        } else {
          partyBPathAccumulator.push(newPos);
        }

        return { command, newPos, thinking, rawContent };
      } catch (error) {
        console.error(`${party}方移动失败:`, error);

        const errorPayload = {
          party,
          type: 'error',
          content: error.message,
          timestamp: Date.now()
        };
        dispatch({
          type: 'ADD_MESSAGE',
          payload: errorPayload
        });
        messagesAccumulator.push(errorPayload);

        return null;
      }
    };

    for (let step = 0; step < maxSteps; step++) {
      // 甲方移动
      const partyAResult = await executeMove('A', partyAPos, partyAHistory, step);
      let partyAOldY = partyAPos.y;
      if (partyAResult) {
        partyAPos = partyAResult.newPos;
      }

      // 乙方移动
      const partyBResult = await executeMove('B', partyBPos, partyBHistory, step);
      let partyBOldY = partyBPos.y;
      if (partyBResult) {
        partyBPos = partyBResult.newPos;
      }

      // 双方都移动完后，检查是否可以继承坐标
      if (partyAResult && partyBResult) {
        // 检查甲方是否可以继承乙方的x坐标
        if (Math.abs(partyAPos.y - partyBPos.y) < 0.1 && Math.abs(partyAOldY - partyAPos.y) < 0.1) {
          // y坐标相同且甲方这轮没有改变y，可以瞬移到乙方的x坐标
          if (partyBPos.x > partyAPos.x) {
            console.log(`甲方瞬移: (${partyAPos.x}, ${partyAPos.y}) → (${partyBPos.x}, ${partyAPos.y})`);
            partyAPos.x = partyBPos.x;
            // 替换路径中的最后一个点为瞬移后的位置
            dispatch({
              type: 'UPDATE_PATH',
              payload: { party: 'A', position: partyAPos, replace: true }
            });
            // 更新累积器
            partyAPathAccumulator[partyAPathAccumulator.length - 1] = { ...partyAPos };
          }
        }

        // 检查乙方是否可以继承甲方的x坐标
        if (Math.abs(partyBPos.y - partyAPos.y) < 0.1 && Math.abs(partyBOldY - partyBPos.y) < 0.1) {
          // y坐标相同且乙方这轮没有改变y，可以瞬移到甲方的x坐标
          if (partyAPos.x > partyBPos.x) {
            console.log(`乙方瞬移: (${partyBPos.x}, ${partyBPos.y}) → (${partyAPos.x}, ${partyBPos.y})`);
            partyBPos.x = partyAPos.x;
            // 替换路径中的最后一个点为瞬移后的位置
            dispatch({
              type: 'UPDATE_PATH',
              payload: { party: 'B', position: partyBPos, replace: true }
            });
            // 更新累积器
            partyBPathAccumulator[partyBPathAccumulator.length - 1] = { ...partyBPos };
          }
        }
      }

      // 更新对话历史（使用可能瞬移后的坐标）
      if (partyAResult) {
        partyAHistory.push(
          { role: 'user', content: generatePositionUpdate(partyAPos, { x: 0, y: 0 }, step + 1) },
          { role: 'assistant', content: partyAResult.rawContent || JSON.stringify(partyAResult.command) }
        );
      }

      if (partyBResult) {
        partyBHistory.push(
          { role: 'user', content: generatePositionUpdate(partyBPos, { x: 0, y: 0 }, step + 1) },
          { role: 'assistant', content: partyBResult.rawContent || JSON.stringify(partyBResult.command) }
        );
      }

      // 检测碰撞
      if (partyAResult && partyBResult) {
        const collision = checkCollision(partyAPos, partyBPos, 5);

        if (collision.isColliding) {
          // 生成碰撞提醒消息
          const collisionMessageA = generateCollisionMessage('A', partyAPos, partyBPos, 'B');
          const collisionMessageB = generateCollisionMessage('B', partyBPos, partyAPos, 'A');

          // 添加碰撞提醒到消息历史
          const collisionPayloadA = {
            party: 'A',
            type: 'collision',
            content: collisionMessageA,
            timestamp: Date.now()
          };
          const collisionPayloadB = {
            party: 'B',
            type: 'collision',
            content: collisionMessageB,
            timestamp: Date.now()
          };

          dispatch({
            type: 'ADD_MESSAGE',
            payload: collisionPayloadA
          });
          messagesAccumulator.push(collisionPayloadA);

          dispatch({
            type: 'ADD_MESSAGE',
            payload: collisionPayloadB
          });
          messagesAccumulator.push(collisionPayloadB);

          // 将碰撞信息添加到对话历史（让模型知道）
          partyAHistory.push({
            role: 'user',
            content: collisionMessageA
          });

          partyBHistory.push({
            role: 'user',
            content: collisionMessageB
          });

          // 短暂延迟，让用户看到碰撞提醒
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      dispatch({ type: 'INCREMENT_STEP' });

      // 短暂延迟，让动画更流畅
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    // 计算结果
    const deviation = calculateDeviation(partyAPos, partyBPos);
    const winner = determineWinner(deviation);

    dispatch({
      type: 'END_SESSION',
      payload: {
        deviation,
        winner,
        partyAEndPos: partyAPos,
        partyBEndPos: partyBPos
      }
    });

    // 自动保存历史记录（使用正确的格式）
    const record = {
      mode,
      projectType,
      maxSteps,
      messages: messagesAccumulator,
      partyAPath: partyAPathAccumulator,
      partyBPath: partyBPathAccumulator,
      result: {
        deviation,
        winner,
        partyAEndPos: partyAPos,
        partyBEndPos: partyBPos
      },
      partyAConfig,
      partyBConfig
    };
    saveHistory(record);
  };

  return {
    startSession,
    isRunning: state.isRunning
  };
}
