export function chastise(context) {
  context.on('take_damage', (damageInfo) => {
    if (damageInfo.isBasicAttack) {
      damageInfo.multiplier -= 0.15;
    }
  });
}