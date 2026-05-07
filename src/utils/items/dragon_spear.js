export function dragonSpear(context) {
  context.on('skill_hit', (target) => {
    context.addBuff('dragon_burst', { skillDamagePercent: 15 }, 2);
    target.addDebuff('dragon_slow', { movementSpeedPercent: -30 }, 1.5);
  });
}