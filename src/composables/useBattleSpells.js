// Battle Spells System
// Each spell has cooldown, duration, and effect properties

export const BATTLE_SPELLS = {
  execute: {
    name: 'Execute',
    cooldown: 90,
    duration: 'Instant',
    primaryUse: 'Finisher: Deals True Damage based on lost HP. Cooldown reduces by 40% if it kills the target.',
    color: '#ff3c3c',
    effect: (stats) => {
      // Deals true damage based on lost HP
      const lostHP = stats.maxHP - stats.currentHP;
      const trueDamage = lostHP * 0.5; // 50% of lost HP as damage
      return {
        damage: trueDamage,
        type: 'true',
        description: `Deal ${Math.round(trueDamage)} true damage based on lost HP`,
      };
    },
  },

  inspire: {
    name: 'Inspire',
    cooldown: 75,
    duration: '5s',
    primaryUse: 'Burst DPS: Boosts Attack Speed significantly and ignores physical defense for 8 basic attacks.',
    color: '#f5c451',
    effect: (stats) => {
      const attackSpeedBoost = stats.attackSpeed * 1.5; // 50% boost
      return {
        attackSpeedIncrease: attackSpeedBoost,
        defenseIgnore: true,
        basicAttacksAffected: 8,
        duration: 5,
        description: `+50% Attack Speed, ignore defense for 8 attacks`,
      };
    },
  },

  sprint: {
    name: 'Sprint',
    cooldown: 100,
    duration: '6s',
    primaryUse: 'Mobility: Increases movement speed and grants immunity to slow effects. Great for kiting.',
    color: '#00ff88',
    effect: (stats) => {
      const movementSpeedBoost = stats.movementSpeed * 1.4; // 40% boost
      return {
        movementSpeedIncrease: movementSpeedBoost,
        slowImmunity: true,
        duration: 6,
        description: `+40% Movement Speed, immunity to slows`,
      };
    },
  },

  revitalize: {
    name: 'Revitalize',
    cooldown: 75,
    duration: '5s',
    primaryUse: 'Support: Creates a healing field that restores HP to all allies inside the circle.',
    color: '#00ff00',
    effect: (stats) => {
      const healAmount = stats.maxHP * 0.15; // 15% of max HP per second
      return {
        healing: healAmount,
        range: 'circle',
        targetsAllies: true,
        duration: 5,
        description: `Create healing circle, restore 15% max HP/s to allies`,
      };
    },
  },

  aegis: {
    name: 'Aegis',
    cooldown: 75,
    duration: '3s',
    primaryUse: 'Shielding: Provides an instant shield to the user and the most wounded nearby ally.',
    color: '#4488ff',
    effect: (stats) => {
      const shieldAmount = stats.maxHP * 0.25; // 25% of max HP
      return {
        shield: shieldAmount,
        targetsUser: true,
        targetsMostWoundedAlly: true,
        duration: 3,
        description: `Instant shield: 25% max HP to self and most wounded ally`,
      };
    },
  },

  petrify: {
    name: 'Petrify',
    cooldown: 75,
    duration: '0.8s',
    primaryUse: 'Crowd Control: Deals magic damage and turns surrounding enemies to stone (stun).',
    color: '#8844cc',
    effect: (stats) => {
      const magicDamage = stats.magicPower * 1.2;
      return {
        damage: magicDamage,
        type: 'magic',
        effect: 'stun',
        duration: 0.8,
        range: 'aoe',
        description: `Deal ${Math.round(magicDamage)} magic damage, stun nearby enemies`,
      };
    },
  },

  purify: {
    name: 'Purify',
    cooldown: 90,
    duration: '1.2s',
    primaryUse: 'Anti-CC: Instantly removes all debuffs/disable effects and grants CC immunity briefly.',
    color: '#ffff00',
    effect: (stats) => {
      return {
        removesDebuffs: true,
        removesCC: true,
        ccImmunity: true,
        duration: 1.2,
        description: `Remove all debuffs and CC effects, grant CC immunity`,
      };
    },
  },

  flameshot: {
    name: 'Flameshot',
    cooldown: 50,
    duration: 'Instant',
    primaryUse: 'Snipe/Push: Long-range magic damage (sniping) or knockback for enemies close to you.',
    color: '#ff6600',
    effect: (stats) => {
      const magicDamage = stats.magicPower * 1.5;
      return {
        damage: magicDamage,
        type: 'magic',
        range: 'long',
        knockback: true,
        description: `Deal ${Math.round(magicDamage)} magic damage, knockback enemies`,
      };
    },
  },

  flicker: {
    name: 'Flicker',
    cooldown: 120,
    duration: 'Instant',
    primaryUse: 'Utility: Teleport a short distance. Used for escaping or setting up "flicker-skills" combos.',
    color: '#00ffff',
    effect: (stats) => {
      const teleportDistance = 300; // pixels or units
      return {
        teleport: true,
        distance: teleportDistance,
        canCancelChannels: true,
        description: `Teleport ${teleportDistance} units, can cancel channels`,
      };
    },
  },

  arrival: {
    name: 'Arrival',
    cooldown: 75,
    duration: '3s (channel)',
    primaryUse: 'Macro: Teleport to a friendly turret or minion anywhere on the map.',
    color: '#aa00ff',
    effect: (stats) => {
      return {
        teleport: true,
        range: 'map-wide',
        targets: ['turret', 'minion'],
        channelTime: 3,
        description: `Channel for 3s then teleport to turret or minion anywhere`,
      };
    },
  },

  vengeance: {
    name: 'Vengeance',
    cooldown: 75,
    duration: '3s',
    primaryUse: 'Tanking: Reduces damage taken and reflects magic damage back to attackers.',
    color: '#ff0000',
    effect: (stats) => {
      const damageReduction = 0.4; // 40% reduction
      const reflectionRatio = 0.3; // reflect 30% of magic damage
      return {
        damageReduction,
        magicReflection: reflectionRatio,
        duration: 3,
        description: `Reduce damage by 40%, reflect 30% magic damage taken`,
      };
    },
  },
};

/**
 * Get a specific battle spell by name
 * @param {string} spellName - The name of the spell (lowercase, e.g., 'execute', 'inspire')
 * @returns {Object} The spell object with all properties and effect function
 */
export function getBattleSpell(spellName) {
  return BATTLE_SPELLS[spellName.toLowerCase()] || null;
}

/**
 * Get all battle spells
 * @returns {Object} All available battle spells
 */
export function getAllBattleSpells() {
  return BATTLE_SPELLS;
}

/**
 * Get battle spell list for UI display
 * @returns {Array} Array of spell names and basic info
 */
export function getBattleSpellList() {
  return Object.entries(BATTLE_SPELLS).map(([key, spell]) => ({
    id: key,
    name: spell.name,
    cooldown: spell.cooldown,
    duration: spell.duration,
    primaryUse: spell.primaryUse,
    color: spell.color,
  }));
}

/**
 * Calculate spell effect with given stats
 * @param {string} spellName - The name of the spell
 * @param {Object} stats - Character stats object
 * @returns {Object} The calculated effect
 */
export function calculateSpellEffect(spellName, stats) {
  const spell = getBattleSpell(spellName);
  if (!spell) return null;
  return spell.effect(stats);
}

/**
 * Create a composable for using battle spells
 */
export function useBattleSpells() {
  return {
    spells: BATTLE_SPELLS,
    getBattleSpell,
    getAllBattleSpells,
    getBattleSpellList,
    calculateSpellEffect,
  };
}
