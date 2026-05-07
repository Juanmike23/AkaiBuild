export function iceBound(context) {
  context.on('skill_hit', (target) => {
    target.addDebuff('ice_bound_slow', { movementSpeedPercent: -15 }, 2); // 15-30% typically
  });
}