// Retribution logic
export function handleRetribution({ dmgEffect, battleState, heroLevel, battleRef }) {
  const dmg = (dmgEffect.base || 100) + ((dmgEffect.perLevel || 10) * heroLevel.value);
  battleState.value.enemy.hp = Math.max(battleState.value.enemy.hp - Math.round(dmg), 0);
  battleRef.value?.playSkill(dmg, false);
  
  return dmg;
}
