export function recovery(context) {
  context.on('tick', () => {
    if (context.timeSinceCombat >= 5) {
      context.restoreHp(context.stats.maxHp * 0.02);
    }
  });
}