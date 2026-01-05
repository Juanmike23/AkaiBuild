export const heroes = {
  akai: {
    id: "akai",
    name: "Akai",
    role: "Tank",

    sprites: {
      idle: new URL(
        "../assets/sprites/heroes/akai/idle.png",
        import.meta.url
      ).href,

      attack: new URL(
        "../assets/sprites/heroes/akai/attack.png",
        import.meta.url
      ).href,

      skill: new URL(
        "../assets/sprites/heroes/akai/skill.png",
        import.meta.url
      ).href,
    },

    animation: {
      idleFrames: 6,
      attackFrames: 4,
      skillFrames: 8,
      frameRate: 12
    }
  }
};
