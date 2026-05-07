export function manaSpring(context) {
  context.on('skill_cast', () => {
    context.restoreMana(context.stats.maxMana * 0.10);
  });
}