// Aegis logic
export function handleAegis({ fx, heroLevel, combatCtx }) {
  const sBase = fx.shield?.base || 750;
  const sPerLevel = fx.shield?.perLevel || 50;
  const shieldVal = typeof fx.shield === 'number' ? fx.shield : (sBase + (sPerLevel * heroLevel.value));
  
  if (combatCtx) {
    combatCtx.addShield('aegis', shieldVal, 5); // Aegis lasts 5 seconds
  }
}
