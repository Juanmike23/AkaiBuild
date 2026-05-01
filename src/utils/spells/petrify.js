// Petrify logic
export function handlePetrify({ dmgEffect, battleState, heroLevel, enemy, hero, applyDefense, battleRef }) {
  const rawDmg = (dmgEffect.base || 100) + ((dmgEffect.perLevel || 15) * heroLevel.value);
  const effMR = Math.max(enemy.value.magicDef - hero.value.magicPen, 0);
  const dmg = applyDefense(rawDmg, effMR);

  battleState.value.enemy.hp = Math.max(battleState.value.enemy.hp - Math.round(dmg), 0);
  battleRef.value?.playSkill(dmg, false);
  
  battleState.value.enemy.stunned = true;
  setTimeout(() => { battleState.value.enemy.stunned = false; }, 800);
  
  return dmg;
}
