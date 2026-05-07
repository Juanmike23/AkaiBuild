export function deter(context) {
  context.on('take_basic_attack', (attacker) => {
    attacker.addDebuff('deter_weaken', { physicalAttackPercent: -8 }, 2);
  });
}