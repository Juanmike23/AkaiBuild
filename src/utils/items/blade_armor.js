export function bladeArmor(context) {
  context.on('take_basic_attack', (attacker, damageInfo) => {
    // Reflects 20% of incoming basic attack damage (calculated before reductions typically)
    const reflection = damageInfo.rawAmount * 0.20;
    context.dealDamage(attacker, 'physical', reflection);
  });
}