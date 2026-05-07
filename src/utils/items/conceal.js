export function conceal(context) {
  context.on('tick', () => {
    if (context.timeSinceCombat >= 5) {
      context.addBuff('conceal_invis', { invisible: true, movementSpeedPercent: 20 }, 1);
      // Note: Reapplies every tick while out of combat
    }
  });
}