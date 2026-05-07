export function fightingSpirit(context) {
  context.on('hit', () => {
    context.addStack('fighting_spirit', 1, 3, 8); // name, amount, duration, max_stacks
    const stacks = context.getStack('fighting_spirit');
    
    context.setBuff('fighting_spirit_stats', { 
      physicalAttack: 6 * stacks, 
      physicalPenetration: stacks 
    });
  });
}