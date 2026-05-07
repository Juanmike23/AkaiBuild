// Inspire logic
export function handleInspire({ fx, heroLevel, hero, battleState, endInspireBuff, combatCtx }) {
  if (battleState.value.combat.inspireActive) endInspireBuff();

  const asBuff = fx.attack_speed || 0.5; // 50% Attack Speed Boost
  const penBuff = 8 + (heroLevel.value * 1); // Ignore Defense (Penetration)

  if (combatCtx) {
    combatCtx.addBuff('inspire', { 
      attackSpeedPercent: asBuff * 100, // Converts 0.5 to 50%
      physicalPenetration: penBuff 
    }, 5);
  }

  battleState.value.combat.inspireActive = true;
  battleState.value.combat.inspireHitsLeft = 8;
  battleState.value.combat.inspireAsBuff = asBuff;
  battleState.value.combat.inspirePenBuff = penBuff;

  return setTimeout(() => { endInspireBuff(); }, 5000);
}