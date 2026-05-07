export function thunderbolt(context) {
  context.on('skill_cast', () => {
    context.addBuff('thunderbolt_proc', { 
      nextBasicAttackTrueDamage: 100 + (context.stats.physicalAttack * 1.20),
      nextBasicAttackSlow: { amount: -30, duration: 1.5 },
      charges: 1
    }, 3);
  });
}