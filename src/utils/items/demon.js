export function demon(context) {
  context.on('kill_or_assist', () => {
    context.restoreMana(4); // or scale up if based on max mana
  });
}