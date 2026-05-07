export function bruteForce(context) {
  context.on('attack_or_skill', () => {
    context.addBuffStack('brute_force', { physicalDefense: 4, magicDefense: 4, movementSpeedPercent: 2 }, 4, 6);
  });
}