// Flicker logic
export function handleFlicker({ fx, hero, heroLevel, battleState, battleRef }) {
  battleRef.value?.playDash?.();
  
  const defBuff = (fx.defenseBuff?.base || 5) + ((fx.defenseBuff?.perLevel || 1) * heroLevel.value);
  hero.value.armor += defBuff;
  hero.value.magicDef += defBuff;
  battleState.value.hero.armor = hero.value.armor;
  battleState.value.hero.magicDef = hero.value.magicDef;
  setTimeout(() => {
    hero.value.armor -= defBuff;
    hero.value.magicDef -= defBuff;
    battleState.value.hero.armor = hero.value.armor;
    battleState.value.hero.magicDef = hero.value.magicDef;
  }, 1000);
}
