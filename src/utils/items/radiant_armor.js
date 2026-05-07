export function radiantArmor(context) {
  context.on('take_magic_damage', () => {
    context.addBuffStack('radiant_armor', { magicDefense: 5 }, 3, 6);
  });
}