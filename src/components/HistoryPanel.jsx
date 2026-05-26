import { useState, useEffect } from 'react';
import { getHistory, deleteHistory, clearAllHistory, exportHistoryAsJSON, exportAllHistoryAsJSON } from '../services/historyService';
import './HistoryPanel.css';

export default function HistoryPanel({ onClose, onLoadHistory }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    setHistory(getHistory());
  };

  const handleDelete = (id) => {
    if (confirm('确定要删除这条记录吗？')) {
      deleteHistory(id);
      loadHistory();
    }
  };

  const handleClearAll = () => {
    if (confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
      clearAllHistory();
      loadHistory();
    }
  };

  const handleExport = (id) => {
    exportHistoryAsJSON(id);
  };

  const handleExportAll = () => {
    if (exportAllHistoryAsJSON()) {
      alert('导出成功！');
    } else {
      alert('没有可导出的记录');
    }
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="history-overlay">
      <div className="history-panel">
        <div className="history-header">
          <h2 className="history-title">历史记录</h2>
          <div className="header-actions">
            {history.length > 0 && (
              <>
                <button onClick={handleExportAll} className="btn-export-all">
                  导出全部
                </button>
                <button onClick={handleClearAll} className="btn-clear">
                  清空全部
                </button>
              </>
            )}
            <button className="close-btn" onClick={onClose}>✕</button>
          </div>
        </div>

        <div className="history-content">
          {history.length === 0 ? (
            <div className="empty-history">
              <div className="empty-icon">📋</div>
              <p>暂无历史记录</p>
            </div>
          ) : (
            <div className="history-list">
              {history.map((record) => (
                <div key={record.id} className="history-item">
                  <div className="item-header">
                    <div className="item-info">
                      <span className="item-project">{record.projectType}</span>
                      <span className="item-mode">
                        {record.mode === 'llm' ? 'LLM模式' : '随机数模式'}
                      </span>
                      <span className="item-steps">{record.maxSteps}步</span>
                    </div>
                    <span className="item-date">{formatDate(record.timestamp)}</span>
                  </div>

                  {record.mode === 'llm' && (
                    <div className="item-models">
                      <span className="model-label">甲:</span>
                      <span className="model-name">{record.partyAConfig.model}</span>
                      <span className="model-label">乙:</span>
                      <span className="model-name">{record.partyBConfig.model}</span>
                    </div>
                  )}

                  <div className="item-result">
                    <span className="result-label">偏差:</span>
                    <span className="result-value">
                      {record.result.deviation.totalDistance.toFixed(2)}
                    </span>
                  </div>

                  <div className="item-actions">
                    <button
                      onClick={() => onLoadHistory(record)}
                      className="btn-view"
                    >
                      查看详情
                    </button>
                    <button
                      onClick={() => handleExport(record.id)}
                      className="btn-export"
                    >
                      导出JSON
                    </button>
                    <button
                      onClick={() => handleDelete(record.id)}
                      className="btn-delete"
                    >
                      删除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
