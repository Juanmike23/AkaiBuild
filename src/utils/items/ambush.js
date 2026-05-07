export function ambush(context) {
  context.on('basic_attack', (target) => {
    if (context.timeSinceCombat >= 5) {
      const bonusDamage = 200 + (context.stats.extraPhysicalAttack * 1.0);
      context.dealDamage(target, 'physical', bonusDamage);
      target.addDebuff('ambush_slow', { movementSpeed: -40 }, 1.5);
      context.resetCombatTimer();
    }
  });
}