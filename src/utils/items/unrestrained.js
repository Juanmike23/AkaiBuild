export function unrestrained(context) {
  context.on('basic_attack_damage', (damageAmount) => {
    context.restoreHp(damageAmount * 0.08);
  });
}