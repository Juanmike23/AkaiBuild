export function encourage(context) {
  context.on('tick', () => {
    context.applyAura('encourage_aura', { attackSpeedPercent: 10, movementSpeedPercent: 10 }, 6); // 6 unit radius
  });
}