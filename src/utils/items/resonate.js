export function resonate(context) {
  context.on('basic_attack', (target) => {
    context.dealDamage(target, 'magic', context.stats.mana * 0.06);
  });
}