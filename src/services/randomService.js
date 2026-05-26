// 带倾向的随机移动算法（模拟"尝试修直路"）

const DIRECTIONS = [
  'up', 'down', 'left', 'right',
  'up-right', 'up-left', 'down-right', 'down-left'
];

export function generateRandomMove(currentPos, targetDirection = null) {
  // 如果有目标方向，70%概率朝目标方向，30%随机
  let direction;

  if (targetDirection && Math.random() < 0.7) {
    direction = targetDirection;
  } else {
    direction = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
  }

  // 距离：偏向中等距离，带随机扰动
  // 使用正态分布的近似：取多个随机数的平均值
  const r1 = Math.random();
  const r2 = Math.random();
  const r3 = Math.random();
  const normalizedRandom = (r1 + r2 + r3) / 3; // 0-1之间，偏向0.5

  // 映射到 -20 到 20，偏向中等值
  const distance = Math.round((normalizedRandom * 40 - 20) * 0.6); // 缩小范围到 -12 到 12

  return {
    direction,
    distance: Math.max(-20, Math.min(20, distance)) // 确保在范围内
  };
}

// 为"修直路"提供一个倾向方向
export function getPreferredDirection(stepCount) {
  // 每5步换一个主方向，模拟"尝试修直"
  const cycle = Math.floor(stepCount / 8) % 8;
  return DIRECTIONS[cycle];
}
