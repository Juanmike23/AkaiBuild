// Inspire logic
export function handleInspire({ fx, heroLevel, hero, battleState, endInspireBuff }) {
  if (battleState.value.combat.inspireActive) endInspireBuff();

  const asBuff = fx.attack_speed || 0.5; // 50% Attack Speed Boost
  const penBuff = 8 + (heroLevel.value * 1); // Ignore Defense (Penetration)

  hero.value.attackSpeed += asBuff;
  hero.value.pen += penBuff;
  battleState.value.hero.attackSpeed = hero.value.attackSpeed;

  battleState.value.combat.inspireActive = true;
  battleState.value.combat.inspireHitsLeft = 8;
  battleState.value.combat.inspireAsBuff = asBuff;
  battleState.value.combat.inspirePenBuff = penBuff;

  return setTimeout(() => { endInspireBuff(); }, 5000);
}