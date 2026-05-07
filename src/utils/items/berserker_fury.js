export function berserkerFury(context) {
  context.on('critical_hit', () => {
    context.addBuff('berserker_fury', { critDamage: 25 }, 2);
  });
}