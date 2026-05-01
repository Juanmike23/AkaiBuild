// Aegis logic
export function handleAegis({ fx, hero, heroLevel, battleState }) {
  const sBase = fx.shield?.base || 750;
  const sPerLevel = fx.shield?.perLevel || 50;
  const shieldVal = typeof fx.shield === 'number' ? fx.shield : (sBase + (sPerLevel * heroLevel.value));
  hero.value.shield += shieldVal;
  battleState.value.hero.shield = hero.value.shield;
}
