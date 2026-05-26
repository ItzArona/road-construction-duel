import { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext();

const STORAGE_KEY = 'road_builder_config';

// 从localStorage加载配置
function loadConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('加载配置失败:', error);
  }
  return null;
}

// 保存配置到localStorage
function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (error) {
    console.error('保存配置失败:', error);
  }
}

const savedConfig = loadConfig();

const initialState = {
  // 配置
  mode: savedConfig?.mode || 'random', // 'random' | 'llm'
  maxSteps: savedConfig?.maxSteps || 10,
  partyAConfig: savedConfig?.partyAConfig || {
    baseURL: '',
    apiKey: '',
    model: '',
    apiType: 'openai', // 'openai' | 'anthropic'
    thinkingBudget: '' // 可选：数字(-1到32000)或模式(low/medium/high/xhigh)
  },
  partyBConfig: savedConfig?.partyBConfig || {
    baseURL: '',
    apiKey: '',
    model: '',
    apiType: 'openai',
    thinkingBudget: ''
  },

  // 运行状态
  isRunning: false,
  currentStep: 0,
  projectType: '', // 矿道/桥/公路等

  // 路径数据
  partyAPath: [{ x: 0, y: 0 }],
  partyBPath: [{ x: 0, y: 0 }],

  // 消息历史
  messages: [],

  // 结果
  result: null,

  // UI状态
  currentView: 'main', // 'main' | 'settings' | 'result'
};

function appReducer(state, action) {
  let newState;

  switch (action.type) {
    case 'SET_CONFIG':
      newState = { ...state, ...action.payload };
      break;

    case 'SET_MODE':
      newState = { ...state, mode: action.payload };
      break;

    case 'SET_MAX_STEPS':
      newState = { ...state, maxSteps: action.payload };
      break;

    case 'SET_PARTY_CONFIG':
      newState = {
        ...state,
        [`party${action.payload.party}Config`]: {
          ...state[`party${action.payload.party}Config`],
          ...action.payload.config
        }
      };
      break;

    case 'START_SESSION':
      newState = {
        ...state,
        isRunning: true,
        currentStep: 0,
        projectType: action.payload.projectType,
        partyAPath: [{ x: 0, y: 0 }],
        partyBPath: [{ x: 0, y: 0 }],
        messages: action.payload.initialMessages || [],
        result: null,
        currentView: 'main'
      };
      break;

    case 'ADD_MESSAGE':
      newState = {
        ...state,
        messages: [...state.messages, action.payload]
      };
      break;

    case 'UPDATE_PATH':
      const pathKey = `party${action.payload.party}Path`;
      if (action.payload.replace) {
        // 替换最后一个点（用于瞬移）
        const newPath = [...state[pathKey]];
        newPath[newPath.length - 1] = action.payload.position;
        newState = {
          ...state,
          [pathKey]: newPath
        };
      } else {
        // 追加新点
        newState = {
          ...state,
          [pathKey]: [...state[pathKey], action.payload.position]
        };
      }
      break;

    case 'INCREMENT_STEP':
      newState = {
        ...state,
        currentStep: state.currentStep + 1
      };
      break;

    case 'END_SESSION':
      newState = {
        ...state,
        isRunning: false,
        result: action.payload,
        currentView: 'result'
      };
      break;

    case 'SET_VIEW':
      newState = {
        ...state,
        currentView: action.payload
      };
      break;

    case 'RESET':
      newState = {
        ...initialState,
        // 保留配置
        mode: state.mode,
        maxSteps: state.maxSteps,
        partyAConfig: state.partyAConfig,
        partyBConfig: state.partyBConfig
      };
      break;

    default:
      newState = state;
  }

  // 保存配置到localStorage（只保存配置相关的字段）
  if (['SET_CONFIG', 'SET_MODE', 'SET_MAX_STEPS', 'SET_PARTY_CONFIG'].includes(action.type)) {
    saveConfig({
      mode: newState.mode,
      maxSteps: newState.maxSteps,
      partyAConfig: newState.partyAConfig,
      partyBConfig: newState.partyBConfig
    });
  }

  return newState;
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
}
