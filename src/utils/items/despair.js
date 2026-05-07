export function despair(context) {
  context.on('before_damage', (target) => {
    if (!target.isMinion && target.hpPercent < 50) {
      context.addBuff('despair_bonus', { physicalAttackPercent: 25 }, 2);
    }
  });
}