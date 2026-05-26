import { useState } from 'react';
import './ThinkingBlock.css';

export default function ThinkingBlock({ content }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!content) return null;

  return (
    <div className="thinking-block">
      <button
        className="thinking-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="thinking-icon">{isExpanded ? '▼' : '▶'}</span>
        <span className="thinking-label">推理过程</span>
      </button>
      {isExpanded && (
        <div className="thinking-content">
          {content}
        </div>
      )}
    </div>
  );
}
