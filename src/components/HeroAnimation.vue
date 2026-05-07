<template>
  <div class="battle-screen" :style="{ backgroundImage: `url(${battleBg})` }">

<!-- HERO STATS -->
<div
  v-if="showHeroStats"
  class="hero-stats"
  @click="showHeroStats = false"
>
  <!-- <div class="stat-row">
    <PhHeartbeat /> {{ state.hero.hp }} / {{ state.hero.maxHp }}
  </div> -->
 <div class="stat-row" data-tip="Attack">
  <PhSword /> {{ Math.round(state.hero.atk) }}
</div>

<div class="stat-row" data-tip="Armor">
  <PhShieldCheckered /> {{ Math.round(state.hero.armor) }}
</div>

<div class="stat-row" data-tip="Attack Speed">
  <PhLightning /> {{ state.hero.attackSpeed.toFixed(2) }}
</div>

</div>

<div
  v-else
  class="fullscreen-hud"
  @click="showHeroStats = true"
>
  <div class="hud-grid">
 <div class="hud-stat" data-tip="HP Regen">
  <span class="stat-label"><PhPlusSquare /> <span class="stat-name">HP Regen</span></span>
  <span class="stat-value">
    {{ Math.round(state.hero.baseHpRegen ?? state.hero.hpRegen) }}
    <span v-if="state.hero.bonusHpRegen" class="bonus-text">+{{ Math.round(state.hero.bonusHpRegen) }}</span>
  </span>
</div>

<div class="hud-stat" data-tip="Attack">
  <span class="stat-label"><PhSword /> <span class="stat-name">Attack</span></span>
  <span class="stat-value">
    {{ Math.round(state.hero.baseAtk ?? state.hero.atk) }}
    <span v-if="state.hero.bonusAtk" class="bonus-text">+{{ Math.round(state.hero.bonusAtk) }}</span>
  </span>
</div>

<div class="hud-stat" data-tip="Magic Power">
  <span class="stat-label"><PhMagicWand /> <span class="stat-name">Magic Power</span></span>
  <span class="stat-value">
    {{ Math.round(state.hero.baseMagic ?? state.hero.magic) }}
    <span v-if="state.hero.bonusMagic" class="bonus-text">+{{ Math.round(state.hero.bonusMagic) }}</span>
  </span>
</div>

<div class="hud-stat" data-tip="Armor">
  <span class="stat-label"><PhShieldCheckered /> <span class="stat-name">Armor</span></span>
  <span class="stat-value">
    {{ Math.round(state.hero.baseArmor ?? state.hero.armor) }}
    <span v-if="state.hero.bonusArmor" class="bonus-text">+{{ Math.round(state.hero.bonusArmor) }}</span>
  </span>
</div>

<div class="hud-stat" data-tip="Magic Defense">
  <span class="stat-label"><PhShield /> <span class="stat-name">Magic Def</span></span>
  <span class="stat-value">
    {{ Math.round(state.hero.baseMagicDef ?? state.hero.magicDef) }}
    <span v-if="state.hero.bonusMagicDef" class="bonus-text">+{{ Math.round(state.hero.bonusMagicDef) }}</span>
  </span>
</div>

<div class="hud-stat" data-tip="Attack Speed">
  <span class="stat-label"><PhLightning /> <span class="stat-name">Atk Speed</span></span>
  <span class="stat-value">
    {{ (state.hero.baseAs ?? state.hero.attackSpeed).toFixed(2) }}
    <span v-if="state.hero.bonusAs" class="bonus-text">+{{ state.hero.bonusAs.toFixed(2) }}</span>
  </span>
</div>

<div class="hud-stat" data-tip="Move Speed">
  <span class="stat-label"><PhBoot /> <span class="stat-name">Move Speed</span></span>
  <span class="stat-value">
    {{ Math.round(state.hero.baseMs ?? state.hero.moveSpeed) }}
    <span v-if="state.hero.bonusMs" class="bonus-text">+{{ Math.round(state.hero.bonusMs) }}</span>
  </span>
</div>

  </div>
</div>



    <!-- HERO -->
    <div ref="heroWrap" class="unit-wrapper hero-wrapper">
      <div
        class="unit hero"
        :style="{ backgroundImage: `url(${heroSprite})` }"
      />
      <div class="hp-row">
        <div class="lvl-circle">
          {{ state.hero.level }}
        </div>

        <div class="hp-bar entity-hp">
          <div class="hp-fill" :style="{ width: heroHPPercent + '%' }"></div>
          <span class="hp-text">
            {{ state.hero.hp }} / {{ state.hero.maxHp }}
          </span>
        </div>
      </div>

      <!-- SHIELD INDICATOR -->
      <div v-if="state.hero.shield > 0" class="shield-indicator">
        🛡 {{ state.hero.shield }}
      </div>

      <!-- ULTIMATE ACTIVE BAR -->
      <div v-if="state.combat.ultActive" class="ult-bar">
        <div
          class="ult-bar-fill"
          :style="{ transform: `scaleX(${state.combat.ultProgress})` }"
        ></div>
      </div>
    </div>

    <!-- ENEMY -->
    <div ref="enemyWrap" class="unit-wrapper enemy-wrapper">
      <div
        class="unit enemy"
        :style="{ backgroundImage: `url(${enemySprite})` }"
      />

      <div class="hp-bar entity-hp">
        <div
          class="hp-fill enemy"
          :style="{ width: enemyHPPercent + '%' }"
        ></div>

        <span class="hp-text">
          {{ state.enemy.hp }} / {{ state.enemy.maxHp }}
        </span>
      </div>
      <!-- MARK INDICATOR -->
      <div v-if="state.enemy.marked" class="mark-indicator">🐼</div>
    </div>

    <!-- DAMAGE FLOAT -->
  
    <div ref="damageLayer" class="damage-layer">
  <div v-if="state.combat.comboHits > 1" class="combo-glove">
    <PhBoxingGlove /> x {{ state.combat.comboHits }}
  </div>
</div>

<div v-if="state.combat.comboHits > 0" class="combo-indicator">
      <span class="combo-dmg">
        {{ state.combat.comboDamage }}
      </span>
    </div>

    <!-- RESET OVERLAY -->
    <div v-if="showReset" class="reset-overlay">
      <div class="reset-text">RESET</div>
    </div>

    <!-- CONTROLS -->
    <div v-if="showControls" class="actions">
      <button @click="playBasicAttack(200)">Basic Attack</button>
      <button @click="playSkill(400, true)">Skill</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, defineExpose } from "vue";
import { PhBoot, PhBoxingGlove, PhHeartBreak, PhMagicWand, PhPlusSquare, PhShield } from "@phosphor-icons/vue";
import { PhSword, PhShieldCheckered, PhHeartbeat, PhLightning } from "@phosphor-icons/vue";

import gsap from "gsap";
import battleBg from "../assets/img/battlescreen/bg.png";
import heroSprite from "../assets/img/battlescreen/hero.png";
import enemySprite from "../assets/img/battlescreen/enemy.png";

const showReset = ref(false);
let resetTimer = null;

const showHeroStats = ref(true); // start compact
const showControls = ref(false); 


const heroWrap = ref(null);
const enemyWrap = ref(null);

const damageLayer = ref(null);

const heroHPPercent = computed(
  () => (props.state.hero.hp / props.state.hero.maxHp) * 100
);

const enemyHPPercent = computed(
  () => (props.state.enemy.hp / props.state.enemy.maxHp) * 100
);

const props = defineProps({
  state: Object,
});

onMounted(() => {
  gsap.to(heroWrap.value, {
    y: -4,
    duration: 0.8,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });

  gsap.to(enemyWrap.value, {
    y: -3,
    duration: 1,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });
});

function playBasicAttack(dmg, crit = false) {
  gsap
    .timeline()
    .to(heroWrap.value, { x: 20, duration: 0.12 })
    .to(heroWrap.value, { x: 0, duration: 0.15 });

  enemyHit(dmg);
  crit && enemyCrit();
  showDamage(dmg, crit);
}

function playSkill(dmg, crit = false) {
  gsap
    .timeline()
    .to(heroWrap.value, { scale: 1.1, duration: 0.1 })
    .to(heroWrap.value, { scale: 1, duration: 0.2 });

  enemyHit(dmg);
  crit && enemyCrit();
  showDamage(dmg, crit);
}

function playItemProc(dmg, crit = false) {
  enemyHit();
  crit && enemyCrit();
  showDamage(dmg, crit);
}

function enemyCrit() {
  gsap.fromTo(
    enemyWrap.value,
    { x: -8 },
    { x: 8, repeat: 5, yoyo: true, duration: 0.05 }
  );
}

function enemyHit() {
  gsap.fromTo(
    enemyWrap.value,
    { x: 0 },
    { x: -6, yoyo: true, repeat: 3, duration: 0.05 }
  );
}

let batchedDamage = 0;
let batchedCrit = false;
let batchTimer = null;

function showDamage(value, crit = false) {
  if (!enemyWrap.value || !damageLayer.value) return;

  batchedDamage += value;
  if (crit) batchedCrit = true;

  // Wait for all simultaneous passive procs to finish in this tick
  if (!batchTimer) {
    batchTimer = setTimeout(() => {
      const dmg = Math.round(batchedDamage);
      const isCrit = batchedCrit;

      batchedDamage = 0;
      batchedCrit = false;
      batchTimer = null;

      if (dmg <= 0) return; // Hide 0 damage hits (like Golden Staff triggers)

      const enemyRect = enemyWrap.value.getBoundingClientRect();
      const layerRect = damageLayer.value.getBoundingClientRect();

      const el = document.createElement("div");
      el.className = `damage ${isCrit ? "crit" : ""}`;
      el.textContent = dmg;

      // 🎯 POSITION ABOVE ENEMY
      el.style.left = enemyRect.left + enemyRect.width / 2 - layerRect.left + "px";
      el.style.top = enemyRect.top - layerRect.top + 20 + "px";
      el.style.transform = "translateX(-50%)";

      damageLayer.value.appendChild(el);

      gsap.fromTo(
        el,
        { y: -40, opacity: 1, scale: isCrit ? 1.2 : 1 },
        {
          y: -80,
          opacity: 0,
          scale: 1,
          duration: 0.9,
          ease: "power2.out",
          onComplete: () => el.remove(),
        }
      );
    }, 0);
  }
}

function showResetNotice() {
  showReset.value = true;

  if (resetTimer) clearTimeout(resetTimer);

  resetTimer = setTimeout(() => {
    showReset.value = false;
  }, 900); // 👈 duration
}

defineExpose({
  playBasicAttack,
  playSkill,
  playItemProc,
  showResetNotice, // 👈 expose
});
</script>

<style>
.battle-screen {
  position: relative;
  width: 100%;
  height: 40vh;
  min-height: 240px;

  background-size: cover;
  background-position: center bottom;
  background-repeat: no-repeat;

  border-radius: 16px;
  overflow: hidden;

  image-rendering: pixelated; /* 🔥 pixel-art friendly */
}

.damage-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 50;
}
.combo-glove {
  position: absolute;
  top: 8px;
  right: 8px;

  display: flex;
  align-items: center;
  gap: 4px;

  font-weight: 900;
  font-size: 14px;
  color: #ffd166;

  text-shadow: 1px 1px 0 #000;
  z-index: 60;
}

.damage {
  position: absolute;
  font-weight: 900;
  color: #ffd166;
  font-size: 28px;
}

.damage.crit {
  color: #ff5959;
  font-size: 22px;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 12px;
}

.hero {
  left: 40px;
}
.hero {
  transform: scaleX(-1);
}

.hero .sprite {
  transform: scaleX(-1);
}
.enemy {
  right: 40px;
}

.hp-bar {
  position: absolute;
  width: 80px;
  height: 8px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 999px;
  overflow: hidden;
}

/* HP TEXT OVERLAY */
.hp-text {
  position: absolute;
  inset: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  font-size: 9px;
  font-weight: 700;
  color: #fff;

  text-shadow: 1px 1px 0 #000, -1px 1px 0 #000, 1px -1px 0 #000,
    -1px -1px 0 #000;

  pointer-events: none;
}
/* HP + LEVEL ROW */
.hp-row {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);

  display: flex;
  align-items: center;
  gap: 6px;
}

/* LEVEL CIRCLE */
.lvl-circle {
  width: 18px;
  height: 18px;

  display: grid;
  place-items: center;

  font-size: 9px;
  font-weight: 900;

  color: #1f2937;
  background: radial-gradient(circle at top, #ffd166, #ffb703);

  border-radius: 50%;

  box-shadow: 0 0 6px rgba(255, 209, 102, 0.8),
    inset 0 0 2px rgba(255, 255, 255, 0.6);

  flex-shrink: 0;
}
.lvl-circle {
  position: relative;
  overflow: hidden;
}

/* ✨ SHIMMER EFFECT */
.lvl-circle.shimmer::after {
  content: "";
  position: absolute;
  inset: 0;

  background: linear-gradient(
    120deg,
    transparent 20%,
    rgba(255, 255, 255, 0.8) 40%,
    transparent 60%
  );

  transform: translateX(-120%);
  animation: lvlShimmer 0.6s ease-out;
}

@keyframes lvlShimmer {
  to {
    transform: translateX(120%);
  }
}
.hero-stats {
  position: absolute;
  top: 8px;
  left: 8px;
  cursor: pointer;

  display: flex;
  flex-direction: column;
  gap: 4px;

  padding: 6px 10px;
  font-size: 10px;
  font-weight: 800;

  background: rgba(0,0,0,.50);
  border-radius: 10px;
  color: white;
  box-shadow: 0 0 10px rgba(0,0,0,.6);
  z-index: 60;
}
.hero-stats-toggle {
  position: absolute;
  top: 8px;
  left: 8px;
  font-size: 14px;
  cursor: pointer;
  z-index: 60;
}


.stat-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.stat-row svg {
  width: 16px;
  height: 16px;
}

.stat-row {
  position: relative;
  /* cursor: pointer; */
}

/* reuse same tooltip logic */
.stat-row::after {
  content: attr(data-tip);
  position: absolute;
  bottom: 115%;
  left: 50%;
  transform: translateX(-50%) translateY(6px);
  background: rgba(0,0,0,.85);
  color: #ffd166;
  font-size: 10px;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 6px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity .15s ease, transform .15s ease;
  z-index: 500;
}

.stat-row::before {
  content: "";
  position: absolute;
  bottom: 105%;
  left: 50%;
  transform: translateX(-50%) translateY(6px);
  border: 5px solid transparent;
  border-top-color: rgba(0,0,0,.85);
  opacity: 0;
  transition: opacity .15s ease, transform .15s ease;
}

.stat-row:hover::after,
.stat-row:hover::before {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

.fullscreen-hud {
  position: absolute;
  inset: 0;
  z-index: 200;
  background: radial-gradient(
    circle at center,
    rgba(20,20,20,0.92),
    rgba(0,0,0,0.95)
  );
  display: grid;
  place-items: center;
  animation: hudFadeIn .25s ease;
}


@keyframes hudFadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.hud-card {
  width: min(420px, 92%);
  background: linear-gradient(180deg, #1b1f2a16, #0f131c25);
  border-radius: 18px;
  padding: 22px 20px 20px;
  box-shadow:
    0 0 0 1px rgba(255,209,102,.15),
    0 20px 40px rgba(0, 0, 0, 0.249),
    0 0 25px rgba(255,209,102,.25);
  color: white;
}

.hud-title {
  text-align: center;
  font-weight: 900;
  letter-spacing: 2px;
  font-size: 12px;
  color: #ffd166;
  margin-bottom: 14px;
}

.hud-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2px 2px;
}

.hud-stat {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 8px;
  border-radius: 10px;
  background: rgba(255,255,255,0.04);
  font-weight: 700;
  font-size: 13px;
}

.hud-stat svg {
  opacity: .85;
    width: 16px;
  height: 16px;
}
.stat-label {
  display: flex;
  align-items: center;
  gap: 6px;
}
.stat-name {
  font-size: 11px;
  opacity: 0.7;
  font-weight: 600;
}
.stat-value {
  font-weight: 800;
}
.bonus-text {
  color: #4ade80;
  font-size: 11px;
  margin-left: 2px;
}
.hud-stat {
  position: relative;
  /* cursor: help; */
}

/* tooltip bubble */
.hud-stat::after {
  content: attr(data-tip);
  position: absolute;
  bottom: 115%;
  left: 50%;
  transform: translateX(-50%) translateY(6px);
  background: rgba(0,0,0,.85);
  color: #ffd166;
  font-size: 10px;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 6px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity .15s ease, transform .15s ease;
  z-index: 500;
}

/* arrow */
.hud-stat::before {
  content: "";
  position: absolute;
  bottom: 105%;
  left: 50%;
  transform: translateX(-50%) translateY(6px);
  border: 5px solid transparent;
  border-top-color: rgba(0,0,0,.85);
  opacity: 0;
  transition: opacity .15s ease, transform .15s ease;
}

/* show on hover */
.hud-stat:hover::after,
.hud-stat:hover::before {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}


.hud-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px,1fr));
  gap: 8px;
  padding: 8px;
  background: linear-gradient(180deg,#1a1f2b73,#0f131c62);
  border-radius: 16px;
}



/* HP BAR (slight override) */
.hp-row .entity-hp {
  position: relative;
  top: 0;
  left: 0;
  transform: none;
}

.unit-wrapper {
  position: absolute;
  bottom: 20px;
}

.hero-wrapper {
  left: 40px;
}

.enemy-wrapper {
  right: 40px;
}

.unit {
  width: 120px;
  height: 160px;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
  image-rendering: pixelated;
}

/* HP BAR ABOVE UNIT */
.entity-hp {
  position: absolute;

  left: 50%;
  transform: translateX(-50%);
  top: 12px;

  width: 80px;
  height: 8px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 999px;
  overflow: hidden;
}

.hp-fill {
  height: 100%;
  background: linear-gradient(90deg, #4ade80, #22c55e);
  transition: width 0.25s ease;
}

.hp-fill.enemy {
  background: linear-gradient(90deg, #f87171, #dc2626);
}

.mark-indicator {
  position: absolute;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);

  padding: 2px 6px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.5px;

  color: #064e3b; /* dark green text */
  background: linear-gradient(
    90deg,
    rgba(74, 222, 128, 0.7),
    rgba(34, 197, 94, 0.7)
  );
  box-shadow: 0 0 6px rgba(255, 209, 102, 0.8),
    inset 0 0 2px rgba(255, 255, 255, 0.6);

  animation: pulse 0.8s infinite alternate;
}

@keyframes pulse {
  from {
    transform: translateX(-50%) scale(1);
  }
  to {
    transform: translateX(-50%) scale(1.1);
  }
}

.shield-indicator {
  position: absolute;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);

  padding: 2px 6px;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.5px;

  color: #1f2937; /* dark text like mark */

  background: linear-gradient(
    90deg,
    rgba(255, 209, 102, 0.7),
    rgba(255, 183, 3, 0.7)
  );

  border-radius: 6px;

  box-shadow: 0 0 6px rgba(255, 209, 102, 0.8),
    inset 0 0 2px rgba(255, 255, 255, 0.6);

  animation: pulse 0.8s infinite alternate;
}

.ult-bar {
  position: absolute;
  top: -0px;
  left: 50%;
  transform: translateX(-50%);

  width: 84px; /* slightly wider than HP bar */
  height: 7px;

  border-radius: 999px;
  overflow: hidden;

  /* 🧱 BAR BACKGROUND */
  background: linear-gradient(
    180deg,
    rgba(20, 20, 20, 0.85),
    rgba(8, 8, 8, 0.85)
  );

  /* ✨ frame & glow */
  box-shadow: inset 0 0 3px rgba(255, 255, 255, 0.12),
    0 0 6px rgba(255, 183, 3, 0.35);
}

/* 🔥 FILL */
.ult-bar-fill {
  height: 100%;
  width: 100%;

  background: linear-gradient(90deg, #ffd166, #ffb703, #ff5959);

  transform-origin: left;
  transition: transform 0.04s linear;

  box-shadow: inset 0 0 4px rgba(255, 255, 255, 0.4),
    0 0 10px rgba(255, 183, 3, 0.8);
}

.combo-indicator {
  position: absolute;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);

  padding: 4px 10px;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.5px;

  color: #1f2937;
  background: linear-gradient(
    90deg,
    rgba(255, 209, 102, 0.85),
    rgba(255, 89, 89, 0.85)
  );

  border-radius: 999px;

  box-shadow: 0 0 10px rgba(255, 209, 102, 0.9),
    inset 0 0 3px rgba(255, 255, 255, 0.6);

  animation: comboPulse 0.6s infinite alternate;
}

.combo-dmg {
  display: block;
  font-size: 20px;
  font-weight: 900;
  text-align: center;
}

@keyframes comboPulse {
  from {
    transform: translateX(-50%) scale(1);
  }
  to {
    transform: translateX(-50%) scale(1.08);
  }
}

.reset-overlay {
  position: absolute;
  inset: 0;
  z-index: 100;

  display: grid;
  place-items: center;

  background: rgba(0, 0, 0, 0.5);

  animation: resetFade 0.9s ease forwards;
}

.reset-text {
  font-size: 36px;
  font-weight: 900;
  letter-spacing: 4px;

  color: #ffd166;

  text-shadow: 0 0 10px rgba(255, 209, 102, 0.8),
    0 0 30px rgba(255, 89, 89, 0.6);

  animation: resetPop 0.4s ease-out;
}

.damage-layer{
    margin: 8px 8px;
}

@keyframes resetFade {
  0% {
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

@keyframes resetPop {
  from {
    transform: scale(0.85);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

@media (max-width: 600px) {
  .battle-screen {
    min-width: auto;
    height: 160px;
  }
  .sim-root {
    width: 100px;
  }
  .unit {
    width: 80px;
    height: 120px;
  }

  .shield-indicator {
    white-space: nowrap;
    line-height: 1;
    padding: 2px 8px;
  }

  .lvl-circle {
    width: 16px;
    height: 16px;
    font-size: 8px;
  }

  .hp-row {
    gap: 4px;
  }
}
</style>
