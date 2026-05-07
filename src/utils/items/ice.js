export function ice(context) {
  context.on('damage', (target) => {
    if (target.isMonster) target.addDebuff('ice_retribution_slow', { movementSpeedPercent: -30 }, 2);
  });
}