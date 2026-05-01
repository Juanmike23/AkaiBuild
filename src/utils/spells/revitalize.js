// Revitalize logic
export function handleRevitalize({ hero, battleState }) {
  const healPerTick = hero.value.maxHp * 0.025;
  let ticks = 0;
  
  const healInterval = setInterval(() => {
    if (ticks >= 10) {
      clearInterval(healInterval);
      return;
    }
    
    hero.value.hp = Math.min(hero.value.hp + Math.round(healPerTick), hero.value.maxHp);
    battleState.value.hero.hp = hero.value.hp;
    
    ticks++;
  }, 500);
}
