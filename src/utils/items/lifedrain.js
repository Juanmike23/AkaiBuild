export function lifedrain(context) {
  context.on('damage', (target) => {
    target.addDebuff('lifedrain_antiheal', { hpRegenPercent: -40, shieldEffectPercent: -40 }, 3);
  });
}