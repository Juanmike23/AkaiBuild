export function twilightArmor(context) {
  context.on('take_damage', (damageInfo) => {
    if (damageInfo.amount > 800) {
      const exceeding = damageInfo.amount - 800;
      const reduced = exceeding * 0.20;
      damageInfo.amount -= reduced;
    }
  });
}