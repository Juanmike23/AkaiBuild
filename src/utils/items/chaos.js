export function chaos(context) {
  context.on('damage', (target) => {
    if (Math.random() <= 0.20) {
      const effects = [
        { movementSpeedPercent: -30 },
        { silence: true },
        { physicalDefensePercent: -20, magicDefensePercent: -20 }
      ];
      const randomEffect = effects[Math.floor(Math.random() * effects.length)];
      
      target.addDebuff('chaos_debuff', randomEffect, 1.5);
    }
  });
}