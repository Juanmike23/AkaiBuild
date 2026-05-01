// Execute logic
export function handleExecute({ dmgEffect, battleState, heroLevel, battleRef }) {
  const missing = battleState.value.enemy.maxHp - battleState.value.enemy.hp;
  const baseDmg = (dmgEffect.base || 100) + ((dmgEffect.perLevel || 10) * heroLevel.value);
  const missingDmg = missing * (dmgEffect.missingHpRatio || 0.13);
  const dmg = baseDmg + missingDmg;

  battleState.value.enemy.hp = Math.max(battleState.value.enemy.hp - Math.round(dmg), 0);
  battleRef.value?.playSkill(dmg, false);
  
  return dmg;
}