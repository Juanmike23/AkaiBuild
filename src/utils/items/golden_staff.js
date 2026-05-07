export function goldenStaff(context) {
  // Unique Passive - Swift: Every 1% extra Crit Chance gained is converted into 1% extra Attack Speed.
  context.addBuff('golden_staff_swift', { convertCritToAs: true }, Infinity);

  // Unique Passive - Endless Strike
  context.on('basic_attack', (target) => {
    // Safety net: Prevent infinite loops during the "triggers an additional 2 times" phase.
    if (context.state.inEndlessStrike) return;

    // Since Swift converts crit to 0, every basic attack is guaranteed a non-Crit
    context.addStack('endless_strike_hits', 1, Infinity, 3);
    const stacks = context.getStack('endless_strike_hits');

    if (stacks === 2) {
      // Grant 80% AS and raise the cap to 5.00 for the next basic attack
      context.addBuff('endless_strike_as', { attackSpeedPercent: 80, attackSpeedCap500: true }, 3);
    } else if (stacks === 3) {
      context.clearStack('endless_strike_hits');
      context.removeBuff('endless_strike_as');

      context.state.inEndlessStrike = true;
      // Triggers Attack Effects an additional 2 time(s)
      for (let i = 0; i < 2; i++) {
        context.emit('basic_attack', target);
        context.emit('damage', target, { amount: 0, isBasicAttack: true }); // Emitting 0 raw damage ensures passives (like DHS) proc!
        context.emit('hit', target);
      }
      context.state.inEndlessStrike = false;
    }
  });
}