import { useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import './PathCanvas.css';

export default function PathCanvas() {
  const { state } = useAppContext();
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // 调试输出
    console.log('Canvas更新 - 甲方路径:', state.partyAPath);
    console.log('Canvas更新 - 乙方路径:', state.partyBPath);

    // 清空画布
    ctx.fillStyle = '#0a1929';
    ctx.fillRect(0, 0, width, height);

    // 计算所有点的边界
    const allPoints = [...state.partyAPath, ...state.partyBPath];
    let minX = 0, maxX = 0, minY = 0, maxY = 0;

    allPoints.forEach(pos => {
      minX = Math.min(minX, pos.x);
      maxX = Math.max(maxX, pos.x);
      minY = Math.min(minY, pos.y);
      maxY = Math.max(maxY, pos.y);
    });

    // 计算需要的显示范围（加20%边距）
    const rangeX = Math.max(Math.abs(minX), Math.abs(maxX), 50) * 1.2;
    const rangeY = Math.max(Math.abs(minY), Math.abs(maxY), 50) * 1.2;
    const maxRange = Math.max(rangeX, rangeY);

    // 动态缩放
    const scale = Math.min(width, height) / (maxRange * 2);
    const centerX = width / 2;
    const centerY = height / 2;

    // 转换坐标
    const toCanvasX = (x) => centerX + x * scale;
    const toCanvasY = (y) => centerY - y * scale; // Y轴向上

    // 绘制网格
    ctx.strokeStyle = 'rgba(21, 101, 192, 0.2)';
    ctx.lineWidth = 1;

    for (let i = -1000; i <= 1000; i += 100) {
      // 垂直线
      ctx.beginPath();
      ctx.moveTo(toCanvasX(i), 0);
      ctx.lineTo(toCanvasX(i), height);
      ctx.stroke();

      // 水平线
      ctx.beginPath();
      ctx.moveTo(0, toCanvasY(i));
      ctx.lineTo(width, toCanvasY(i));
      ctx.stroke();
    }

    // 绘制坐标轴
    ctx.strokeStyle = 'rgba(30, 136, 229, 0.5)';
    ctx.lineWidth = 2;

    // X轴
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();

    // Y轴
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    // 绘制原点
    ctx.fillStyle = '#90caf9';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#90caf9';
    ctx.font = '12px "Courier Prime"';
    ctx.fillText('(0, 0)', centerX + 10, centerY - 10);

    // 显示当前显示范围
    ctx.fillStyle = 'rgba(144, 202, 249, 0.6)';
    ctx.font = '11px "Courier Prime"';
    ctx.fillText(`显示范围: ±${maxRange.toFixed(0)}`, 10, 20);

    // 绘制甲方路径
    if (state.partyAPath.length > 1) {
      ctx.strokeStyle = '#42a5f5';
      ctx.lineWidth = 3;
      ctx.beginPath();

      state.partyAPath.forEach((pos, index) => {
        const x = toCanvasX(pos.x);
        const y = toCanvasY(pos.y);

        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      // 绘制甲方当前位置
      const lastA = state.partyAPath[state.partyAPath.length - 1];
      ctx.fillStyle = '#42a5f5';
      ctx.beginPath();
      ctx.arc(toCanvasX(lastA.x), toCanvasY(lastA.y), 6, 0, Math.PI * 2);
      ctx.fill();

      // 标注
      ctx.fillStyle = '#42a5f5';
      ctx.font = 'bold 14px "Orbitron"';
      ctx.fillText('甲', toCanvasX(lastA.x) + 12, toCanvasY(lastA.y) + 5);
    }

    // 绘制乙方路径
    if (state.partyBPath.length > 1) {
      ctx.strokeStyle = '#66bb6a';
      ctx.lineWidth = 3;
      ctx.beginPath();

      state.partyBPath.forEach((pos, index) => {
        const x = toCanvasX(pos.x);
        const y = toCanvasY(pos.y);

        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      // 绘制乙方当前位置
      const lastB = state.partyBPath[state.partyBPath.length - 1];
      ctx.fillStyle = '#66bb6a';
      ctx.beginPath();
      ctx.arc(toCanvasX(lastB.x), toCanvasY(lastB.y), 6, 0, Math.PI * 2);
      ctx.fill();

      // 标注
      ctx.fillStyle = '#66bb6a';
      ctx.font = 'bold 14px "Orbitron"';
      ctx.fillText('乙', toCanvasX(lastB.x) + 12, toCanvasY(lastB.y) + 5);
    }

  }, [state.partyAPath, state.partyBPath]);

  return (
    <div className="path-canvas-container">
      <div className="canvas-header">
        <h3 className="canvas-title">施工路径实时监控</h3>
        <div className="legend">
          <div className="legend-item">
            <span className="legend-color party-a"></span>
            <span>甲方</span>
          </div>
          <div className="legend-item">
            <span className="legend-color party-b"></span>
            <span>乙方</span>
          </div>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={800}
        height={800}
        className="path-canvas"
      />
    </div>
  );
}
