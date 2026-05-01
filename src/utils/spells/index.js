// Spell dispatcher
import { handleExecute } from "./execute.js";
import { handleRetribution } from "./retribution.js";
import { handlePetrify } from "./petrify.js";
import { handleAegis } from "./aegis.js";
import { handleFlicker } from "./flicker.js";
import { handlePurify } from "./purify.js";
import { handleInspire } from "./inspire.js";
import { handleVengeance } from "./vengeance.js";
import { handleArrival } from "./arrival.js";
import { handleFlameshot } from "./flameshot.js";
import { handleSprint } from "./sprint.js";
import { handleRevitalize } from "./revitalize.js";

export function dispatchSpell(spell, context) {
  const fx = spell.effects || {};
  const dmgEffect = fx.damage || {};
  const nameLower = (spell.name || spell.id || "").toLowerCase();
  let totalDmg = 0;

  context.fx = fx;
  context.dmgEffect = dmgEffect;

  // 🔥 1. EXECUTE
  if (nameLower.includes("execute") || dmgEffect.missingHpRatio) {
    totalDmg += handleExecute(context);
  } 
  // 🔥 2. RETRIBUTION
  else if (nameLower.includes("retribution")) {
    totalDmg += handleRetribution(context);
  } 
  // 🔥 3. PETRIFY
  else if (nameLower.includes("petrify")) {
    totalDmg += handlePetrify(context);
  }
  // 🔥 4. FLAMESHOT
  else if (nameLower.includes("flameshot")) {
    totalDmg += handleFlameshot(context);
  }
  // 🔥 OTHER TRUE DAMAGE (Fallback)
  else if (dmgEffect.base) {
    const dmg = (dmgEffect.base || 0) + ((dmgEffect.perLevel || 0) * context.heroLevel.value);
    context.battleState.value.enemy.hp = Math.max(context.battleState.value.enemy.hp - dmg, 0);
    context.battleRef.value?.playSkill(dmg, false);
    totalDmg += dmg;
  }

  // Always register a hit to trigger the combo countdown
  context.registerComboHit(totalDmg);

  if (nameLower.includes("aegis") || fx.shield) handleAegis(context);
  if (nameLower.includes("flicker") || fx.blink) handleFlicker(context);
  if (nameLower.includes("purify") || fx.cleanse) handlePurify(context);
  if (nameLower.includes("vengeance") || fx.vengeance) handleVengeance(context);
  if (nameLower.includes("arrival") || fx.arrival) handleArrival(context);
  if (nameLower.includes("sprint")) handleSprint(context);
  if (nameLower.includes("revitalize")) handleRevitalize(context);
  
  if (nameLower.includes("inspire") || fx.attack_speed) {
    context.setInspireTimer(handleInspire(context));
  }

  // 🔥 GENERAL STUN / DASH FALLBACKS
  if (fx.blink && !nameLower.includes("flicker")) context.battleRef.value?.playDash?.();
  if (fx.stun_duration && !nameLower.includes("petrify")) {
    context.battleState.value.enemy.stunned = true;
    setTimeout(() => { context.battleState.value.enemy.stunned = false; }, fx.stun_duration * 1000);
  }

  // 🔥 DURATION BAR
  const dur = fx.duration || spell.duration;
  if (dur) context.startSpellDurationBar(spell.name || "Spell Active", dur);
  else {
    if (nameLower.includes("inspire")) context.startSpellDurationBar(spell.name || "Inspire", 5);
    else if (nameLower.includes("vengeance")) context.startSpellDurationBar(spell.name || "Vengeance", 3);
    else if (nameLower.includes("sprint")) context.startSpellDurationBar(spell.name || "Sprint", 6);
    else if (nameLower.includes("aegis")) context.startSpellDurationBar(spell.name || "Aegis", 5);
    else if (nameLower.includes("purify")) context.startSpellDurationBar(spell.name || "Purify", 1.2);
    else if (nameLower.includes("arrival")) context.startSpellDurationBar(spell.name || "Arrival", 3);
    else if (nameLower.includes("revitalize")) context.startSpellDurationBar(spell.name || "Revitalize", 5);
  }
}
