export function athenaShield(context) {
  context.on('check_timers', () => {
    if (context.timeSinceMagicDamageTaken >= 30) {
      const shieldVal = context.stats.maxHp * 0.25;
      context.addShield('athena_shield', shieldVal, Infinity); // Lasts until depleted
    }
  });
}