export function lifebane(context) {
  context.on('basic_attack', (target) => {
    target.addDebuff('lifebane_antiheal', { hpRegenPercent: -50, shieldEffectPercent: -50 }, 3);
  });
}