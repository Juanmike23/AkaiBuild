export function destiny(context) {
  context.on('timer_30s', () => {
    context.addBuffStack('destiny_stacks', { hp: 30, mana: 30, magicPower: 5 }, Infinity, 15);
  });
}