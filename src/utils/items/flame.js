export function flame(context) {
  context.on('damage', (target) => {
    if (target.isMonster) target.applyBurn('flame_retribution', { damageType: 'true', maxHpPercent: 2, duration: 3 });
  });
}