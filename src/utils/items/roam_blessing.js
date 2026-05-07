export function roamBlessing(context) {
  context.on('assist', () => {
    context.grantBonusExpAndGold();
  });
}