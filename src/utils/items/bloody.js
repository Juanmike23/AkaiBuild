export function bloody(context) {
  context.on('attack_monster', () => {
    context.restoreHp(context.stats.maxHp * 0.08); // 8% restore
  });
}