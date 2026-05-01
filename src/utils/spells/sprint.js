// Sprint logic
export function handleSprint({ hero, battleState }) {
  const speedBuff = hero.value.moveSpeed * 0.50;
  
  hero.value.moveSpeed += speedBuff;
  battleState.value.hero.moveSpeed = hero.value.moveSpeed;
  
  setTimeout(() => {
    hero.value.moveSpeed -= speedBuff;
    battleState.value.hero.moveSpeed = hero.value.moveSpeed;
  }, 6000);
}
