export function divineJustice(context) {
  context.on('skill_cast', () => {
    context.addBuff('divine_justice', { 
      nextBasicAttackTrueDamage: context.stats.physicalAttack * 0.60,
      charges: 1
    }, 3);
  });
}