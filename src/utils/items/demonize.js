export function demonize(context) {
  context.on('damage', (target) => {
    target.addDebuff('demonize_weaken', { physicalAttackPercent: -10, magicPowerPercent: -10 }, 2);
  });
}