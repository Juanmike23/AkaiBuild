export function corrosion(context) {
  context.on('basic_attack', (target) => {
    target.addDebuffStack('corrosion_slow', { movementSpeedPercent: -8, attackSpeedPercent: -8 }, 1.5, 5);
  });
}