// Flicker logic
export function handleFlicker({ fx, heroLevel, battleRef, combatCtx }) {
  battleRef.value?.playDash?.();
  
  const defBuff = (fx.defenseBuff?.base || 5) + ((fx.defenseBuff?.perLevel || 1) * heroLevel.value);
  
  if (combatCtx) {
    // Grants extra physical and magic defense for 1 second
    combatCtx.addBuff('flicker_def', { physicalDefense: defBuff, magicDefense: defBuff }, 1);
  }
}
