// Inicialização: cenário, dados salvos, menu principal e pausa automática.
buildBG('castle');
if(bgCanvas) ctx.drawImage(bgCanvas,0,0);
drawAnimTorches(Date.now());
loadPersistentData();
if(CampProgressionSystem.devolveQuartoEco())avisoDoMerlin='O Quarto Eco acabou: agora cabe um Eco por chefe. Materiais devolvidos.';
activeCookingBuffs=CampProgressionSystem.preparedMeals()
  .filter(meal=>COOKING_RECIPES.some(recipe=>recipe.id===meal.id))
  .slice(0,CampProgressionSystem.mealLimit());
buildMainMenu();
showScreen('main-menu');
selectMode(1); selectDiff('medium');

// ══════════════════════════════════════════════════════════════════
GameRuntime.onSuspend(()=>{
  campaignClock.reset();
  lastTs=null;
  if(state==='playing'){
    pauseGame();
  }
});
