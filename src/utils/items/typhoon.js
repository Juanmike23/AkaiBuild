export function typhoon(context) {
  context.on('basic_attack', (target) => {
    context.addStack('typhoon', 1);
    if (context.getStack('typhoon') >= 3) {
      // deals 100-200 magic damage to up to 3 enemies
      context.triggerChainLightning(target, { base: 100, max: 200, type: 'magic', targets: 3 });
      context.clearStack('typhoon');
    }
  });
}