<template>
  <div class="sim-root">
    <div>
  <button class="title-btn" @click="nextBuild">
  {{ currentBuildLabel }}  | <PhCoins /> {{ totalPrice.toLocaleString() }}
</button>


<div class="current-build-row" v-if="buildItems.length">
 <ItemCircle
  v-for="(filename, i) in buildItems"
  :key="i"
  :filename="filename"
  :resolveImage="resolveImage"
  :getItemInfo="getItemInfo"
  :placeholderIcon="PhBackpack"
  size="xsm"
  @mouseenter="showFloatingTooltip"
  @mouseleave="hideFloatingTooltip"
/>

</div>

    </div>

    <!-- BATTLE SPELL DURATION BAR -->
    <div class="spell-duration-bar" :class="{ visible: spellDurationActive }">
      <div class="spell-duration-label">{{ activeSpellName }}</div>
      <div
        class="spell-duration-fill"
        :style="{ transform: `scaleX(${spellDurationProgress})` }"
      ></div>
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
        <svg class="skill-ring" viewBox="0 0 36 36">
          <!-- LEVEL SEGMENTS -->
          <template v-for="i in maxSkillLevel(skill)" :key="'lvl-' + i">
            <path
              :d="levelArcPath(i, maxSkillLevel(skill))"
              :class="['level-segment', i <= skill.level ? 'filled' : 'empty']"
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

     <!-- BATTLE SPELL (from build item 12) -->
  <div class="battle-spell-wrapper battle-spell-circle" v-if="battleSpellItem">
    <ItemCircle
      :filename="battleSpellItem"
      :resolveImage="resolveImage"
      :getItemInfo="getItemInfo"
      :placeholderIcon="PhLightning"
      size="sm"
      :class="{ disabled: battleSpellCd > 0 }"
      @click="tapBattleSpell"   
      @mouseenter="showFloatingTooltip"
      @mouseleave="hideFloatingTooltip"
    />
    
    <span v-if="battleSpellCd > 0" class="cooldown-text">
      {{ Math.ceil(battleSpellCd) }}
    </span>

    <svg v-if="battleSpellCd > 0" class="cooldown-pie" viewBox="0 0 36 36">
      <path
        class="cooldown-pie-fill"
        :d="cooldownPiePath({ cdRemaining: battleSpellCd, cooldown: activeBattleSpell?.cooldown || 1 })"
      />
    </svg>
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
import { PhSword,PhCoins,PhBackpack } from "@phosphor-icons/vue";

import HeroAnimation from "./HeroAnimation.vue";
import { Icon } from "@iconify/vue";

import { PhLightning, PhFire, PhStar } from "@phosphor-icons/vue";
import ItemCircle from "./Builds/ItemCircle.vue";

import { onMounted, onUnmounted } from "vue";
import { db } from "@/firebase";
import { doc, getDoc } from "firebase/firestore";

import battleSpells from "@/data/battle_spells.json";
import { dispatchSpell } from "@/utils/spells/index.js";
import itemPassiveMap from "@/data/items_passive.json";
import itemsData from "@/data/items_base.json";

const passiveModules = import.meta.glob([
  "@/utils/itempassive/*.js",
  "@/utils/items/*.js"
], { eager: true });

const passivesMap = {};
for (const path in passiveModules) {
  const filename = path.split('/').pop().replace('.js', '');
  const moduleExports = passiveModules[path];
  const fn = Object.values(moduleExports).find(e => typeof e === 'function');
  if (fn) {
    passivesMap[filename] = fn;
  }
}


onMounted(async () => {
  const snap = await getDoc(doc(db, "builderArray", "main"));
  if (!snap.exists()) return;

  const raw = snap.data().items || {};

  // convert Firestore object map → ordered array
  const rows = Object.keys(raw)
    .sort((a, b) => Number(a) - Number(b))
    .map((k) => {
      const r = raw[k];
      return Array.isArray(r) ? r : Object.values(r);
    });

  builds.value = rows;

  if (builds.value.length) {
    equipBuild(builds.value[0]);
  }

  globalTick = setInterval(() => {
    if (combatCtx.value) {
      combatCtx.value.timeSinceCombat += 1;
      combatCtx.value.timeSinceMagicDamageTaken += 1;
      combatCtx.value.emit('tick');
      if (combatCtx.value.timeSinceCombat % 30 === 0 && combatCtx.value.timeSinceCombat > 0) {
        combatCtx.value.emit('timer_30s');
      }
      combatCtx.value.emit('check_timers');
    }
    activeBuffs.value = { ...activeBuffs.value };
    activeDebuffs.value = { ...activeDebuffs.value };
  }, 1000);

  window.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
  if (globalTick) clearInterval(globalTick);
});

function handleKeydown(e) {
  if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
  const key = e.key.toLowerCase();
  if (key === "l") tapBasicAttack();
  else if (key === "i") tapSkill(skills.value.find((s) => s.id === 1));
  else if (key === "o") tapSkill(skills.value.find((s) => s.id === 2));
  else if (key === "p") tapSkill(skills.value.find((s) => s.id === 3));
  else if (key === "k" && battleSpellItem.value) tapBattleSpell();
}

const builds = ref([]);
const equippedItems = ref([]);


const currentBuildIndex = ref(0);

const currentBuild = computed(
  () => builds.value[currentBuildIndex.value] || null
);

const currentBuildLabel = computed(() =>
  builds.value.length
    ? `Build ${currentBuildIndex.value + 1}`
    : "No Build Selected"
);

const battleSpellMap = Object.fromEntries(
  battleSpells.map(s => [s.id + ".webp", s])
);

const activeBattleSpell = computed(() => {
  if (!battleSpellItem.value) return null;
  return battleSpellMap[normalize(battleSpellItem.value)] || null;
});
const battleSpellCd = ref(0);
let battleSpellRaf = null;

const spellDurationActive = ref(false);
const spellDurationProgress = ref(0);
const activeSpellName = ref("");
let spellDurationRaf = null;


// auto-import images
const allImages = import.meta.glob("../assets/img/**/*.{png,jpg,jpeg,webp}", {
  eager: true,
});

const resolveImage = (filename) => {
  if (!filename) return null;
  const entry = Object.entries(allImages).find(([key]) =>
    key.endsWith(filename)
  );
  return entry ? entry[1].default : null;
};

const normalize = (f) => f.toLowerCase().replace(/\s+/g, "_");

const itemMap = Object.fromEntries(
  itemsData.map((item) => [normalize(item.id) + ".webp", item])
);

const getItemInfo = (filename) => {
  if (!filename) return null;
  return itemMap[normalize(filename)] || null;
};

const totalPrice = computed(() => {
  return equippedItems.value.slice(0, 6).reduce((sum, filename) => {
    if (!filename) return sum;

    const item = itemMap[normalize(filename)];
    return sum + (item?.price || 0);
  }, 0);
}); 

function getEquippedStats() {
  const totals = {};

  equippedItems.value.forEach((filename) => {
    const item = itemMap[normalize(filename)];
    if (!item || !item.stats) return;

    for (const [stat, value] of Object.entries(item.stats)) {
      totals[stat] = (totals[stat] || 0) + value;
    }
  });

  return totals;
}

const activeBuffs = ref({});
const activeDebuffs = ref({});
const activeStacks = ref({});
const activeCooldowns = ref({});
let globalTick = null;

class CombatContext {
  constructor() {
    this.listeners = {};
    this.timeSinceCombat = 100;
    this.timeSinceMagicDamageTaken = 100;
    this.state = {};
  }
  get stats() {
    return { ...hero.value, extraPhysicalAttack: itemTotals.value.physical_attack || 0 };
  }
  get heroLevel() { return { value: heroLevel.value }; }

  on(event, cb) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(cb);
  }
  emit(event, ...args) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(...args));
    }
  }
  addBuff(name, stats, duration = 3) {
    activeBuffs.value = { ...activeBuffs.value, [name]: { stats, expires: duration === Infinity ? Infinity : performance.now() + duration * 1000 } };
  }
  removeBuff(name) {
    const newBuffs = { ...activeBuffs.value };
    delete newBuffs[name];
    activeBuffs.value = newBuffs;
  }
  removeDebuff(name) {
    const newDebuffs = { ...activeDebuffs.value };
    delete newDebuffs[name];
    activeDebuffs.value = newDebuffs;
  }
  addBuffStack(name, stats, duration, maxStacks) {
    const currentCount = activeStacks.value[name] || 0;
    const newCount = Math.min(currentCount + 1, maxStacks);
    activeStacks.value = { ...activeStacks.value, [name]: newCount };
    const stackedStats = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, v * newCount]));
    this.addBuff(name, stackedStats, duration);
  }
  setBuff(name, stats, duration = Infinity) { this.addBuff(name, stats, duration); }
  addDebuff(name, stats, duration = 3) {
    activeDebuffs.value = { ...activeDebuffs.value, [name]: { stats, expires: duration === Infinity ? Infinity : performance.now() + duration * 1000 } };
  }
  addDebuffStack(name, stats, duration, maxStacks) {
    const currentCount = activeStacks.value[name] || 0;
    const newCount = Math.min(currentCount + 1, maxStacks);
    activeStacks.value = { ...activeStacks.value, [name]: newCount };
    const stackedStats = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, v * newCount]));
    this.addDebuff(name, stackedStats, duration);
  }
  addStack(name, amount, duration, max = Infinity) {
    activeStacks.value = { ...activeStacks.value, [name]: Math.min((activeStacks.value[name] || 0) + amount, max) };
  }
  getStack(name) { return activeStacks.value[name] || 0; }
  clearStack(name) { activeStacks.value = { ...activeStacks.value, [name]: 0 }; }
  addStat(statName, amount) { this.addBuff(`perm_${statName}`, { [statName]: amount }, Infinity); }
  dealDamage(target, type, amount, isMainHit = false) {
    const rounded = Math.round(amount);
    if (target === hero.value) {
      battleState.value.hero.hp = Math.max(0, battleState.value.hero.hp - rounded);
    } else {
      target.hp = Math.max(0, target.hp - rounded);
      if (target === enemy.value) battleState.value.enemy.hp = target.hp;
    }
    
    if (isMainHit) {
      battleRef.value?.playSkill(rounded, false);
    } else {
      battleRef.value?.playItemProc?.(rounded, false);
    }
    registerComboHit(rounded, isMainHit);
  }
  dealAoEDamage(type, amount, radius) { this.dealDamage(enemy.value, type, amount, true); }
  applyBurn(name, info) { this.dealDamage(enemy.value, info.damageType, enemy.value.maxHp * (info.maxHpPercent/100), true); }
  triggerChainLightning(target, info) { this.dealDamage(target, info.type, info.base, false); }
  startCooldown(name, duration) { activeCooldowns.value = { ...activeCooldowns.value, [name]: performance.now() + duration * 1000 }; }
  isCooldownReady(name) { return !activeCooldowns.value[name] || performance.now() >= activeCooldowns.value[name]; }
  resetCombatTimer() { this.timeSinceCombat = 0; }
  distanceTo(target) { return 3; }
  reduceUltimateCooldownPercent(percent) {
    const ult = skills.value.find(s => s.id === 3);
    if (ult && ult.cdRemaining > 0) ult.cdRemaining -= (ult.cooldown * percent / 100);
  }
  grantBonusExpAndGold() { }
  restoreHp(amount) {
    battleState.value.hero.hp = Math.min(hero.value.maxHp, battleState.value.hero.hp + Math.round(amount));
  }
  restoreMana(amount) { hero.value.mana = Math.min(HERO_BASE.mana, (hero.value.mana || 0) + Math.round(amount)); }
  addShield(name, amount, duration) {
    const rounded = Math.round(amount);
    battleState.value.hero.shield += rounded;
    if (duration !== Infinity) {
      setTimeout(() => {
        battleState.value.hero.shield = Math.max(0, battleState.value.hero.shield - rounded);
      }, duration * 1000);
    }
  }
  applyAura(name, stats, radius) { this.addDebuff(name, stats, 1.5); }
}

const combatCtx = ref(new CombatContext());

function getPassiveIdsForItem(itemId) {
  let rawNames = [itemId];
  
  if (itemPassiveMap) {
    let foundRaw = null;
    if (Array.isArray(itemPassiveMap)) {
      const entry = itemPassiveMap.find(e => 
        (e.id && normalize(e.id) === itemId) || 
        (e.itemId && normalize(e.itemId) === itemId) ||
        (e.name && normalize(e.name) === itemId)
      );
      if (entry) {
        foundRaw = entry.passive || entry.passives || entry.passiveName || entry.passive_name;
      }
    } else {
      const matchedKey = Object.keys(itemPassiveMap).find(k => normalize(k) === itemId);
      if (matchedKey) {
        foundRaw = itemPassiveMap[matchedKey];
      }
    }

    if (foundRaw) {
      if (Array.isArray(foundRaw)) {
        rawNames = foundRaw;
      } else if (typeof foundRaw === 'string') {
        rawNames = foundRaw.split(',').map(s => s.trim());
      }
    }
  }

  const validIds = [];
  rawNames.forEach(name => {
    const pId = normalize(name);
    if (passivesMap[pId]) validIds.push(pId);
    else if (passivesMap[itemId]) validIds.push(itemId); // Fallback to item ID
  });

  return [...new Set(validIds)];
}

function reloadPassives() {
  activeBuffs.value = {};
  activeDebuffs.value = {};
  activeStacks.value = {};
  activeCooldowns.value = {};
  combatCtx.value = new CombatContext();

  equippedItems.value.forEach(filename => {
    if (!filename) return;
    const itemId = normalize(filename).replace('.webp', '');
    
    const pIds = getPassiveIdsForItem(itemId);
    pIds.forEach(pId => {
      const fn = passivesMap[pId];
      if (fn) fn(combatCtx.value);
    });
  });
}

function equipBuild(row) {
  equippedItems.value = [...row];

  const totalStats = getEquippedStats();
  console.log("🧮 Equipped item stats:", totalStats);

  const equippedPassives = [];
  equippedItems.value.forEach((filename) => {
    if (!filename) return;
    const itemId = normalize(filename).replace(".webp", "");
    equippedPassives.push(...getPassiveIdsForItem(itemId));
  });
    
  console.log("✨ Equipped passives:", equippedPassives.join(", ") || "none");

  enemy.value.hp = enemy.value.maxHp;
  battleState.value.hero.hp = hero.value.maxHp;
  reloadPassives();
}


function nextBuild() {
  if (!builds.value.length) return;

  currentBuildIndex.value = (currentBuildIndex.value + 1) % builds.value.length;

  const row = builds.value[currentBuildIndex.value];

  console.log("🔸 Switched to build:", currentBuildIndex.value, row);

  equipBuild(row);
}

const buildItems = computed(() =>
  equippedItems.value.slice(0, 6)
);


const battleSpellItem = computed(() =>
  equippedItems.value[12] || null // 12th = battle spell
);

let inspireTimer = null;
function endInspireBuff() {
  if (!battleState.value.combat.inspireActive) return;
  
  if (combatCtx.value) {
    combatCtx.value.removeBuff('inspire');
  }
  
  battleState.value.combat.inspireActive = false;
  if (inspireTimer) {
    clearTimeout(inspireTimer);
    inspireTimer = null;
  }
}

function processBattleSpell(spell) {
  if (!spell) return;

  dispatchSpell(spell, {
    hero,
    heroLevel,
    enemy,
    battleState,
    battleRef,
    applyDefense,
    startSpellDurationBar,
    endInspireBuff,
    registerComboHit,
    setInspireTimer: (t) => inspireTimer = t,
    combatCtx: combatCtx.value
  });
}

function startSpellDurationBar(name, durationSec) {
  if (spellDurationRaf) cancelAnimationFrame(spellDurationRaf);

  activeSpellName.value = name;
  spellDurationActive.value = true;
  const start = performance.now();
  const durationMs = durationSec * 1000;

  function tick(now) {
    const elapsed = now - start;
    const remaining = Math.max(durationMs - elapsed, 0);

    spellDurationProgress.value = remaining / durationMs;

    if (remaining > 0) {
      spellDurationRaf = requestAnimationFrame(tick);
    } else {
      spellDurationActive.value = false;
      spellDurationRaf = null;
    }
  }

  spellDurationRaf = requestAnimationFrame(tick);
}
function tapBattleSpell() {
  console.log("🔥 Battle spell clicked");

  const spell = activeBattleSpell.value;

  if (!spell) {
    console.log("❌ No spell found");
    return;
  }

  if (battleSpellCd.value > 0) {
    console.log("⏳ Still on cooldown:", battleSpellCd.value);
    return;
  }

  console.log("✅ Casting spell:", spell);

  processBattleSpell(spell);
  startBattleSpellCooldown(spell.cooldown);
}

function startBattleSpellCooldown(cd) {
  battleSpellCd.value = cd;
  const start = performance.now();

  function tick(now) {
    const elapsed = (now - start) / 1000;
    battleSpellCd.value = Math.max(cd - elapsed, 0);

    if (battleSpellCd.value > 0) {
      battleSpellRaf = requestAnimationFrame(tick);
    }
  }

  battleSpellRaf = requestAnimationFrame(tick);
}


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
    magic: 0,          // 👈 you forgot this
  armor: 24,
  magicDef: 15,
  attackSpeed: 1.06,
  moveSpeed: 	260,   // 👈 add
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

const itemTotals = computed(() => {
  const totals = {};
  equippedItems.value.slice(0, 6).forEach((filename) => { // only first 6 items
    const item = itemMap[normalize(filename)];
    if (!item?.stats) return;
    for (const [k, v] of Object.entries(item.stats)) {
      totals[k] = (totals[k] || 0) + v;
    }
  });
  return totals;
});

const activeBuffStats = computed(() => {
  const totals = {};
  const now = performance.now();
  for (const buff of Object.values(activeBuffs.value)) {
    if (buff.expires >= now && buff.stats) {
      for (const [k, v] of Object.entries(buff.stats)) {
        totals[k] = (totals[k] || 0) + v;
      }
    }
  }
  return totals;
});

const hero = computed(() => {
  const lvl = heroLevel.value - 1;
  const t = itemTotals.value;
  const buffs = activeBuffStats.value;

  let baseAtk = HERO_BASE.atk + HERO_GROWTH.atk * lvl;
  let itemAtk = t.physical_attack || 0;
  let buffAtk = buffs.physicalAttack || 0;
  let atkPercent = buffs.physicalAttackPercent || 0;
  let finalAtk = (baseAtk + itemAtk + buffAtk) * (1 + atkPercent / 100);

  let baseMagic = HERO_BASE.magic || 0;
  let itemMagic = t.magic_power || 0;
  let buffMagic = buffs.magicPower || 0;
  let magicPercent = buffs.magicPowerPercent || 0;
  let finalMagic = (baseMagic + itemMagic + buffMagic) * (1 + magicPercent / 100);

  let baseArmor = HERO_BASE.armor + HERO_GROWTH.armor * lvl;
  let finalArmor = baseArmor + (t.physical_defense || 0) + (buffs.physicalDefense || 0);

  let baseMagicDef = HERO_BASE.magicDef + HERO_GROWTH.magicDef * lvl;
  let finalMagicDef = baseMagicDef + (t.magic_defense || 0) + (buffs.magicDefense || 0);

  let baseAs = HERO_BASE.attackSpeed + HERO_GROWTH.attackSpeed * lvl;
  let finalAs = baseAs + ((t.attack_speed || 0) + (buffs.attackSpeedPercent || 0)) / 100;

  let finalPen = 30 + (t.physical_penetration || 0) + (buffs.physicalPenetration || 0);
  let finalMagicPen = 20 + (t.magic_penetration || 0) + (buffs.magicPenetration || 0);

  let finalCritChance = (t.crit_chance || 0) + (buffs.critChance || 0);
  if (buffs.convertCritToAs) {
    finalAs += finalCritChance / 100;
    finalCritChance = 0; // Nullify ability to crit
  }
  let maxAs = buffs.attackSpeedCap500 ? 5.00 : 3.00;
  finalAs = Math.min(finalAs, maxAs);

  let baseHpRegen = HERO_BASE.hpRegen + HERO_GROWTH.hpRegen * lvl;
  let finalHpRegen = baseHpRegen + (t.hp_regen || 0) + (buffs.hpRegen || 0);

  let baseMs = HERO_BASE.moveSpeed;
  let finalMs = baseMs + (t.movement_speed || 0) + (buffs.movementSpeed || 0);
  finalMs *= (1 + (buffs.movementSpeedPercent || 0) / 100);

  return {
    maxHp: HERO_BASE.hp + HERO_GROWTH.hp * lvl + (t.hp || 0) + (buffs.hp || 0),
    hp: battleState.value?.hero?.hp || (HERO_BASE.hp + HERO_GROWTH.hp * lvl + (t.hp || 0)),
    mana: 500 + (t.mana || 0) + (buffs.mana || 0),
    maxMana: 500 + (t.mana || 0) + (buffs.mana || 0),
    hpRegen: finalHpRegen,
    baseHpRegen: baseHpRegen,
    bonusHpRegen: finalHpRegen - baseHpRegen,
    atk: finalAtk,
    baseAtk: baseAtk,
    bonusAtk: finalAtk - baseAtk,
    magic: finalMagic,
    baseMagic: baseMagic,
    bonusMagic: finalMagic - baseMagic,
    armor: finalArmor,
    baseArmor: baseArmor,
    bonusArmor: finalArmor - baseArmor,
    magicDef: finalMagicDef,
    baseMagicDef: baseMagicDef,
    bonusMagicDef: finalMagicDef - baseMagicDef,
    attackSpeed: finalAs,
    baseAs: baseAs,
    bonusAs: finalAs - baseAs,
    pen: finalPen,
    magicPen: finalMagicPen,
    moveSpeed: finalMs,
    baseMs: baseMs,
    bonusMs: finalMs - baseMs,
    critMultiplier: 2.0 + (buffs.critDamage || 0) / 100,
    critChance: finalCritChance,
    shield: battleState.value?.hero?.shield || 0,
    get currentHp() { return this.hp; },
    get hpPercent() { return (this.hp / this.maxHp) * 100; },
  };
});




const enemy = ref({
  hp: 2400,
  maxHp: 2400,
  armor: 120,
  magicDef: 90,
  marked: false, // 👈 ADD
  isMonster: false,
  isMinion: false,
  get currentHp() { return this.hp; },
  get hpPercent() { return (this.hp / this.maxHp) * 100; },
  addDebuff(name, stats, duration) { if (combatCtx.value) combatCtx.value.addDebuff(name, stats, duration); },
  addDebuffStack(name, stats, duration, maxStacks) { if (combatCtx.value) combatCtx.value.addDebuffStack(name, stats, duration, maxStacks); },
  applyBurn(name, info) { if (combatCtx.value) combatCtx.value.applyBurn(name, info); }
});

const enemyStats = computed(() => {
  const debuffs = {};
  const now = performance.now();
  for (const d of Object.values(activeDebuffs.value)) {
    if (d.expires >= now && d.stats) {
      for (const [k, v] of Object.entries(d.stats)) {
        debuffs[k] = (debuffs[k] || 0) + v;
      }
    }
  }

  let finalArmor = enemy.value.armor + (debuffs.physicalDefense || 0);
  finalArmor *= (1 + (debuffs.physicalDefensePercent || 0) / 100);

  let finalMagicDef = enemy.value.magicDef + (debuffs.magicDefense || 0);
  finalMagicDef *= (1 + (debuffs.magicDefensePercent || 0) / 100);

  return {
    ...enemy.value,
    armor: finalArmor,
    magicDef: finalMagicDef
  };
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
    hp: 2669,
    maxHp: 2669,
    level: 1,
  },
  enemy: {
    hp: 2400,
    maxHp: 2400,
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
    inspireActive: false,
    inspireHitsLeft: 0,
    inspireAsBuff: 0,
    inspirePenBuff: 0,
    vengeanceActive: false,
    arrivalActive: false,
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
  battleState.value.hero = {
    level: heroLevel.value,
    hp: hero.value.hp,
    maxHp: hero.value.maxHp,
    atk: hero.value.atk,
    baseAtk: hero.value.baseAtk,
    bonusAtk: hero.value.bonusAtk,
    armor: hero.value.armor,
    baseArmor: hero.value.baseArmor,
    bonusArmor: hero.value.bonusArmor,
    magicDef: hero.value.magicDef,
    baseMagicDef: hero.value.baseMagicDef,
    bonusMagicDef: hero.value.bonusMagicDef,
    attackSpeed: hero.value.attackSpeed,
    baseAs: hero.value.baseAs,
    bonusAs: hero.value.bonusAs,
    pen: hero.value.pen,
    magic: hero.value.magic,
    baseMagic: hero.value.baseMagic,
    bonusMagic: hero.value.bonusMagic,
    hpRegen: hero.value.hpRegen,
    baseHpRegen: hero.value.baseHpRegen,
    bonusHpRegen: hero.value.bonusHpRegen,
    magicPen: hero.value.magicPen,
    shield: hero.value.shield,
    moveSpeed: hero.value.moveSpeed,
    baseMs: hero.value.baseMs,
    bonusMs: hero.value.bonusMs,
  };
});


/* ===============================
   STATE
================================ */
const activeSkill = ref(null);
const skillLevel = ref(1);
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

  const startRad = ((start - 90) * Math.PI) / 180;
  const endRad = ((end - 90) * Math.PI) / 180;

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

  const applied = Math.round(shieldValue);
  battleState.value.hero.shield += applied;

  setTimeout(() => {
    battleState.value.hero.shield = Math.max(battleState.value.hero.shield - applied, 0);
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

function registerComboHit(damage, isMainHit = true) {
  const now = performance.now();

  if (tapCount.value > 0 && now - lastHitTime.value > COMBO_WINDOW) {
    resetComboAndCooldowns();
  }

  if (isMainHit) {
    tapCount.value++;
  }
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

function calculateSingleDamage(skill, isCrit = false) {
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
    if (isCrit) dmg *= hero.value.critMultiplier;
    return dmg;
  }

  if (skill.type === "magic") {
    const effMR = Math.max(enemy.value.magicDef - hero.value.magicPen, 0);
    return applyDefense(raw, effMR);
  }

  return 0;
}

function calculateBasicAttackDamage(isCrit = false) {
  let raw = hero.value.atk;

  // 🔥 MARK BONUS
  if (enemy.value.marked) {
    raw += MARK_BONUS_FLAT + hero.value.maxHp * MARK_BONUS_HP_RATIO;
  }

  let bonusTrueDamage = 0;
  const now = performance.now();
  for (const [name, buff] of Object.entries(activeBuffs.value)) {
    if (buff.expires >= now && buff.stats.nextBasicAttackTrueDamage && buff.stats.charges > 0) {
      bonusTrueDamage += buff.stats.nextBasicAttackTrueDamage;
      activeBuffs.value[name].stats.charges--;
      if (buff.stats.nextBasicAttackSlow) {
         combatCtx.value.addDebuff(`${name}_slow`, { movementSpeedPercent: buff.stats.nextBasicAttackSlow.amount }, buff.stats.nextBasicAttackSlow.duration);
      }
    }
  }

  const effArmor = Math.max(enemyStats.value.armor - hero.value.pen, 0);
  let dmg = applyDefense(raw, effArmor);

  if (isCrit) {
    dmg *= hero.value.critMultiplier;
  }

  return Math.round(dmg) + Math.round(bonusTrueDamage);
}

async function tapBasicAttack() {
  if (basicAttack.value.cdRemaining > 0) return;
  activeSkill.value = {
    ...basicAttack.value,
    base: [hero.value.atk],
    level: 1,
  };

  await delay(ACTION_DELAY);

  const isCrit = Math.random() * 100 <= hero.value.critChance;

  combatCtx.value.emit('attack', enemy.value);
  combatCtx.value.emit('basic_attack', enemy.value);

  let damageInfo = { amount: calculateBasicAttackDamage(isCrit), multiplier: 1.0, isBasicAttack: true };
  combatCtx.value.emit('before_damage', enemy.value, damageInfo);
  let dmg = Math.round(damageInfo.amount * damageInfo.multiplier);

  // 🔥 ARRIVAL TRUE DAMAGE
  if (battleState.value.combat.arrivalActive) {
     dmg += 100 + (heroLevel.value * 10);
     battleState.value.combat.arrivalActive = false; 
  }

  // 🔥 INSPIRE HEAL
  if (battleState.value.combat.inspireActive && battleState.value.combat.inspireHitsLeft > 0) {
     const heal = 60 + (hero.value.atk * 0.15) + (hero.value.magic * 0.1);
     combatCtx.value.restoreHp(heal);
     battleState.value.combat.inspireHitsLeft--;

     if (battleState.value.combat.inspireHitsLeft <= 0) {
       endInspireBuff();
     }
  }

  battleState.value.enemy.hp = Math.max(battleState.value.enemy.hp - dmg, 0);
  enemy.value.hp = battleState.value.enemy.hp;

  battleState.value.combat.lastDamage = dmg;
  battleState.value.combat.crit = isCrit;

  combatCtx.value.emit('deal_damage', enemy.value, { amount: dmg, isBasicAttack: true });
  combatCtx.value.emit('damage', enemy.value, { amount: dmg, isBasicAttack: true });
  combatCtx.value.emit('basic_attack_damage', dmg);
  combatCtx.value.emit('hit', enemy.value);
  if (isCrit) combatCtx.value.emit('critical_hit');

  // 🔥 TRIGGER ANIMATION
  battleRef.value?.playBasicAttack(dmg, isCrit);

  registerComboHit(dmg);
  startBasicAttackCooldown();
  combatCtx.value.resetCombatTimer();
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
  combatCtx.value.emit('skill_cast', skill);

  await delay(ACTION_DELAY); // ⏳ PROJECTILE / TRAVEL TIME

  const isCrit = skill.type === 'physical' && (Math.random() * 100 <= hero.value.critChance);

  let damageInfo = { amount: calculateSingleDamage(skill, isCrit), multiplier: 1.0, isSkill: true };
  combatCtx.value.emit('before_damage', enemy.value, damageInfo);
  
  let dmg = Math.round(damageInfo.amount * damageInfo.multiplier);
  battleState.value.enemy.hp = Math.max(battleState.value.enemy.hp - dmg, 0);
  enemy.value.hp = battleState.value.enemy.hp;

  applyMark();
  applyAkaiShield();

  combatCtx.value.emit('deal_damage', enemy.value, { amount: dmg, isSkill: true });
  combatCtx.value.emit('damage', enemy.value, { amount: dmg, isSkill: true });
  combatCtx.value.emit('skill_hit', enemy.value);
  combatCtx.value.emit('hit', enemy.value);
  if (isCrit) combatCtx.value.emit('critical_hit');

  battleRef.value?.playSkill(dmg, isCrit);

  registerComboHit(dmg);
  startCooldown(skill);
  combatCtx.value.resetCombatTimer();
}

function resetComboAndCooldowns() {
  cancelUltimate(); // 👈 ADD THIS FIRST
  endInspireBuff();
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

  // ⛔ STOP BATTLE SPELL CD LOOP
  if (battleSpellRaf) {
    cancelAnimationFrame(battleSpellRaf);
    battleSpellRaf = null;
  }
  battleSpellCd.value = 0;

  // ⛔ STOP SPELL DURATION
  if (spellDurationRaf) {
    cancelAnimationFrame(spellDurationRaf);
    spellDurationRaf = null;
  }
  spellDurationActive.value = false;
  spellDurationProgress.value = 0;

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


const showFloatingTooltip = (e) => {
  const tooltip = e.target.querySelector(".tooltip-text");
  if (!tooltip) return;

  const box = e.target.getBoundingClientRect();
  const tW = tooltip.offsetWidth;
  const tH = tooltip.offsetHeight;

  let x = box.right + 10;
  let y = box.top + box.height / 2 - tH / 2;

  // flip left if off screen
  if (x + tW > window.innerWidth) {
    x = box.left - tW - 10;
  }

  // keep inside top/bottom
  if (y < 4) y = 4;
  if (y + tH > window.innerHeight - 4) y = window.innerHeight - tH - 4;

  tooltip.style.left = `${x}px`;
  tooltip.style.top = `${y}px`;
  tooltip.classList.add("show");
};

const hideFloatingTooltip = (e) => {
  const tooltip = e.target.querySelector(".tooltip-text");
  if (tooltip) tooltip.classList.remove("show");
};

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
    const effArmor = Math.max(enemyStats.value.armor - hero.value.pen, 0);
    let dmg = applyDefense(raw, effArmor);
    return Math.round(dmg);
  }

  if (skill.type === "magic") {
    const effMR = Math.max(enemyStats.value.magicDef - hero.value.magicPen, 0);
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
.basic-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.battle-spell-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.battle-spell-circle {
  transform: scale(1.1);
}

.battle-spell-circle:hover {
  transform: scale(1.2);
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

.spell-duration-bar {
  position: relative;
  height: 16px;
  width: 100%;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 999px;
  overflow: hidden;
  margin-top: 12px;
  opacity: 0;
  transform: translateY(-4px);
  transition: opacity 0.15s ease, transform 0.15s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spell-duration-bar.visible {
  opacity: 1;
  transform: translateY(0);
}

.spell-duration-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, #4facfe, #00f2fe);
  transform-origin: left;
  transition: transform 0.05s linear;
  z-index: 1;
}

.spell-duration-label {
  position: relative;
  z-index: 2;
  font-size: 10px;
  font-weight: 800;
  color: white;
  text-shadow: 0 0 4px black;
  text-transform: uppercase;
  letter-spacing: 0.5px;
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


.title-btn {
  display: block;
  width: 100%;            /* 🔥 full width */
  padding: 10px 14px;     /* bigger click area */
  margin-bottom: 10px;

  font-size: 13px;        /* 🔥 fix tiny text */
  font-weight: 600;
  text-align: center;

  border-radius: 10px;
  border: 1px solid #3a3a3a;

  background: linear-gradient(180deg, #2b2b2b, #1a1a1a);
  color: white;
  cursor: pointer;

  transition: transform .12s ease, box-shadow .12s ease;
}

.title-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(255, 213, 100, .35);
}

.title-btn:active {
  transform: scale(.98);
}

.current-build-row {
  display: flex;
  flex-direction: row;   /* 🔥 left → right */
  gap: 10px;             /* spacing between circles */
  justify-content: center;
  align-items: center;
  flex-wrap: nowrap;     /* 🔒 prevents wrapping to next line */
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
    gap: 24px;
  }
}
</style>
