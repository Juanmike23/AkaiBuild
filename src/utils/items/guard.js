export function guard(context) {
  context.on('skill_cast', () => {
    if (context.isCooldownReady('guard_shield')) {
      context.addShield('guard', context.stats.magicPower * 0.15, 3);
    }
  });
}