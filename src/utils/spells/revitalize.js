// Revitalize logic
export function handleRevitalize({ hero, combatCtx }) {
  const healPerTick = hero.value.maxHp * 0.025;
  let ticks = 0;
  
  const healInterval = setInterval(() => {
    if (ticks >= 10) {
      clearInterval(healInterval);
      return;
    }
    
    if (combatCtx) {
      combatCtx.restoreHp(healPerTick);
    }
    
    ticks++;
  }, 500);
}
