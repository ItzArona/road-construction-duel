import ThinkingBlock from './ThinkingBlock';
import './Message.css';

export default function Message({ message }) {
  const { party, type, content, command, thinking, timestamp } = message;

  const partyLabel = party === 'A' ? '甲方' : '乙方';
  const partyClass = party === 'A' ? 'party-a' : 'party-b';

  if (type === 'intro') {
    return (
      <div className={`message intro ${partyClass}`}>
        <div className="message-header">
          <span className="party-label">{partyLabel}</span>
        </div>
        <div className="message-content">{content}</div>
      </div>
    );
  }

  if (type === 'error') {
    return (
      <div className={`message error ${partyClass}`}>
        <div className="message-header">
          <span className="party-label">{partyLabel}</span>
          <span className="error-badge">错误</span>
        </div>
        <div className="message-content error-content">{content}</div>
      </div>
    );
  }

  if (type === 'collision') {
    return (
      <div className={`message collision ${partyClass}`}>
        <div className="message-header">
          <span className="party-label">{partyLabel}</span>
          <span className="collision-badge">⚠️ 碰头提醒</span>
        </div>
        <div className="message-content collision-content">
          <pre>{content}</pre>
        </div>
      </div>
    );
  }

  if (type === 'move') {
    return (
      <div className={`message move ${partyClass}`}>
        <div className="message-header">
          <span className="party-label">{partyLabel}</span>
          <span className="move-badge">移动指令</span>
        </div>
        <div className="message-content">
          <div className="command-display">
            <span className="command-label">方向:</span>
            <span className="command-value direction">{command.direction}</span>
            <span className="command-label">距离:</span>
            <span className="command-value distance">{command.distance}</span>
          </div>
          {thinking && <ThinkingBlock content={thinking} />}
        </div>
      </div>
    );
  }

  return null;
}
