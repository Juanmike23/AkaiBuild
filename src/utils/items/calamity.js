export function calamity(context) {
  context.on('skill_cast', () => {
    context.addBuff('calamity_proc', { 
      nextBasicAttackTrueDamage: context.stats.magicPower * 1.20,
      charges: 1
    }, 3);
  });
}