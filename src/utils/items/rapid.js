export function rapid(context) {
  context.on('tick', () => {
    if (context.timeSinceCombat >= 5) {
      context.addBuff('rapid_boots_ms', { movementSpeed: 80 }, 1);
    }
  });
}