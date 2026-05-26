// 数值验证和约束

export function validateDistance(distance) {
  const num = Number(distance);
  if (isNaN(num)) return { valid: false, error: '距离必须是数字' };
  if (num < -20 || num > 20) return { valid: false, error: '距离必须在 -20 到 20 之间' };
  return { valid: true, value: num };
}

export function validateCoordinate(coord) {
  const num = Number(coord);
  if (isNaN(num)) return { valid: false, error: '坐标必须是数字' };
  if (num < -1000 || num > 1000) return { valid: false, error: '坐标必须在 -1000 到 1000 之间' };
  return { valid: true, value: num };
}

export function clampDistance(distance) {
  return Math.max(-20, Math.min(20, distance));
}

export function clampCoordinate(coord) {
  return Math.max(-1000, Math.min(1000, coord));
}

export function validateMoveCommand(command) {
  if (!command || typeof command !== 'object') {
    return { valid: false, error: '指令必须是对象' };
  }

  const { direction, distance } = command;

  if (!direction || typeof direction !== 'string') {
    return { valid: false, error: '缺少或无效的 direction 字段' };
  }

  const validDirections = [
    'up', 'down', 'left', 'right',
    'up-right', 'up-left', 'down-right', 'down-left'
  ];
  if (!validDirections.includes(direction.toLowerCase())) {
    return { valid: false, error: `direction 必须是 ${validDirections.join(', ')} 之一` };
  }

  const distanceValidation = validateDistance(distance);
  if (!distanceValidation.valid) {
    return distanceValidation;
  }

  return {
    valid: true,
    value: {
      direction: direction.toLowerCase(),
      distance: distanceValidation.value
    }
  };
}
