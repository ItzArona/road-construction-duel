import { useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import Message from './Message';
import './ChatPanel.css';

export default function ChatPanel() {
  const { state } = useAppContext();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages]);

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <h2 className="chat-title">甲乙两方同时动工</h2>
        <div className="chat-status">
          {state.isRunning && (
            <span className="status-indicator running">
              <span className="pulse-dot"></span>
              进行中 - 步数: {state.currentStep}/{state.maxSteps}
            </span>
          )}
          {!state.isRunning && state.messages.length > 0 && (
            <span className="status-indicator completed">已完成</span>
          )}
        </div>
      </div>

      <div className="messages-container">
        {state.messages.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📐</div>
            <p>等待开始施工...</p>
          </div>
        )}

        {state.messages.map((message, index) => (
          <Message key={index} message={message} />
        ))}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
