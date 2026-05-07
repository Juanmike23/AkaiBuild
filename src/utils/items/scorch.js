export function scorch(context) {
  context.on('skill_hit', (target) => {
    target.applyBurn('scorch', { damageType: 'magic', maxHpPercent: 3, duration: 3 });
  });
}