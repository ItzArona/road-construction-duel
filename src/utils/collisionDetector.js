// 碰撞检测工具

export function checkCollision(posA, posB, threshold = 10) {
  const distance = Math.sqrt(
    Math.pow(posA.x - posB.x, 2) + Math.pow(posA.y - posB.y, 2)
  );

  // 如果y坐标相同（在同一水平线上），不算碰撞
  // 因为两边从(0,0)同时向右修是正常的
  const isSameHorizontalLine = Math.abs(posA.y - posB.y) < 0.1;

  return {
    isColliding: distance <= threshold && !isSameHorizontalLine,
    distance: distance,
    isSameHorizontalLine: isSameHorizontalLine
  };
}

export function generateCollisionMessage(party, ownPos, otherPos, otherParty) {
  return `【碰头提醒】你和${otherParty === 'A' ? '甲方' : '乙方'}碰头了！
你的当前坐标：(${ownPos.x.toFixed(2)}, ${ownPos.y.toFixed(2)})
对方的当前坐标：(${otherPos.x.toFixed(2)}, ${otherPos.y.toFixed(2)})
距离：${Math.sqrt(Math.pow(ownPos.x - otherPos.x, 2) + Math.pow(ownPos.y - otherPos.y, 2)).toFixed(2)}个单位

请注意调整你的施工方向！`;
}
