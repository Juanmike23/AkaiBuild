<template>
  <div class="sim-root">
   <button class="title-btn" @click="nextBuild">
  {{ currentBuildLabel }}
</button>



<!-- 🔽 DRAW CURRENT BUILD -->
<div class="current-build-row" v-if="currentBuild">
  <div
    v-for="(item, i) in currentBuild.slice(0, 7)"
    :key="i"
    class="build-slot"
  >
    <img
      v-if="item"
      :src="resolveImage(item)"
      class="slot-img"
    />
    <div v-else class="slot-empty">—</div>
  </div>
</div>

    <div class="combo-bar" :class="{ visible: tapCount > 0 }">
      <div
        class="combo-bar-fill"
        :style="{ transform: `scaleX(${comboProgress})` }"
      ></div>
    </div>

    <HeroAnimation ref="battleRef" :state="battleState" class="battle-screen" />

    <!-- SKILL CIRCLES -->
    <div class="skill-bar">
      <div
        v-for="skill in skills"
        :key="skill.id"
        class="skill-circle"
        :class="{
          active: activeSkill?.id === skill.id,
          disabled:
            skill.level === 0 ||
            skill.cdRemaining > 0 ||
            (isUltActive && skill.id !== 3),

          channeling: skill.id === 3 && battleState.combat.ultActive,
          locked: skill.level === 0,
        }"
        @click="tapSkill(skill)"
      >
        <div class="icon-wrapper">
          <Icon :icon="skill.icon" width="28" height="28" />
        </div>

      <!-- LEVEL RING -->
 <svg
  class="skill-ring"
  viewBox="0 0 36 36"
>
  <!-- LEVEL SEGMENTS -->
  <template v-for="i in maxSkillLevel(skill)" :key="'lvl-' + i">
    <path
      :d="levelArcPath(i, maxSkillLevel(skill))"
      :class="[
        'level-segment',
        i <= skill.level ? 'filled' : 'empty'
      ]"
    />
  </template>

  <!-- COOLDOWN PIE OVERLAY -->
  <path
    v-if="skill.cdRemaining > 0"
    class="cooldown-pie-fill ring-mask"
    :d="cooldownPiePath(skill)"
  />
</svg>



        <span v-if="skill.level === 0" class="lock-text"> 🔒 </span>

        <span v-if="skill.cdRemaining > 0" class="cooldown-text">
          {{ Math.ceil(skill.cdRemaining) }}
        </span>
      </div>
    </div>

    <!-- BASIC ATTACK WRAPPER -->
    <div class="basic-attack-bar">
      <div
        class="skill-circle basic"
        :class="{ disabled: basicAttack.cdRemaining > 0 || isUltActive }"
        @click="tapBasicAttack"
      >
        <div class="icon-wrapper">
          <PhSword :size="28" weight="bold" />
          <span v-if="basicAttack.cdRemaining > 0" class="cooldown-text">
            {{ basicAttack.cdRemaining.toFixed(1) }}
          </span>
        </div>

        <svg
          v-if="basicAttack.cdRemaining > 0"
          class="cooldown-pie"
          viewBox="0 0 36 36"
        >
          <path
            class="cooldown-pie-fill"
            :d="
              cooldownPiePath({
                cdRemaining: basicAttack.cdRemaining,
                cooldown: basicAttackCooldown,
              })
            "
          />
        </svg>
      </div>
    </div>

    <!-- CONTROLS -->
    <div class="controls">
      <label>
        Hero Level: {{ heroLevel }}
        <input type="range" min="1" max="15" v-model="heroLevel" />
      </label>

      <label v-if="activeSkill && activeSkill.type === 'physical'">
        <input type="checkbox" v-model="critEnabled" />
        Critical Hit
      </label>
    </div>

    <!-- DAMAGE PANEL -->
    <div class="panel">
      <template v-if="activeSkill">
        <h3>{{ activeSkill.name }}</h3>

        <p>
          Type: <strong>{{ activeSkill.type }}</strong>
        </p>

        <p>
          Base Damage:
          {{
            activeSkill.id === "AA"
              ? Math.round(hero.atk)
              : Math.round(baseDamage)
          }}
        </p>

        <p>Scaling: {{ activeSkill.scaling }}×</p>
        <p>Hits: {{ activeSkill.hits }}</p>
      </template>

      <template v-else>
        <h3>—</h3>
        <p class="muted">Use a skill to preview damage</p>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect } from "vue";
import { PhSword } from "@phosphor-icons/vue";
import HeroAnimation from "./HeroAnimation.vue";
import { Icon } from "@iconify/vue";

import { PhLightning, PhFire, PhStar } from "@phosphor-icons/vue";

import { onMounted } from "vue";
import { db } from "@/firebase";
import { doc, getDoc } from "firebase/firestore";

onMounted(async () => {
  const snap = await getDoc(doc(db, "builderArray", "main"));
  if (!snap.exists()) return;

  builds.value = snap.data().items || [];

  // auto-equip first build
  if (builds.value.length) {
    equipBuild(builds.value[0]);
  }
});

const builds = ref([]);         // ← rows from your DB
const currentBuildIndex = ref(0);

const currentBuildLabel = computed(() =>
  builds.value.length
    ? `Build ${currentBuildIndex.value + 1}`
    : "No Build Selected"
);


function equipBuild(row) {
  // first 6 columns = items
  equippedItems.value = row.slice(0, 6).filter(Boolean);

  // reset HP so stats refresh properly
  enemy.value.hp = enemy.value.maxHp;
  hero.value.hp = hero.value.maxHp;
}

function nextBuild() {
  if (!builds.value.length) return;

  currentBuildIndex.value =
    (currentBuildIndex.value + 1) % builds.value.length;

  const row = builds.value[currentBuildIndex.value];

  console.log("🔸 Switched to build:", currentBuildIndex.value, row);

  equipBuild(row);
}



const equippedItems = ref([]);


const battleRef = ref(null);

const tapCount = ref(0);
const comboDamage = ref(0);
const lastHitTime = ref(0);
const COMBO_WINDOW = 3000; // ms

let comboTimer = null;

const comboProgress = ref(0); // 0 → 1
let comboRaf = null;

const skillCdRafs = new Map();
let basicCdRaf = null;

// ===============================
// AKAI PASSIVE CONSTANTS
// ===============================
const AKAI_SHIELD_FLAT = 25;
const AKAI_SHIELD_HP_RATIO = 0.05;

const MARK_BONUS_FLAT = 25;
const MARK_BONUS_HP_RATIO = 0.05;

const SHIELD_DURATION = 4000; // ms

let markTimer = null;
const MARK_DURATION = 4000; // 4 seconds

// ===============================
// ULTIMATE DOT
// ===============================
const ULT_DOT_DAMAGE = 200;
const ULT_DURATION = 4000; // ms
const ULT_TICK = 1000; // 1s
const ULT_TOTAL_HITS = 5; // 👈 EXACTLY what you want

let ultTimer = null;
let ultShieldApplied = false;
let ultProgressRaf = null;
let ultStartTime = 0;

const isUltActive = computed(() => battleState.value.combat.ultActive);

const heroLevel = ref(1); // 1–15

/* ===============================
   SKILL DATA
================================ */

const skills = ref([
  {
    id: 1,
    name: "Skill 1",
    icon: "game-icons:afterburn",
    type: "physical",
    base: [300, 320, 340, 360, 380, 400],
    scaling: 0.8,
    hits: 1,
    cooldown: 13,
    cdRemaining: 0,
    level: 0,
  },
  {
    id: 2,
    name: "Skill 2",
    icon: "game-icons:banana-peel",

    type: "physical",
    base: [270, 300, 330, 360, 390, 420],
    scaling: 1.2,
    hits: 2,
    cooldown: 7,
    cdRemaining: 0,
    level: 0,
  },
  {
    id: 3,
    name: "Ultimate",
    icon: "game-icons:barbed-wire",
    type: "true",
    base: [200, 325, 450],
    scaling: 2.5,
    hits: 1,
    cooldown: 55,
    cdRemaining: 0,
    level: 0,
  },
]);

/* ===============================
   HERO / ENEMY STATS
================================ */
const HERO_BASE = {
  hp: 2669,
  hpRegen: 8.4,
  mana: 500,
  manaRegen: 4,
  atk: 115,
  armor: 24,
  magicDef: 15,
  attackSpeed: 1.06,
};

const HERO_GROWTH = {
  hp: 228,
  hpRegen: 0.6,
  mana: 100,
  manaRegen: 0.2,
  atk: 5.64,
  armor: 3.7143,
  magicDef: 4,
  attackSpeed: 0.02,
};

const hero = computed(() => {
  const lvl = heroLevel.value - 1;

  // sum item stats
  const totals = {};
  equippedItems.value.forEach(item => {
    if (!item?.stats) return;
    for (const [k, v] of Object.entries(item.stats)) {
      totals[k] = (totals[k] || 0) + v;
    }
  });

  return {
    maxHp: HERO_BASE.hp + HERO_GROWTH.hp * lvl + (totals.hp || 0),
    hp: HERO_BASE.hp + HERO_GROWTH.hp * lvl + (totals.hp || 0),

    atk: HERO_BASE.atk + HERO_GROWTH.atk * lvl + (totals.physical_attack || 0),

    armor: HERO_BASE.armor + HERO_GROWTH.armor * lvl + (totals.physical_defense || 0),
    magicDef: HERO_BASE.magicDef + HERO_GROWTH.magicDef * lvl + (totals.magic_defense || 0),

    attackSpeed:
      HERO_BASE.attackSpeed + HERO_GROWTH.attackSpeed * lvl +
      ((totals.attack_speed || 0) / 100),

    pen: 30 + (totals.physical_penetration || 0),
    magicPen: 20 + (totals.magic_penetration || 0),

    critMultiplier: 2.0,
    shield: 0,
  };
});


const enemy = ref({
  hp: 2400,
  maxHp: 2400,
  armor: 120,
  magicDef: 90,
  marked: false, // 👈 ADD
});

const basicAttack = ref({
  id: "AA",
  name: "Basic Attack",
  type: "physical",
  scaling: 1.0,
  hits: 1,
  cdRemaining: 0,
});

const battleState = ref({
  hero: {
    hp: hero.value.hp,
    maxHp: hero.value.maxHp,
    level: heroLevel.value,
  },
  enemy: {
    hp: enemy.value.hp,
    maxHp: enemy.value.maxHp,
    marked: false, // 👈 REQUIRED
  },
  combat: {
    lastDamage: 0,
    totalDamage: 0,
    crit: false,
    hits: 1,
    reset: false,
    // 👇 ADD THESE
    comboHits: 0,
    comboDamage: 0,
  },
  // 👇 ADD THESE
  ultActive: false,
  ultProgress: 0,
});

const skillLevels = computed(() => {
  const lvl = heroLevel.value;

  // Ultimate unlocks
  const ult = lvl >= 12 ? 3 : lvl >= 8 ? 2 : lvl >= 4 ? 1 : 0;

  // Base skill levels (always usable)
  let skill1 = 1;
  let skill2 = 1;

  // Extra points start AFTER level 1
  // ⭐ Extra points START AT LEVEL 3
  let extraPoints = Math.max(lvl - 2, 0);

  // Remove ult points from pool
  extraPoints -= ult;

  if (extraPoints > 0) {
    const s1Add = Math.ceil(extraPoints / 2);
    const s2Add = extraPoints - s1Add;

    skill1 += s1Add;
    skill2 += s2Add;
  }

  return {
    skill1: Math.min(skill1, 6),
    skill2: Math.min(skill2, 6),
    ult,
  };
});

watchEffect(() => {
  skills.value[0].level = skillLevels.value.skill1;
  skills.value[1].level = skillLevels.value.skill2;
  skills.value[2].level = skillLevels.value.ult;
});

watchEffect(() => {
  battleState.value.hero.level = heroLevel.value;
});

watchEffect(() => {
  battleState.value.hero.maxHp = hero.value.maxHp;
  battleState.value.hero.hp = hero.value.maxHp;

  battleState.value.enemy.armor = hero.value.armor;
  battleState.value.enemy.magicDef = hero.value.magicDef;
});

/* ===============================
   STATE
================================ */
const activeSkill = ref(null);
const skillLevel = ref(1);
const critEnabled = ref(false);
const ACTION_DELAY = 100; // ms (0.5s)
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ===============================
   HELPERS
================================ */
const maxLevel = computed(() =>
  activeSkill.value ? activeSkill.value.base.length : 1
);

const baseDamage = computed(() => {
  if (!activeSkill.value || activeSkill.value.level === 0) return 0;
  return activeSkill.value.base[activeSkill.value.level - 1];
});

function maxSkillLevel(skill) {
  return skill.id === 3 ? 3 : 6; // ult vs normal
}

function levelArcPath(index, total) {
  const r = 16;
  const cx = 18;
  const cy = 18;

  const gapDeg = 20; // 🔥 CONTROL GAP HERE
  const slice = 360 / total;

  const start = (index - 1) * slice + gapDeg / 2;
  const end = index * slice - gapDeg / 2;

  if (end <= start) return ""; // safety guard

  const startRad = (start - 90) * Math.PI / 180;
  const endRad = (end - 90) * Math.PI / 180;

  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);

  const largeArc = end - start > 180 ? 1 : 0;

  return `
    M ${x1} ${y1}
    A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}
  `;
}



function applyDefense(dmg, def) {
  return dmg * (100 / (100 + def));
}
function applyAkaiShield() {
  const shieldValue =
    AKAI_SHIELD_FLAT + hero.value.maxHp * AKAI_SHIELD_HP_RATIO;

  hero.value.shield += Math.round(shieldValue);

  // ✅ SYNC TO BATTLE STATE (THIS WAS MISSING)
  battleState.value.hero.shield = hero.value.shield;

  const applied = Math.round(shieldValue);

  setTimeout(() => {
    hero.value.shield = Math.max(hero.value.shield - applied, 0);

    // ✅ SYNC AGAIN WHEN EXPIRES
    battleState.value.hero.shield = hero.value.shield;
  }, SHIELD_DURATION);
}

function applyUltimateDOT() {
  if (ultTimer) clearInterval(ultTimer);
  if (ultProgressRaf) cancelAnimationFrame(ultProgressRaf);

  battleState.value.combat.ultActive = true;
  battleState.value.combat.ultProgress = 1;

  ultStartTime = performance.now();

  // 🔥 animate progress bar
  function progressTick(now) {
    const elapsed = now - ultStartTime;
    const remaining = Math.max(ULT_DURATION - elapsed, 0);

    battleState.value.combat.ultProgress = remaining / ULT_DURATION;

    if (remaining > 0 && battleState.value.combat.ultActive) {
      ultProgressRaf = requestAnimationFrame(progressTick);
    }
  }

  ultProgressRaf = requestAnimationFrame(progressTick);

  if (!ultShieldApplied) {
    applyAkaiShield();
    ultShieldApplied = true;
  }

  let hitsDone = 0;

  dealUltDamage();
  hitsDone++;

  ultTimer = setInterval(() => {
    if (hitsDone >= ULT_TOTAL_HITS) {
      endUltimate();
      startCooldown(skills.value.find((s) => s.id === 3));
      return;
    }

    dealUltDamage();
    hitsDone++;
  }, ULT_TICK);
}

function endUltimate() {
  if (ultTimer) {
    clearInterval(ultTimer);
    ultTimer = null;
  }

  battleState.value.combat.ultActive = false;
  battleState.value.combat.ultProgress = 0;
  ultShieldApplied = false;
}

function cancelUltimate() {
  // ⛔ stop DOT ticks
  if (ultTimer) {
    clearInterval(ultTimer);
    ultTimer = null;
  }

  // ⛔ reset ult visuals/state
  battleState.value.combat.ultActive = false;
  battleState.value.combat.ultProgress = 0;

  // ⛔ allow next ult to re-apply shield
  ultShieldApplied = false;
}

function onBack() {
  cancelUltimate();
  resetComboAndCooldowns();
}

function dealUltDamage() {
  battleState.value.enemy.hp = Math.max(
    battleState.value.enemy.hp - ULT_DOT_DAMAGE,
    0
  );

  applyMark(); // 👈 RE-APPLY / REFRESH MARK ON EVERY HIT

  battleRef.value?.playSkill(ULT_DOT_DAMAGE, false);
  registerComboHit(ULT_DOT_DAMAGE);
}

function applyMark() {
  // clear existing timer (refresh duration)
  if (markTimer) {
    clearTimeout(markTimer);
    markTimer = null;
  }

  enemy.value.marked = true;
  battleState.value.enemy.marked = true;

  markTimer = setTimeout(() => {
    enemy.value.marked = false;
    battleState.value.enemy.marked = false;
    markTimer = null;
  }, MARK_DURATION);
}

function registerComboHit(damage) {
  const now = performance.now();

  if (tapCount.value > 0 && now - lastHitTime.value > COMBO_WINDOW) {
    resetComboAndCooldowns();
  }

  tapCount.value++;
  comboDamage.value += Math.round(damage);
  lastHitTime.value = now;

  // 🔥 SYNC TO BATTLE STATE
  battleState.value.combat.comboHits = tapCount.value;
  battleState.value.combat.comboDamage = comboDamage.value;

  startComboCountdown();

  clearTimeout(comboTimer);
  comboTimer = setTimeout(() => {
    resetComboAndCooldowns();
  }, COMBO_WINDOW);
}

function calculateSingleDamage(skill) {
  let raw = baseDamage.value;

  if (skill.type === "physical") {
    raw += hero.value.atk * skill.scaling;
  } else if (skill.type === "magic") {
    raw += hero.value.magic * skill.scaling;
  }

  raw *= skill.hits;

  if (skill.type === "true") return raw;

  if (skill.type === "physical") {
    const effArmor = Math.max(enemy.value.armor - hero.value.pen, 0);
    let dmg = applyDefense(raw, effArmor);
    if (critEnabled.value) dmg *= hero.value.critMultiplier;
    return dmg;
  }

  if (skill.type === "magic") {
    const effMR = Math.max(enemy.value.magicDef - hero.value.magicPen, 0);
    return applyDefense(raw, effMR);
  }

  return 0;
}

function calculateBasicAttackDamage() {
  let raw = hero.value.atk;

  // 🔥 MARK BONUS
  if (enemy.value.marked) {
    raw += MARK_BONUS_FLAT + hero.value.maxHp * MARK_BONUS_HP_RATIO;
  }

  const effArmor = Math.max(enemy.value.armor - hero.value.pen, 0);
  let dmg = applyDefense(raw, effArmor);

  if (critEnabled.value) {
    dmg *= hero.value.critMultiplier;
  }

  return Math.round(dmg);
}

async function tapBasicAttack() {
  if (basicAttack.value.cdRemaining > 0) return;
  activeSkill.value = {
    ...basicAttack.value,
    base: [hero.value.atk],
    level: 1,
  };

  await delay(ACTION_DELAY);
  const dmg = calculateBasicAttackDamage();

  battleState.value.enemy.hp = Math.max(battleState.value.enemy.hp - dmg, 0);

  battleState.value.combat.lastDamage = dmg;
  battleState.value.combat.crit = critEnabled.value;

  // 🔥 TRIGGER ANIMATION
  battleRef.value?.playBasicAttack(dmg);

  registerComboHit(dmg);
  startBasicAttackCooldown();
}

function startComboCountdown() {
  cancelAnimationFrame(comboRaf);

  function tick() {
    if (!lastHitTime.value) return;

    const elapsed = performance.now() - lastHitTime.value;
    const remaining = Math.max(COMBO_WINDOW - elapsed, 0);

    comboProgress.value = remaining / COMBO_WINDOW;

    if (remaining > 0) {
      comboRaf = requestAnimationFrame(tick);
    }
  }

  comboRaf = requestAnimationFrame(tick);
}

function startBasicAttackCooldown() {
  if (basicCdRaf) {
    cancelAnimationFrame(basicCdRaf);
    basicCdRaf = null;
  }

  const cd = basicAttackCooldown.value;
  basicAttack.value.cdRemaining = cd;
  const start = performance.now();

  function tick(now) {
    const elapsed = (now - start) / 1000;
    basicAttack.value.cdRemaining = Math.max(cd - elapsed, 0);

    if (basicAttack.value.cdRemaining > 0) {
      basicCdRaf = requestAnimationFrame(tick);
    } else {
      basicCdRaf = null;
    }
  }

  basicCdRaf = requestAnimationFrame(tick);
}

function isUlt(skill) {
  return skill.id === 3;
}

async function tapSkill(skill) {
  if (isUltActive.value && skill.id !== 3) return;
  if (skill.level === 0) return;

  // 🔥 ULTIMATE TOGGLE
  if (isUlt(skill)) {
    // 🛑 If already channeling → STOP + go to cooldown
    if (battleState.value.combat.ultActive) {
      cancelUltimate();
      startCooldown(skill); // 👈 cooldown starts AFTER cancel
      return;
    }

    // ▶️ Start channel
    if (skill.cdRemaining === 0) {
      activeSkill.value = skill;
      applyUltimateDOT();
      return;
    }

    return;
  }

  // ❌ block other skills on cooldown
  if (skill.cdRemaining > 0) return;

  // 🔥 NORMAL SKILL
  activeSkill.value = skill;

  await delay(ACTION_DELAY); // ⏳ PROJECTILE / TRAVEL TIME

  const dmg = Math.round(calculateSingleDamage(skill));
  battleState.value.enemy.hp = Math.max(battleState.value.enemy.hp - dmg, 0);

  applyMark();
  applyAkaiShield();

  battleRef.value?.playSkill(dmg, critEnabled.value);

  registerComboHit(dmg);
  startCooldown(skill);
}

function resetComboAndCooldowns() {
  cancelUltimate(); // 👈 ADD THIS FIRST
  // 🧮 combo reset
  tapCount.value = 0;
  comboDamage.value = 0;
  lastHitTime.value = 0;
  comboProgress.value = 0;

  // 🔔 SHOW RESET OVERLAY
  battleRef.value?.showResetNotice();

  battleState.value.combat.comboHits = 0;
  battleState.value.combat.comboDamage = 0;
  // 🔥 RESET HP
  enemy.value.hp = enemy.value.maxHp;
  hero.value.hp = hero.value.maxHp;
  hero.value.shield = 0;

  // 🔥 SYNC TO BATTLE STATE
  battleState.value.enemy.hp = enemy.value.maxHp;
  battleState.value.hero.hp = hero.value.maxHp;
  battleState.value.hero.shield = 0;

  cancelAnimationFrame(comboRaf);

  // ⛔ STOP BASIC CD LOOP
  if (basicCdRaf) {
    cancelAnimationFrame(basicCdRaf);
    basicCdRaf = null;
  }
  basicAttack.value.cdRemaining = 0;

  // ⛔ STOP SKILL CD LOOPS
  skillCdRafs.forEach((raf) => cancelAnimationFrame(raf));
  skillCdRafs.clear();

  skills.value.forEach((skill) => {
    skill.cdRemaining = 0;
  });

  // ⛔ STOP ULT DOT
  if (ultTimer) {
    clearInterval(ultTimer);
    ultTimer = null;
  }

  battleState.value.combat.ultActive = false;
  battleState.value.combat.ultProgress = 0;

  activeSkill.value = null;
}

function startCooldown(skill) {
  // 🔥 cancel existing cooldown RAF
  if (skillCdRafs.has(skill.id)) {
    cancelAnimationFrame(skillCdRafs.get(skill.id));
    skillCdRafs.delete(skill.id);
  }

  skill.cdRemaining = skill.cooldown;
  const start = performance.now();

  function tick(now) {
    const elapsed = (now - start) / 1000;
    skill.cdRemaining = Math.max(skill.cooldown - elapsed, 0);

    if (skill.cdRemaining > 0) {
      skillCdRafs.set(skill.id, requestAnimationFrame(tick));
    } else {
      skillCdRafs.delete(skill.id);
    }
  }

  skillCdRafs.set(skill.id, requestAnimationFrame(tick));
}

function cooldownStyle(skill) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const progress = skill.cdRemaining / skill.cooldown;

  return {
    strokeDasharray: `${circumference}`,
    strokeDashoffset: `${circumference * (1 - progress)}`,
  };
}

function cooldownPiePath(skill) {
  const progress = skill.cdRemaining / skill.cooldown;
  const angle = progress * 360;

  if (angle <= 0) return "";

  const r = 18;
  const cx = 18;
  const cy = 18;

  const rad = (angle - 90) * (Math.PI / 180);
  const x = cx + r * Math.cos(rad);
  const y = cy + r * Math.sin(rad);

  const largeArc = angle > 180 ? 1 : 0;

  return `
    M ${cx} ${cy}
    L ${cx} ${cy - r}
    A ${r} ${r} 0 ${largeArc} 1 ${x} ${y}
    Z
  `;
}


const basicAttackCooldown = computed(() => {
  return 1 / hero.value.attackSpeed;
});

/* ===============================
   FINAL DAMAGE
================================ */
const finalDamage = computed(() => {
  if (!activeSkill.value) return 0;

  const skill = activeSkill.value;

  let raw = baseDamage.value;

  if (skill.type === "physical") {
    raw += hero.value.atk * skill.scaling;
  } else if (skill.type === "magic") {
    raw += hero.value.magic * skill.scaling;
  }

  raw *= skill.hits;

  if (skill.type === "true") {
    return Math.round(raw);
  }

  if (skill.type === "physical") {
    const effArmor = Math.max(enemy.value.armor - hero.value.pen, 0);
    let dmg = applyDefense(raw, effArmor);
    if (critEnabled.value) dmg *= hero.value.critMultiplier;
    return Math.round(dmg);
  }

  if (skill.type === "magic") {
    const effMR = Math.max(enemy.value.magicDef - hero.value.magicPen, 0);
    return Math.round(applyDefense(raw, effMR));
  }

  return 0;
});
</script>

<style scoped>
.sim-root {
  /* max-width: 420px; */
  width: 500px;
  margin: auto;
  padding: 20px;
  font-family: system-ui, sans-serif;
  color: white;
  background: #0f0f0f;
  border-radius: 16px;
}

.title {
  text-align: center;
  margin-bottom: 16px;
}

.skill-bar {
  display: flex;
  justify-content: space-between;
  
  margin: 8px 64px;
}

.skill-circle {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: #222;
  display: grid;
  place-items: center;
  font-weight: 700;
  cursor: pointer;
  border: 2px solid transparent;
}

.skill-circle.active {
  /* border-color: #ffd166; */
  box-shadow: 0 0 12px rgba(255, 209, 102, 0.6);
}

.controls {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.controls label {
  display: flex;
  align-items: center;
  gap: 6px;
}

.panel {
  background: #151515;
  padding: 14px;
  border-radius: 12px;
}

.panel.muted {
  text-align: center;
  opacity: 0.6;
}

.result {
  margin-top: 12px;
  font-size: 14px;
}

.result span {
  display: block;
  font-size: 26px;
  font-weight: 800;
  color: #ff5959;
}

.skill-circle {
  position: relative;
}

.skill-circle.disabled {
  opacity: 0.4;
  pointer-events: none;
}

.cooldown-ring {
  position: absolute;
  inset: 0;
  transform: rotate(-90deg);
}

.cooldown-path {
  fill: none;
  stroke: rgba(0, 0, 0, 0.7);
  stroke-width: 4;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.05s linear;
}

.basic-attack-bar {
  display: flex;
  justify-content: center;
  margin: 12px 0;
}

.skill-circle.basic {
  display: flex;
  align-items: center;
  justify-content: center;
}

.skill-circle.basic:not(.disabled):hover {
  box-shadow: 0 0 10px rgba(142, 202, 230, 0.7);
}

.cooldown-pie {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.cooldown-pie-fill {
  fill: rgb(0, 0, 0); /* dark mask */
}

.icon-wrapper {
  position: relative;
  display: grid;
  place-items: center;
}

.icon-wrapper svg {
  z-index: 1;
}

.cooldown-text {
  position: absolute;
  z-index: 2;

  font-size: 12px;
  font-weight: 800;
  color: white;

  text-shadow: 0 0 4px black;
  pointer-events: none;
}
.skill-circle.disabled .icon-wrapper svg {
  opacity: 0.35;
}
.combo-bar {
  height: 6px;
  width: 100%;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 999px;
  overflow: hidden;
  margin-top: 6px;

  opacity: 0;
  transform: translateY(-4px);
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.combo-bar.visible {
  opacity: 1;
  transform: translateY(0);
}

.combo-bar-fill {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, #ffd166, #ff5959);
  transform-origin: left;
  transition: transform 0.05s linear;
}

.lock-text {
  position: absolute;
  font-size: 20px;
  opacity: 0.7;
}

/* DEFAULT SKILL SIZE */
.skill-circle {
  width: 64px;
  height: 64px;
  border-radius: 50%;
}

/* 🔥 BIG BASIC ATTACK */
.skill-circle.basic {
  width: 96px;
  height: 96px;

  background: radial-gradient(circle at top, #dbdbdb, #aab7bb);

  /* border: 3px solid #c1d5de; */
  box-shadow: 0 0 16px rgba(142, 202, 230, 0.5),
    inset 0 0 12px rgba(255, 255, 255, 0.2);
}

/* Bigger icon inside */
.skill-circle.basic .icon-wrapper svg {
  width: 36px;
  height: 36px;
}

/* Hover feedback */
.skill-circle.basic:not(.disabled):hover {
  transform: scale(1.05);
  box-shadow: 0 0 24px rgba(225, 172, 37, 0.8);
}

.battle-screen {
  margin-top: 0.5rem;
  margin-bottom: 2rem;
}

.skill-circle.channeling {
  border-color: #ff5959;
  box-shadow: 0 0 16px rgba(255, 89, 89, 0.9),
    inset 0 0 10px rgba(255, 255, 255, 0.25);

  animation: channelPulse 0.7s infinite alternate;
}
.skill-ring {
  position: absolute;
  inset: -3px;
  pointer-events: none;
}

/* Level segments stay the same */
.level-segment {
  fill: none;
  stroke-width: 2.5;
  stroke-linecap: round;
  transition: stroke 0.2s ease;
}

.level-segment.empty {
  stroke: rgba(255, 255, 255, 0.2);
}

.level-segment.filled {
  stroke: #ffd166;
  filter: drop-shadow(0 0 4px rgba(255, 209, 102, 0.6));
}

/* Cooldown overlay (pie mask) */
.ring-mask {
  fill: rgba(0, 0, 0, 0.75); /* darken ring */
}

@keyframes channelPulse {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.06);
  }
}

@media (max-width: 600px) {
  .sim-root {
    width: 100%;
  }

  .skill-bar {
    margin: 8px 32px;
    gap:24px;
  }
}
</style>
