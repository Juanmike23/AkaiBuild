export function windChant(context) {
  context.on('active_cast', () => {
    if (context.isCooldownReady('wind_chant')) {
      context.addBuff('wind_chant_immune', { immunePhysical: true }, 1);
      context.startCooldown('wind_chant', 60);
    }
  });
}