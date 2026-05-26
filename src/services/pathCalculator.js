// 路径计算和偏差判定
import { clampCoordinate } from '../utils/validators.js';

export function updatePosition(currentPos, direction, distance) {
  const { x, y } = currentPos;
  const dir = direction.toLowerCase();

  // 斜向移动使用 √2/2 ≈ 0.707 的分量
  const diagonalFactor = Math.sqrt(2) / 2;

  let newPos;

  switch (dir) {
    case 'up':
      newPos = { x, y: y + distance };
      break;
    case 'down':
      newPos = { x, y: y - distance };
      break;
    case 'left':
      newPos = { x: x - distance, y };
      break;
    case 'right':
      newPos = { x: x + distance, y };
      break;
    case 'up-right':
      newPos = {
        x: x + distance * diagonalFactor,
        y: y + distance * diagonalFactor
      };
      break;
    case 'up-left':
      newPos = {
        x: x - distance * diagonalFactor,
        y: y + distance * diagonalFactor
      };
      break;
    case 'down-right':
      newPos = {
        x: x + distance * diagonalFactor,
        y: y - distance * diagonalFactor
      };
      break;
    case 'down-left':
      newPos = {
        x: x - distance * diagonalFactor,
        y: y - distance * diagonalFactor
      };
      break;
    default:
      newPos = currentPos;
  }

  // 四舍五入到2位小数，避免浮点精度问题
  // 并强制限制在坐标范围内
  return {
    x: clampCoordinate(Math.round(newPos.x * 100) / 100),
    y: clampCoordinate(Math.round(newPos.y * 100) / 100)
  };
}

export function calculateDeviation(partyAEndPos, partyBEndPos) {
  const dx = partyBEndPos.x - partyAEndPos.x;
  const dy = partyBEndPos.y - partyAEndPos.y;

  return {
    horizontal: dx, // 正数=右偏，负数=左偏
    vertical: dy,   // 正数=上偏，负数=下偏
    right: Math.max(0, dx),
    left: Math.max(0, -dx),
    up: Math.max(0, dy),
    down: Math.max(0, -dy),
    totalDistance: Math.sqrt(dx * dx + dy * dy)
  };
}

export function determineWinner(deviation) {
  const { totalDistance } = deviation;

  if (totalDistance < 1) {
    return { winner: 'draw', message: '几乎完美重合！' };
  }

  return {
    winner: 'partyB',
    message: `乙方偏离了 ${totalDistance.toFixed(2)} 个单位`,
    details: {
      right: deviation.right > 0 ? `右偏 ${deviation.right.toFixed(2)}` : null,
      left: deviation.left > 0 ? `左偏 ${deviation.left.toFixed(2)}` : null,
      up: deviation.up > 0 ? `上偏 ${deviation.up.toFixed(2)}` : null,
      down: deviation.down > 0 ? `下偏 ${deviation.down.toFixed(2)}` : null,
    }
  };
}
