export function bless(context) {
  context.addStat('healingReceivedPercent', 25);
  context.on('receive_shield', (shieldInfo) => {
    shieldInfo.amount *= 1.25;
  });
}