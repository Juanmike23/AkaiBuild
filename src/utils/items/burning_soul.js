export function burningSoul(context) {
  context.on('tick', () => {
    context.dealAoEDamage('magic', context.stats.maxHp * 0.015, 3); // 3 unit radius
  });
}