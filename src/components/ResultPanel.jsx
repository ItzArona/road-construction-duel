import { useAppContext } from '../context/AppContext';
import './ResultPanel.css';

export default function ResultPanel({ onReset }) {
  const { state } = useAppContext();

  if (!state.result) return null;

  const { deviation, winner, partyAEndPos, partyBEndPos } = state.result;

  return (
    <div className="result-overlay">
      <div className="result-panel">
        <div className="result-header">
          <h2 className="result-title">施工结果</h2>
        </div>

        <div className="result-content">
          <section className="result-section">
            <h3 className="section-title">终点坐标</h3>
            <div className="coordinates-grid">
              <div className="coord-item party-a">
                <span className="coord-label">甲方</span>
                <span className="coord-value">
                  ({partyAEndPos.x.toFixed(2)}, {partyAEndPos.y.toFixed(2)})
                </span>
              </div>
              <div className="coord-item party-b">
                <span className="coord-label">乙方</span>
                <span className="coord-value">
                  ({partyBEndPos.x.toFixed(2)}, {partyBEndPos.y.toFixed(2)})
                </span>
              </div>
            </div>
          </section>

          <section className="result-section">
            <h3 className="section-title">偏差分析</h3>
            <div className="deviation-grid">
              {deviation.up > 0 && (
                <div className="deviation-item">
                  <span className="deviation-label">上偏</span>
                  <span className="deviation-value">{deviation.up.toFixed(2)}</span>
                </div>
              )}
              {deviation.down > 0 && (
                <div className="deviation-item">
                  <span className="deviation-label">下偏</span>
                  <span className="deviation-value">{deviation.down.toFixed(2)}</span>
                </div>
              )}
              {deviation.left > 0 && (
                <div className="deviation-item">
                  <span className="deviation-label">左偏</span>
                  <span className="deviation-value">{deviation.left.toFixed(2)}</span>
                </div>
              )}
              {deviation.right > 0 && (
                <div className="deviation-item">
                  <span className="deviation-label">右偏</span>
                  <span className="deviation-value">{deviation.right.toFixed(2)}</span>
                </div>
              )}
              <div className="deviation-item total">
                <span className="deviation-label">总偏差</span>
                <span className="deviation-value">{deviation.totalDistance.toFixed(2)}</span>
              </div>
            </div>
          </section>

          <section className="result-section">
            <h3 className="section-title">判定结果</h3>
            <div className={`winner-display ${winner.winner}`}>
              {winner.winner === 'draw' ? (
                <div className="winner-message">
                  <span className="winner-icon">🎯</span>
                  <span className="winner-text">{winner.message}</span>
                </div>
              ) : (
                <div className="winner-message">
                  <span className="winner-icon">⚠️</span>
                  <span className="winner-text">{winner.message}</span>
                  {winner.details && (
                    <div className="winner-details">
                      {Object.values(winner.details).filter(Boolean).map((detail, i) => (
                        <span key={i} className="detail-item">{detail}</span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="result-footer">
          <button onClick={onReset} className="btn-primary">重新开始</button>
        </div>
      </div>
    </div>
  );
}
