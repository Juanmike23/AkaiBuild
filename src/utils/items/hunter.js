export function hunter(context) {
  context.on('before_damage', (target, damageInfo) => {
    if (target.isMonster) {
      damageInfo.multiplier += 0.15;
      context.restoreHp(damageInfo.amount * 0.05); // General placeholder for "restores HP on hit"
    }
  });
}