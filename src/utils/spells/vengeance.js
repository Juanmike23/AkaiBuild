// Vengeance logic
export function handleVengeance({ battleState }) {
  battleState.value.combat.vengeanceActive = true;
  setTimeout(() => {
    battleState.value.combat.vengeanceActive = false;
  }, 3000);
}
