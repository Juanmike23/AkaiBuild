export function manaSurge(context) {
  context.on('tick', () => {
    context.restoreMana(8); // per second
  });
}