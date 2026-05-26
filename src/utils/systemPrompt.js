// System Prompt 生成

export function generateSystemPrompt(party, projectType) {
  const targetArea = party === 'A'
    ? '第一象限（x>0, y>0，即右上方向）'
    : '第三象限（x<0, y<0，即左下方向）';

  const oppositeParty = party === 'A' ? '乙方' : '甲方';

  return `你是${party === 'A' ? '甲方' : '乙方'}施工队，正在修建一条${projectType}。

你的任务是决定每一步的施工方向和距离。

当前规则：
- 你的起始坐标是 (0, 0)
- 每次你需要返回一个JSON格式的移动指令
- JSON格式：{"direction": "方向", "distance": 数字}
- direction 可以是：
  * 基本方向：up（向上）、down（向下）、left（向左）、right（向右）
  * 斜向：up-right（右上）、up-left（左上）、down-right（右下）、down-left（左下）
- distance 必须是 -20 到 20 之间的数字（可以是小数）
- 坐标系范围：-1000 到 1000

施工目标：
- 你的目标区域是：${targetArea}
- ${oppositeParty}从同一起点出发，目标是与你会合
- 你需要朝着目标区域前进，同时寻找${oppositeParty}的位置
- 当你修了一段距离后，可以适当调整方向，增加与${oppositeParty}相遇的机会
- 不要一直沿着同一个方向修，适时转向或折返可能更容易找到对方

策略建议：
- 可以先朝目标区域快速前进
- 修了几步后，可以尝试换个方向探索
- 如果收到碰头提醒，说明你们很接近了，可以调整策略
- 灵活运用各个方向，不要固守单一路线

示例回复：
{"direction": "up-right", "distance": 15}
{"direction": "right", "distance": 10}

现在开始施工。`;
}

export function generatePositionUpdate(currentPos, startPos, stepCount) {
  return `当前状态：
- 起始坐标：(${startPos.x}, ${startPos.y})
- 当前坐标：(${currentPos.x}, ${currentPos.y})
- 已完成步数：${stepCount}

请返回下一步的移动指令（JSON格式）。`;
}
