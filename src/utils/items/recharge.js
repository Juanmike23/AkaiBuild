export function recharge(context) {
  context.on('kill_or_assist', () => { // Or skill hit, depending on specific item (e.g. Concentrated Energy)
    context.restoreHp(context.stats.maxHp * 0.02);
    context.restoreMana(context.stats.maxMana * 0.04);
  });
}