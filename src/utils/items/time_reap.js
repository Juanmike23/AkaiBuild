export function timeReap(context) {
  context.on('kill_or_assist', () => {
    context.reduceUltimateCooldownPercent(30);
  });
}