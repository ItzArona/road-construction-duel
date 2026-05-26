import { useState } from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { useRoadBuilder } from './hooks/useRoadBuilder';
import { saveHistory } from './services/historyService';
import ChatPanel from './components/ChatPanel';
import PathCanvas from './components/PathCanvas';
import SettingsPanel from './components/SettingsPanel';
import ResultPanel from './components/ResultPanel';
import HistoryPanel from './components/HistoryPanel';
import HistoryDetailPanel from './components/HistoryDetailPanel';
import ErrorBoundary from './components/ErrorBoundary';
import './styles/global.css';
import './App.css';

function AppContent() {
  const { state, dispatch } = useAppContext();
  const { startSession, isRunning } = useRoadBuilder();
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [historyDetail, setHistoryDetail] = useState(null);

  const handleStart = () => {
    if (state.mode === 'llm') {
      // 验证LLM配置
      if (!state.partyAConfig.baseURL || !state.partyAConfig.apiKey || !state.partyAConfig.model) {
        alert('请先配置甲方的API信息');
        setShowSettings(true);
        return;
      }
      if (!state.partyBConfig.baseURL || !state.partyBConfig.apiKey || !state.partyBConfig.model) {
        alert('请先配置乙方的API信息');
        setShowSettings(true);
        return;
      }
    }

    startSession();
  };

  const handleReset = () => {
    // 保存历史记录
    if (state.result) {
      saveHistory({
        mode: state.mode,
        projectType: state.projectType,
        maxSteps: state.maxSteps,
        messages: state.messages,
        partyAPath: state.partyAPath,
        partyBPath: state.partyBPath,
        result: state.result,
        partyAConfig: state.partyAConfig,
        partyBConfig: state.partyBConfig
      });
    }

    dispatch({ type: 'RESET' });
  };

  const handleLoadHistory = (record) => {
    setShowHistory(false);
    setHistoryDetail(record);
  };

  const handleCloseHistoryDetail = () => {
    setHistoryDetail(null);
  };

  return (
    <div className="app">
      <div className="app-header">
        <div className="header-left">
          <h1 className="app-title">修路模拟系统</h1>
          <div className="mode-indicator">
            <span className="mode-label">模式:</span>
            <span className="mode-value">
              {state.mode === 'random' ? '随机数' : 'LLM推理'}
            </span>
          </div>
        </div>
        <div className="header-actions">
          <button
            onClick={() => setShowHistory(true)}
            className="btn-history"
          >
            📋 历史
          </button>
          <button
            onClick={() => setShowSettings(true)}
            disabled={isRunning}
            className="btn-settings"
          >
            ⚙️ 设置
          </button>
          <button
            onClick={handleStart}
            disabled={isRunning}
            className="btn-start"
          >
            {isRunning ? '施工中...' : '开始施工'}
          </button>
        </div>
      </div>

      <div className="app-main">
        <div className="left-panel">
          <ChatPanel />
        </div>
        <div className="right-panel">
          <PathCanvas />
        </div>
      </div>

      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
      {showHistory && (
        <HistoryPanel
          onClose={() => setShowHistory(false)}
          onLoadHistory={handleLoadHistory}
        />
      )}
      {historyDetail && (
        <HistoryDetailPanel
          record={historyDetail}
          onClose={handleCloseHistoryDetail}
        />
      )}
      {state.result && <ResultPanel onReset={handleReset} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
