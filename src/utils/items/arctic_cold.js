export function arcticCold(context) {
  context.on('tick', () => {
    context.applyAura('arctic_cold', { movementSpeedPercent: -10, attackSpeedPercent: -30 }, 4);
  });
}