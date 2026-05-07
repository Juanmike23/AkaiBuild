export function hunterStrike(context) {
  context.on('damage', (target) => {
    context.addStack('hunter_strike_hits', 1, 3);
    if (context.getStack('hunter_strike_hits') >= 5) {
      context.addBuff('hunter_strike_spd', { movementSpeedPercent: 50 }, 3);
      context.clearStack('hunter_strike_hits');
    }
  });
}