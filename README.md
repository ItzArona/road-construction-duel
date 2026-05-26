# 甲乙两方同时动工 - 修路模拟系统

一个实验性的AI对话可视化项目，模拟两个AI模型（或随机数生成器）在二维平面上独立修路，最后比较路线偏差。

## 功能特性

- **两种运行模式**：
  - 随机数模式：带倾向的随机算法模拟修路
  - LLM推理模式：调用真实AI模型API进行决策

- **实时可视化**：
  - 左侧聊天面板显示双方的移动指令
  - 右侧Canvas实时绘制两条路径
  - 支持thinking内容展开/折叠

- **多API支持**：
  - OpenAI格式（兼容大多数API）
  - Anthropic格式
  - 流式响应支持

- **结果分析**：
  - 计算终点偏差（上下左右）
  - 判定输赢
  - 可视化路径对比

## 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本
```bash
npm run build
```

## 使用说明

### 随机数模式
1. 点击"设置"按钮
2. 选择"随机数模式"
3. 设置最大步数（建议10-20步）
4. 保存配置
5. 点击"开始施工"

### LLM模式
1. 点击"设置"按钮
2. 选择"LLM推理模式"
3. 配置甲方API：
   - API类型（OpenAI/Anthropic）
   - Base URL（如 https://api.openai.com）
   - API Key
   - 模型名称（如 gpt-4）
4. 配置乙方API（同上）
5. 设置最大步数
6. 保存配置
7. 点击"开始施工"

## 技术栈

- **前端框架**：React 18 + Vite
- **状态管理**：React Context + useReducer
- **绘图**：Canvas API
- **样式**：CSS（工业蓝图风格）
- **字体**：Orbitron + Courier Prime

## 项目结构

```
修路/
├── src/
│   ├── components/        # UI组件
│   │   ├── ChatPanel.jsx  # 聊天面板
│   │   ├── PathCanvas.jsx # 路径可视化
│   │   ├── SettingsPanel.jsx # 设置面板
│   │   ├── ResultPanel.jsx # 结果展示
│   │   ├── Message.jsx    # 消息组件
│   │   └── ThinkingBlock.jsx # Thinking折叠
│   ├── services/          # 核心服务
│   │   ├── llmService.js  # LLM API调用
│   │   ├── randomService.js # 随机数生成
│   │   └── pathCalculator.js # 路径计算
│   ├── hooks/             # React Hooks
│   │   └── useRoadBuilder.js # 修路逻辑
│   ├── context/           # 状态管理
│   │   └── AppContext.jsx
│   ├── utils/             # 工具函数
│   │   ├── systemPrompt.js # Prompt模板
│   │   └── validators.js  # 数值验证
│   └── styles/            # 样式文件
│       └── global.css
├── index.html
├── package.json
└── vite.config.js
```

## 核心机制

### 移动规则
- 起点：(0, 0)
- 每步返回JSON：`{"direction": "up/down/left/right", "distance": number}`
- 距离范围：-20 到 20
- 坐标范围：-1000 到 1000

### System Prompt
模型会收到：
- 当前坐标和起始坐标
- 已完成步数
- 要求返回JSON格式的移动指令
- **不告知目标方向**，保留随机性

### 独立执行
- 甲乙双方完全独立
- 互不知道对方的移动
- 只知道对方"修好了"某一步

### 结果判定
- 以甲方终点为基准
- 计算乙方的偏差（上/下/左/右）
- 偏差越大，乙方"修偏"越严重

## 设计理念

采用**工业蓝图风格**的视觉设计：
- 深蓝色背景 + 网格纹理
- 霓虹蓝色线条和高光
- 等宽字体 + 科技感标题字体
- 动画效果：淡入、滑入、脉冲

## 注意事项

1. **API配置**：确保API URL和Key正确，模型支持JSON格式输出
2. **步数设置**：建议不超过50步，避免API调用过多
3. **网络延迟**：LLM模式下每步需要等待API响应
4. **错误处理**：如果API返回无效JSON，会显示错误消息

### 隐私保护

- **API密钥安全**：所有API配置（Base URL、API Key、模型名称）仅存储在浏览器的localStorage中，不会被上传到任何服务器
- **本地存储**：配置和历史记录保存在本地，清除浏览器数据会丢失这些信息
- **Git忽略**：`.claude/` 目录已被添加到 `.gitignore`，不会泄露用户对话历史和配置
- **建议**：不要在公共设备上保存API密钥，使用完毕后可在设置中清空配置

## 开发计划

- [ ] 支持更多API格式
- [ ] 添加历史记录功能
- [ ] 导出路径数据
- [ ] 自定义起点和目标点
- [ ] 多人对战模式

## License

MIT
