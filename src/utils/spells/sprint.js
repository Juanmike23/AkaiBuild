// Sprint logic
export function handleSprint({ combatCtx }) {
  if (combatCtx) {
    // Sprint gives 50% extra movement speed for 6 seconds
    combatCtx.addBuff('sprint', { movementSpeedPercent: 50 }, 6);
  }
}
