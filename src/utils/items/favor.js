export function favor(context) {
  context.on('heal_ally', (healInfo) => {
    healInfo.amount *= 1.15;
  });
}