export function frenzy(context) {
  context.on('critical_hit', () => {
    context.addBuffStack('frenzy', { attackSpeedPercent: 20 }, 2, 3);
  });
}