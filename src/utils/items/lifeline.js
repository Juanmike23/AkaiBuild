export function lifeline(context) {
  context.on('hp_change', () => {
    if (context.stats.hpPercent < 30 && context.isCooldownReady('lifeline')) {
      const shieldAmount = 300 + (context.stats.maxHp * 0.15);
      context.addShield('lifeline_shield', shieldAmount, 3);
      context.addBuff('lifeline_spd', { movementSpeedPercent: 15 }, 3);
      
      context.startCooldown('lifeline', 60);
    }
  });
}