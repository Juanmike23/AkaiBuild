// Purify logic
export function handlePurify({ hero, battleState }) {
  // cleanse effect is not simulated, just the buff
  const speedBuff = hero.value.moveSpeed * 0.15;
  hero.value.moveSpeed += speedBuff;
  battleState.value.hero.moveSpeed = hero.value.moveSpeed;
  
  setTimeout(() => {
    hero.value.moveSpeed -= speedBuff;
    battleState.value.hero.moveSpeed = hero.value.moveSpeed;
  }, 1200);
}