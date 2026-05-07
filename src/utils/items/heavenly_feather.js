export function heavenlyFeather(context) {
  context.on('basic_attack', (target) => {
    context.dealDamage(target, 'magic', 35 + (context.stats.magicPower * 0.30));
  });
}