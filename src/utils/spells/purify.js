// Purify logic
export function handlePurify({ combatCtx }) {
  if (combatCtx) {
    // cleanse effect is not simulated, just the 15% movement speed buff
    combatCtx.addBuff('purify', { movementSpeedPercent: 15 }, 1.2);
  }
}