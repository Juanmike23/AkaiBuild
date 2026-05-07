export function shadowTwinblades(context) {
  context.on('basic_attack', (target) => {
    if (context.isCooldownReady('shadow_twinblades')) {
      context.dealDamage(target, 'physical', context.stats.physicalAttack * 0.30);
      context.startCooldown('shadow_twinblades', 5);
    }
  });
}