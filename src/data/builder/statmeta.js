import {
  PhSword,
  PhShield,
  PhShieldChevron,
  PhShieldCheckered,
  PhHeartbeat,
  PhLightning,
  PhBoot,
  PhTarget,
  PhMagicWand,
  PhClockCounterClockwise,
  PhDrop,
  PhBeerBottle,
} from "@phosphor-icons/vue";

export const STAT_META = {
  physical_attack: {
    label: "Physical Attack",
    icon: PhSword,
    weight: "fill",
    color: "#ff7b5a",
  },
  magic_power: {
    label: "Magic Power",
    icon: PhMagicWand,
    weight: "fill",
    color: "#7ab3ff",
  },
  hp: { label: "HP", icon: PhHeartbeat, weight: "fill", color: "#7bff9a" },
  mana: { label: "Mana", icon: PhBeerBottle, weight: "fill", color: "#7ad1ff" },

  physical_defense: {
    label: "Physical Defense",
    icon: PhShieldCheckered,
    weight: "fill",
    color: "#ffd36b",
  },
  magic_defense: {
    label: "Magic Defense",
    icon: PhShieldChevron,
    weight: "fill",
    color: "#cfa8ff",
  },

  attack_speed: {
    label: "Attack Speed",
    icon: PhLightning,
    weight: "fill",
    color: "#ffa86b",
  },
  cooldown_reduction: {
    label: "Cooldown Reduction",
    icon: PhClockCounterClockwise,
    weight: "fill",
    color: "#9ab3ff",
  },

  movement_speed: {
    label: "Movement Speed",
    icon: PhBoot,
    weight: "fill",
    color: "#9affff",
  },
  lifesteal: {
    label: "Lifesteal",
    icon: PhDrop,
    weight: "fill",
    color: "#ff8ed6",
  },
  magic_lifesteal: {
    label: "Magic Lifesteal",
    icon: PhHeartbeat,
    weight: "fill",
    color: "#ff8ed6",
  },

  crit_chance: {
    label: "Crit Chance",
    icon: PhTarget,
    weight: "fill",
    color: "#ffe36b",
  },
  physical_penetration: {
    label: "Physical Pen",
    icon: PhTarget,
    weight: "fill",
    color: "#ffaa5e",
  },
  magic_penetration: {
    label: "Magic Pen",
    icon: PhTarget,
    weight: "fill",
    color: "#cfa8ff",
  },

  spell_vamp: {
    label: "Spell Vamp",
    icon: PhHeartbeat,
    weight: "fill",
    color: "#ff8ed6",
  },
};
