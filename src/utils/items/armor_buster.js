export function armorBuster(context) {
  context.on('attack', (target) => {
    target.addDebuffStack('armor_buster', { physicalDefensePercent: -3 }, 2, 5);
  });
}