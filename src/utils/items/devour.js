export function devour(context) {
  context.on('basic_attack', (target) => {
    let bonusDamage = target.currentHp * 0.08;
    if (target.isMonster) {
      bonusDamage = Math.min(bonusDamage, 60); // Example cap vs monsters
    }
    context.dealDamage(target, 'physical', bonusDamage);
  });
}