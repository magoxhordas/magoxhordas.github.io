// Simulate a fresh profile, a stocked profile and a reload in an isolated Chrome context.
process.env.MXH_EVIDENCE ||= '0.1.3';
const {open,out}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const {page,browser,ev,shot,start,errors}=await open(false,{hasTouch:true});
 page.setDefaultTimeout(4500);
 const checks=[];
 const check=(value,label)=>{assert.ok(value,label);checks.push(label)};
 const click=selector=>page.locator(selector).click({timeout:2500});
 const select=id=>click('[data-entry="'+id+'"]');
 const escape=()=>page.keyboard.press('Escape');
 const spend=()=>click('.rv-spend');
 const layout=()=>ev(`[...document.querySelectorAll('.open .rv-book,.open .rv-pages,.open .rv-detail,.open .rv-list,.open .rv-book nav,.open .rv-spend')].every(el=>{
   const rect=el.getBoundingClientRect();
   return rect.width>0&&rect.height>22&&rect.top>=0&&rect.bottom<=innerHeight+1&&rect.left>=0&&rect.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+2;
 })`);
 try{
   await ev("localStorage.setItem('mago_hordas_v4','original');CampV2.abrir();true");
   await page.keyboard.press('i');
   check(await ev("inventoryOpen&&!CampV2.S.ativo&&document.querySelectorAll('[data-entry]').length===33"),'Abertura única por I, jogo e atalhos de movimento suspensos');
   await page.fill('.rv-filter input[type=search]','coracao');
   check(await ev("document.querySelector('[data-entry]').dataset.entry==='coracao_congelado'"),'Busca sem acentos');
   await click('.rv-filter label');
   check(await ev("!document.querySelector('[data-entry]')"),'Filtro de estoque vazio');
   await escape();
   check(await ev("!inventoryOpen&&CampV2.S.ativo&&state==='hub'"),'Esc retorna ao mapa');
   await click('[data-glyph=hammer]');
   check(await ev("document.querySelector('.rv-spend').disabled&&!buyWorkshop('enxada_metal','tools')&&!workshopUpgrades.enxada_metal"),'Custo insuficiente bloqueia a forja');
   await click('#ws-tab-enchants');await escape();
   await ev(`Object.assign(globalInventory,{semente_cogumelo_lua:1,semente_trigo:1,tomate:11,pedra:30,madeira:40,trigo:13,raiz_sangue:4,cogumelo_lua:4,erva:12});
     CampProgressionSystem.recordFishCatch('truta',2);CampProgressionSystem.recordFishCatch('truta');CampProgressionSystem.recordFishCatch('carpa');
     savePersistentData(true);true`);
   await click('[data-glyph=hammer]');
   check(await ev("document.querySelector('#ws-tab-tools').ariaPressed==='true'"),'Aba da oficina sincronizada ao reabrir');
   await spend();
   check(await ev("workshopUpgrades.enxada_metal===1&&globalInventory.pedra===24&&globalInventory.madeira===32"),'Uma compra desconta um único custo');
   await shot('oficina');
   await page.reload();
   check(await ev("workshopUpgrades.enxada_metal===1&&globalInventory.pedra===24&&globalInventory.madeira===32"),'Compra e custo persistem após recarga imediata');
   await ev('CampV2.abrir();true');await click('[data-glyph=chest]');
   await select('truta');check(await ev("document.querySelector('article').textContent.includes('Truta com Ervas')"),'Peixe e receita vinculados ao estoque');
   await click('#bag-tab-seed');await select('semente_cogumelo_lua');await shot('mochila');await spend();
   check(await ev("CampV2.S.semente==='semente_cogumelo_lua'&&selectedSeed===CampV2.S.semente"),'Seleção de semente na mochila');
   check(await ev(`activeTool='plow';farmAction(0);activeTool='plant';farmAction(0);activeTool='water';farmAction(0);
     farmCells[0].state==='watered'&&farmCells[1].state==='plowed'&&globalInventory.semente_cogumelo_lua===0`),'Enxada e sequência plantar e regar');
   await click('[data-glyph=hammer]');await click('#ws-tab-enchants');await select('talismã_gelo');await spend();
   await escape();await click('[data-glyph=wizard]');await select('vida_base');await spend();
   check(await ev("metaUpgrades.vida_base===1&&globalInventory.tomate===7&&globalInventory.madeira===29&&globalInventory.pedra===16"),'Custo e benefício de Merlin');
   await shot('merlin');
   await click('#meta-tab-gastronomia');await select('gastro_mares');await spend();
   check(await ev("CampProgressionSystem.quantity('truta')===1&&globalInventory.madeira===24&&metaUpgrades.gastro_mares===1"),'Compra mista com peixe e madeira');
   await escape();await page.reload();
   check(await ev("farmCells[0].state==='watered'&&metaUpgrades.gastro_mares===1&&CampProgressionSystem.quantity('truta')===1"),'Horta e gastronomia persistentes');
   await ev(`CampV2.abrir();wave=5;for(let i=0;i<6;i++)CampProgressionSystem.awardCampaignArtifact('coroa_quebrada',{x:0,y:0});
     wave=10;CampProgressionSystem.awardCampaignArtifact('olho_aracne',{x:0,y:0});true`);
   await click('[data-glyph=wizard]');
   check(await ev("metaCurrentTree==='ecos'&&!CampProgressionSystem.hasNewDiscoveries()"),'Artefato novo abre Ecos');
   for(const id of ['rei_carrasco','rei_devorador','rei_ossos']){
     await select(id);await spend();await spend();
   }
   await select('aracne_instinto');await spend();
   check(await ev("CampProgressionSystem.quantity('coroa_quebrada')===0&&CampProgressionSystem.exportState().equippedEchoes.length===3&&document.querySelector('.rv-spend').disabled"),'Despertar, equipar e respeitar o limite de três Ecos');
   await select('rei_ossos');await spend();await select('aracne_instinto');await spend();await shot('ecos');
   await page.reload();check(await ev("CampProgressionSystem.exportState().equippedEchoes.at(-1)==='aracne_instinto'"),'Troca de Ecos sobrevive à recarga');
   await ev('CampV2.abrir();true');
   for(const [width,height] of [[390,844],[844,390],[1280,720]]){
     await page.setViewportSize({width,height});await page.waitForTimeout(160);
     for(const key of ['chest','hammer','wizard']){
       await page.locator('[data-glyph='+key+']').tap({timeout:3200});
       if(key==='wizard')await click('#meta-tab-alma');
       check(await layout(),'Painel '+key+' em '+width+' × '+height);
       if(width===390&&key==='chest')await shot('mochila-mobile');
       if(width===844&&key==='wizard')await shot('merlin-mobile');
       await page.locator('.rv-exit').tap();
     }
   }
   await ev('CampV2.abrir();capturedPets.ignis=true;capturedPets.zefiro=true;globalInventory.trigo=5;globalInventory.semente_trigo=6;openPetSanctuary();true');
   await click('#pet-tab-train');await page.locator('.pet-train-btn').first().click();
   check(await ev("petLevels.ignis===1&&globalInventory.trigo===2&&globalInventory.semente_trigo===6"),'Treino gasta trigo e preserva sementes');
   await click('#pet-tab-mission');
   check(await ev(`(()=>{const old=globalInventory.madeira;petMissionAction('ignis');_selectPet('ignis');
    if(activePetId==='ignis')return false;
    for(const id of ['ignis','zefiro']){
     if(!petMissions[id])petMissionAction(id);
     petMissions[id].startTime-=EXPEDITION_DURATION+1;petMissionAction(id);
    }
    return globalInventory.madeira===old+3&&_allInv().maca_fogo===2;
   })()`),'Missões controladas entregam uma vez e bloqueiam o pet ausente');
   await escape();await ev("openCookingPanel();true");await click('#cook-ready');
   check(await ev("!![...document.querySelectorAll('#cook-grid .cook-name')].find(el=>el.innerText==='Geleia Solar')&&!document.querySelector('#cook-grid .cant-afford')"),'Receita de missão disponível no filtro');
   await page.locator('#cook-grid').getByText('Geleia Solar',{exact:true}).first().click();await escape();
   check(await ev('globalInventory.maca_fogo===2&&globalInventory.fruta_estelar===2&&!activeCookingBuffs.length'),'Cancelar cozinha conserva o estoque');
   await page.locator('#cook-grid').getByText('Geleia Solar',{exact:true}).first().click();await page.keyboard.press('Space');
   check(await ev("globalInventory.maca_fogo===1&&activeCookingBuffs.some(v=>v.id==='geleia_solar')"),'Cozinha consome uma unidade e salva a refeição');
   await escape();await escape();
   await ev("openFishing();true");await page.waitForSelector('#fishing-overlay.open');
   await page.locator('.fish-loc-btn').first().click();await escape();await page.waitForTimeout(1650);
   check(await ev("!fishingState&&!document.getElementById('fishing-overlay')"),'Fechar durante o lançamento cancela a pesca');
   await ev("openFishing();_triggerBite('rio');true");await page.keyboard.press('Space');
   check(await ev("fishingState.phase==='minigame'"),'Fisgada abre o minijogo');
   await ev("closeFishing();true");await page.waitForTimeout(550);
   await ev("openFishing();_onFishCaught(FISH_DEFS.find(f=>f.id==='celestial'));closeFishing();true");await page.waitForTimeout(2900);
   check(await ev("!fishingState&&campCoins===250"),'Captura controlada credita moedas e não reabre a pesca');
   await page.reload();await ev('CampV2.abrir();openFarm();true');
   check(await ev("totalCoins===250&&campCoins===250&&activeCookingBuffs.length===1"),'Moedas e refeição mantidas após recarregar');
   await click('#farm-expand');await escape();
   check(await ev("farmCells.length===20&&campCoins===100&&totalCoins===100"),'Expansão da horta pelo painel desconta 150 moedas');
   await page.reload();check(await ev('farmCells.length===20&&campCoins===100'),'Expansão e saldo gravados');
   await page.reload();await start('warrior');
   await page.waitForTimeout(400);
   check(await ev(`(()=>{const rng=Math.random;try{
     Math.random=()=>.1;
     const e=new Enemy(55,65,3,'runner_goblin'),immune=new Enemy(50,45,3,'demon_knight');
     applyClassHitEffect({owner:player,dmg:6},e);applyClassHitEffect({owner:player,dmg:6},immune);
     return player.frostCharmLevel===1&&e.frozen&&e.frozenTimer===500&&!immune.frozen;
   }finally{Math.random=rng}})()`),'Talismã aplicado na expedição, com imunidade respeitada');
   await page.keyboard.press('i');const before=await ev('MXWorld.elapsed');await page.waitForTimeout(200);
   check(await ev("inventoryOpen&&state==='paused'&&MXWorld.elapsed==="+before),'Mochila pausa o combate');
   await escape();check(await ev("state==='playing'&&!inventoryOpen"),'Esc retoma o combate');
   check(await ev("localStorage.getItem('mago_hordas_v4')==='original'"),'Save original isolado');
   assert.deepEqual(errors,[]);console.log('OK · '+checks.length+' verificações do acampamento');
 }finally{fs.writeFileSync(out+'/camp.json',JSON.stringify({checks,errors},null,2));await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
