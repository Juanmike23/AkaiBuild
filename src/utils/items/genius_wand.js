export function geniusWand(context) {
  context.on('damage', (target) => {
    target.addDebuffStack('genius_wand_shred', { magicDefense: -5 }, 2, 3); // -2 to -9 conceptually, avg 5
  });
}