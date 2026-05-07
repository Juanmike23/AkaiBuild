export function immortal(context) {
  context.on('death', (event) => {
    if (context.isCooldownReady('immortal')) {
      event.preventDeath = true;
      context.setHp(context.stats.maxHp * 0.15);
      context.addShield('immortal_shield', 300 + (context.stats.maxHp * 0.15), 3);
      
      context.startCooldown('immortal', 180);
    }
  });
}