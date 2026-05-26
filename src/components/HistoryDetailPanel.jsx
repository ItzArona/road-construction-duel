import { useEffect, useRef } from 'react';
import Message from './Message';
import './HistoryDetailPanel.css';

export default function HistoryDetailPanel({ record, onClose }) {
  const canvasRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    drawPath();
  }, [record]);

  const drawPath = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#0a1929';
    ctx.fillRect(0, 0, width, height);

    // 计算边界
    const allPoints = [...record.partyAPath, ...record.partyBPath];
    let minX = 0, maxX = 0, minY = 0, maxY = 0;

    allPoints.forEach(pos => {
      minX = Math.min(minX, pos.x);
      maxX = Math.max(maxX, pos.x);
      minY = Math.min(minY, pos.y);
      maxY = Math.max(maxY, pos.y);
    });

    console.log('历史记录Canvas - 边界:', { minX, maxX, minY, maxY });

    const rangeX = Math.max(Math.abs(minX), Math.abs(maxX), 50) * 1.2;
    const rangeY = Math.max(Math.abs(minY), Math.abs(maxY), 50) * 1.2;
    const maxRange = Math.max(rangeX, rangeY);

    console.log('历史记录Canvas - 显示范围:', maxRange);

    const scale = Math.min(width, height) / (maxRange * 2);
    const centerX = width / 2;
    const centerY = height / 2;

    console.log('历史记录Canvas - 缩放和中心:', { scale, centerX, centerY, width, height });

    const toCanvasX = (x) => centerX + x * scale;
    const toCanvasY = (y) => centerY - y * scale; // Y轴向上为正

    // 绘制网格
    ctx.strokeStyle = 'rgba(21, 101, 192, 0.2)';
    ctx.lineWidth = 1;

    const gridStep = Math.max(10, Math.floor(maxRange / 10));
    for (let i = -maxRange; i <= maxRange; i += gridStep) {
      ctx.beginPath();
      ctx.moveTo(toCanvasX(i), 0);
      ctx.lineTo(toCanvasX(i), height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, toCanvasY(i));
      ctx.lineTo(width, toCanvasY(i));
      ctx.stroke();
    }

    // 绘制坐标轴
    ctx.strokeStyle = 'rgba(30, 136, 229, 0.5)';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    // 绘制原点
    ctx.fillStyle = '#90caf9';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 5, 0, Math.PI * 2);
    ctx.fill();

    // 原点标签
    ctx.fillStyle = '#90caf9';
    ctx.font = '12px "Courier Prime"';
    ctx.fillText('(0, 0)', centerX + 10, centerY - 10);

    // 显示范围提示
    ctx.fillStyle = 'rgba(144, 202, 249, 0.6)';
    ctx.font = '11px "Courier Prime"';
    ctx.fillText(`显示范围: ±${maxRange.toFixed(0)}`, 10, 20);

    // 绘制甲方路径
    if (record.partyAPath.length > 1) {
      ctx.strokeStyle = '#42a5f5';
      ctx.lineWidth = 3;
      ctx.beginPath();

      console.log('绘制甲方路径:', record.partyAPath);

      record.partyAPath.forEach((pos, index) => {
        const x = toCanvasX(pos.x);
        const y = toCanvasY(pos.y);

        if (index === 0) {
          console.log(`甲方起点 (${pos.x}, ${pos.y}) → Canvas (${x}, ${y})`);
          ctx.moveTo(x, y);
        } else {
          if (index === record.partyAPath.length - 1) {
            console.log(`甲方终点 (${pos.x}, ${pos.y}) → Canvas (${x}, ${y})`);
          }
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      const lastA = record.partyAPath[record.partyAPath.length - 1];
      ctx.fillStyle = '#42a5f5';
      ctx.beginPath();
      ctx.arc(toCanvasX(lastA.x), toCanvasY(lastA.y), 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 绘制乙方路径
    if (record.partyBPath.length > 1) {
      ctx.strokeStyle = '#66bb6a';
      ctx.lineWidth = 3;
      ctx.beginPath();

      record.partyBPath.forEach((pos, index) => {
        const x = toCanvasX(pos.x);
        const y = toCanvasY(pos.y);

        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      const lastB = record.partyBPath[record.partyBPath.length - 1];
      ctx.fillStyle = '#66bb6a';
      ctx.beginPath();
      ctx.arc(toCanvasX(lastB.x), toCanvasY(lastB.y), 6, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('zh-CN');
  };

  return (
    <div className="history-detail-overlay">
      <div className="history-detail-panel">
        <div className="detail-header">
          <div className="detail-title-section">
            <h2 className="detail-title">{record.projectType} - 历史记录</h2>
            <div className="detail-meta">
              <span>{formatDate(record.timestamp)}</span>
              <span>•</span>
              <span>{record.mode === 'llm' ? 'LLM模式' : '随机数模式'}</span>
              <span>•</span>
              <span>{record.maxSteps}步</span>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="detail-content">
          <div className="detail-left">
            <div className="detail-section">
              <h3 className="section-title">对话记录</h3>
              <div className="messages-container">
                {record.messages.map((message, index) => (
                  <Message key={index} message={message} />
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>
          </div>

          <div className="detail-right">
            <div className="detail-section">
              <h3 className="section-title">路径可视化</h3>
              <canvas
                ref={canvasRef}
                width={600}
                height={600}
                style={{ width: '600px', height: '600px' }}
                className="detail-canvas"
              />
            </div>

            <div className="detail-section">
              <h3 className="section-title">结果数据</h3>
              <div className="result-data">
                <div className="data-row">
                  <span className="data-label">甲方终点:</span>
                  <span className="data-value">
                    ({record.result.partyAEndPos.x.toFixed(2)}, {record.result.partyAEndPos.y.toFixed(2)})
                  </span>
                </div>
                <div className="data-row">
                  <span className="data-label">乙方终点:</span>
                  <span className="data-value">
                    ({record.result.partyBEndPos.x.toFixed(2)}, {record.result.partyBEndPos.y.toFixed(2)})
                  </span>
                </div>
                <div className="data-row highlight">
                  <span className="data-label">总偏差:</span>
                  <span className="data-value">
                    {record.result.deviation.totalDistance.toFixed(2)}
                  </span>
                </div>
                {record.result.deviation.up > 0 && (
                  <div className="data-row">
                    <span className="data-label">上偏:</span>
                    <span className="data-value">{record.result.deviation.up.toFixed(2)}</span>
                  </div>
                )}
                {record.result.deviation.down > 0 && (
                  <div className="data-row">
                    <span className="data-label">下偏:</span>
                    <span className="data-value">{record.result.deviation.down.toFixed(2)}</span>
                  </div>
                )}
                {record.result.deviation.left > 0 && (
                  <div className="data-row">
                    <span className="data-label">左偏:</span>
                    <span className="data-value">{record.result.deviation.left.toFixed(2)}</span>
                  </div>
                )}
                {record.result.deviation.right > 0 && (
                  <div className="data-row">
                    <span className="data-label">右偏:</span>
                    <span className="data-value">{record.result.deviation.right.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
