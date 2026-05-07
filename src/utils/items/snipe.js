export function snipe(context) {
  context.on('before_damage', (target, damageInfo) => {
    if (context.distanceTo(target) > 6) {
      damageInfo.multiplier += 0.08;
    }
  });
}