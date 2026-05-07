export function wishingLantern(context) {
  context.state.wishingLanternDamage = 0;
  context.on('deal_damage', (target, damageInfo) => {
    context.state.wishingLanternDamage += damageInfo.amount;
    if (context.state.wishingLanternDamage >= 1000) {
      // Triggers 150-300 bonus Magic Damage
      context.dealDamage(target, 'magic', 150 + (context.heroLevel.value * 10)); // approximate scaling
      context.state.wishingLanternDamage = 0;
    }
  });
}