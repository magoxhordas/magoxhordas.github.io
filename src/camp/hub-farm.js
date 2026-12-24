// ═══════════════════════════════════════════════
// FAZENDINHA DO HUB — canteiros, ferramentas e ações em massa
// ══════════════════════════════════════════════
// 5×3 = 15 células
let farmPlots = 15;
try{ farmPlots = Math.min(25, Math.max(15, SaveSystem.readNumber('mvh_farm_plots',15))); }catch(e){}
let farmCells = Array.from({length:farmPlots}, ()=>({
  tilled:false,    // o solo original permanece visivel ate a acao [E] Arar
  state:'empty',   // empty | plowed | planted | watered | ready
  seed:null,       // 'semente_trigo' etc
  wavesNeeded:0,
  wavesWatered:0,
  wavesToGrow:0,
}));

let activeTool = 'plow';
let selectedSeed = null;

function growFarm(wavesCompleted){
  // Chamado ao completar ondas na arena
  for(const cell of farmCells){
    if(cell.state==='watered' && cell.wavesToGrow>0){
      cell.wavesWatered++;
      if(cell.wavesWatered >= cell.wavesToGrow){
        cell.state = 'ready';
      }
    }
  }
  savePersistentData();
}

function selectTool(tool){
  activeTool = tool;
  document.querySelectorAll('.farm-tool-btn').forEach(b=>b.classList.remove('active'));
  const btn = document.getElementById('tool-'+tool);
  if(btn) btn.classList.add('active');
}

function openFarm(){
  const panel = document.getElementById('farm-panel');
  panel.classList.add('open');
  selectTool('plow');
  renderFarm();
}

function closeFarm(){
  document.getElementById('farm-panel').classList.remove('open');
  savePersistentData(true);
}

function renderFarm(){
  const expand=document.getElementById('farm-expand');
  expand.disabled=farmCells.length>=25||campCoins<custoDaExpansao();
  expand.textContent=farmCells.length>=25?'25 parcelas · máximo atingido':'+5 parcelas no painel · '+custoDaExpansao()+' moedas · saldo '+campCoins;
  // Seed selector
  const seedRow = document.getElementById('seed-select-row');
  seedRow.innerHTML = '<span style="font-size:11px;color:#4a6a20;letter-spacing:1px;">SEMENTES:</span>';
  const seeds = [
    {key:'semente_trigo',pixelIcon:'wheat',name:'Trigo',waves:LOOT_DEFS.trigo.growTime,rarity:'comum'},
    {key:'semente_tomate',pixelIcon:'tomato',name:'Tomate',waves:LOOT_DEFS.tomate.growTime,rarity:'comum'},
    {key:'semente_erva',pixelIcon:'herb',name:'Erva',waves:LOOT_DEFS.erva.growTime,rarity:'comum'},
    {key:'semente_cogumelo_lua',pixelIcon:'mushroom',name:'Cogumelo',waves:LOOT_DEFS.cogumelo_lua.growTime,rarity:'rara'},
    {key:'semente_raiz_sangue',pixelIcon:'root',name:'Raiz',waves:LOOT_DEFS.raiz_sangue.growTime,rarity:'mistica'},
  ];
  for(const s of seeds){
    const qty = globalInventory[s.key]||0;
    const btn = document.createElement('button');
    btn.className = 'seed-btn'+(selectedSeed===s.key?' selected':'')+(qty===0?' no-seeds':'');
    btn.innerHTML = `<span class="pixel-btn-content">${gamePixelIconHtml(s.pixelIcon,18)} ${s.name} ×${qty} <span class="pixel-inline" style="font-size:9px;color:#3a5a18;">(${Math.max(1,s.waves-metaUpgrades.farm_velocidade)}${gamePixelIconHtml('wave',12)})</span></span>`;
    btn.disabled=!qty;
    if(qty>0) btn.onclick = ()=>{ selectedSeed=s.key;CampV2.S.semente=s.key;selectTool('plant');renderFarm(); };
    seedRow.appendChild(btn);
  }

  // Farm grid
  const grid = document.getElementById('farm-grid');
  grid.innerHTML = '';
  for(let i=0;i<farmCells.length;i++){
    const cell = farmCells[i];
    const div = document.createElement('div');
    div.className = 'farm-cell';

    if(cell.state==='empty'){
      div.classList.add('empty');
      div.innerHTML = `<div class="farm-cell-icon">${gamePixelIconHtml('plot',34)}</div><div class="farm-cell-label">Vazio</div>`;
      div.onclick = ()=>farmAction(i);
    } else if(cell.state==='plowed'){
      div.classList.add('plowed');
      div.innerHTML = `<div class="farm-cell-icon">${gamePixelIconHtml('soil',34)}</div><div class="farm-cell-label">Arado</div>`;
      div.onclick = ()=>farmAction(i);
    } else if(cell.state==='planted'){
      div.classList.add('planted');
      const cropKind=gameItemPixelKind(cell.seed);
      div.innerHTML = `<div class="farm-cell-icon">${gamePixelIconHtml(cropKind,26)}${gamePixelIconHtml('sprout',22)}</div><div class="farm-cell-label">Plantado</div><div class="farm-cell-prog pixel-inline" style="color:#aa8844">${gamePixelIconHtml('water',13)} Regue!</div>`;
      div.onclick = ()=>farmAction(i);
    } else if(cell.state==='watered'){
      div.classList.add('planted');
      const cropKind=gameItemPixelKind(cell.seed);
      const frac = cell.wavesToGrow>0 ? Math.min(1,(cell.wavesWatered||0)/cell.wavesToGrow) : 0;
      const stageKind = frac<0.34?'sprout':frac<0.75?'herb':'wheat';
      div.innerHTML = `<div class="farm-cell-icon">${gamePixelIconHtml(cropKind,26)}${gamePixelIconHtml(stageKind,22)}</div><div class="farm-cell-label">Crescendo</div>`+
        `<div class="farm-grow-bar"><div class="farm-grow-fill" style="width:${Math.round(frac*100)}%"></div></div>`+
        `<div class="farm-cell-prog pixel-inline">${cell.wavesWatered||0}/${cell.wavesToGrow}${gamePixelIconHtml('wave',12)}</div>`;
      div.onclick = ()=>farmAction(i);
    } else if(cell.state==='ready'){
      div.classList.add('ready');
      const cropKind=gameItemPixelKind(cell.seed);
      div.innerHTML = `<div class="farm-cell-icon">${gamePixelIconHtml(cropKind,30)}${gamePixelIconHtml('spark',20)}</div><div class="farm-cell-label">Pronto!</div><div class="farm-cell-prog" style="color:#66cc33">Colher!</div>`;
      div.onclick = ()=>farmAction(i);
    }
    grid.appendChild(div);
  }
}

// Quem encosta em quem no painel, que tem 5 colunas: direita, esquerda, embaixo, em cima.
// O canteiro do vale tem outro desenho e manda as vizinhas dele (src/camp/farming-system.js).
function vizinhasNoPainel(i){
  const c=i%5;
  return [c<4?i+1:-1, c>0?i-1:-1, i+5, i-5].filter(n=>n>=0&&n<farmCells.length);
}
function farmAction(idx, vizinhas=vizinhasNoPainel(idx)){
  const cell = farmCells[idx];
  const enxadaLv = workshopUpgrades.enxada_metal||0;
  const regadorLv = workshopUpgrades.regador_ferro||0;

  if(activeTool==='plow'){
    if(cell.state==='empty' || (enxadaLv>=2 && cell.state==='plowed')){
      if(enxadaLv>=3){
        // Nível 3: ara TODAS as parcelas vazias
        let count=0;
        farmCells.forEach(c=>{ if(c.state==='empty'){ c.state='plowed'; c.tilled=true; count++; } });
        showInvNotif(`⛏ Enxada Max: ${count} parcelas aradas!`);
      } else if(enxadaLv>=2){
        // Nível 2: ara a parcela e as que encostam nela
        let count=0;
        [idx, ...vizinhas].forEach(i=>{ if(farmCells[i]?.state==='empty'){ farmCells[i].state='plowed'; farmCells[i].tilled=true; count++; } });
        showInvNotif(count===1?'⛏ 1 parcela arada!':`⛏ ${count} parcelas aradas!`);
      } else if(enxadaLv>=1){
        // Nível 1: ara a parcela e a primeira vizinha livre
        const junto=vizinhas.find(i=>farmCells[i]?.state==='empty');
        [idx, junto].forEach(i=>{ if(farmCells[i]){ farmCells[i].state='plowed'; farmCells[i].tilled=true; } });
        showInvNotif(junto===undefined?'⛏ 1 parcela arada!':'⛏ 2 parcelas aradas!');
      } else {
        cell.state='plowed'; cell.tilled=true;
        showInvNotif('Terra arada!');
      }
      savePersistentData();
    }
  } else if(activeTool==='plant'){
    if(cell.state==='plowed' && selectedSeed && (globalInventory[selectedSeed]||0)>0){
      const seedDef = LOOT_DEFS[selectedSeed.replace('semente_','')];
      if(!seedDef){ showInvNotif('Semente inválida!'); return; }
      const farmBonus = metaUpgrades.farm_velocidade||0;
      cell.state = 'planted';
      cell.seed = selectedSeed;
      cell.wavesToGrow = Math.max(1, seedDef.growTime - farmBonus);
      cell.wavesWatered = 0;
      globalInventory[selectedSeed]--;
      showInvNotif(`Plantado: ${LOOT_ITEM_NAME(selectedSeed)}!`);
      savePersistentData();
    } else if(cell.state==='plowed' && !selectedSeed){
      showInvNotif('Selecione uma semente!');
    }
  } else if(activeTool==='water'){
    if(cell.state==='planted'){
      if(regadorLv>=2){
        // Nível 2: rega tudo E reduz 1 onda de crescimento (adubo)
        let count=0;
        farmCells.forEach(c=>{
          if(c.state==='planted'){
            c.state='watered';
            c.wavesWatered=Math.min(c.wavesToGrow-1, 1); // bônus de 1 onda
            count++;
          }
        });
        showInvNotif(`🚿 Regador Premium: ${count} parcelas regadas e adubadas!`);
      } else if(regadorLv>=1){
        // Nível 1: rega todas as plantadas
        farmCells.forEach(c=>{ if(c.state==='planted') c.state='watered'; });
        showInvNotif('🚿 Regador de Ferro: todas as parcelas regadas!');
      } else {
        cell.state = 'watered';
        showInvNotif('Regado! Aguarde as ondas.');
      }
      savePersistentData();
    }
  } else if(activeTool==='harvest'){
    if(cell.state==='ready'){
      const cropKey = cell.seed.replace('semente_','');
      const cropDef = LOOT_DEFS[cropKey];
      let qty = cropDef ? cropDef.yield : 2;
      // Colheita dupla: 10% base +5% por nível do Regador de Ferro
      const dblChance = 0.10 + 0.05*(workshopUpgrades.regador_ferro||0);
      const dupla = Math.random() < dblChance;
      if(dupla) qty *= 2;
      window.CampBonds?.event('colheita');
      globalInventory[cropKey] = (globalInventory[cropKey]||0) + qty;
      cell.state = 'empty'; cell.tilled = false; cell.seed = null; cell.wavesWatered = 0; cell.wavesToGrow = 0;
      if(typeof AchievementSystem!=='undefined')AchievementSystem.notify('cropHarvested',{quantity:1,cropId:cropKey});
      showInvNotif(dupla ? `🍀 COLHEITA DUPLA! +${qty} ${LOOT_ITEM_NAME(cropKey)}!` : `+${qty} ${LOOT_ITEM_NAME(cropKey)} colhidos!`);
      savePersistentData();
    }
  }
  renderFarm();
}

// ── Ações em massa da fazenda ──
function waterAllFarm(){
  const prev=activeTool; activeTool='water';
  const n=farmCells.filter(c=>c.state==='planted').length;
  farmCells.forEach((c,i)=>{if(c.state==='planted')farmAction(i)});
  activeTool=prev; if(typeof selectTool==='function') selectTool(prev);
  showInvNotif(n>0?`💧 ${n} parcelas regadas!`:'Nada para regar.');
  renderFarm();
}
function harvestAllFarm(){
  const prev=activeTool; activeTool='harvest';
  let n=0; farmCells.forEach((c,i)=>{ if(c.state==='ready'){ farmAction(i); n++; } });
  activeTool=prev; if(typeof selectTool==='function') selectTool(prev);
  showInvNotif(n>0?`✨ ${n} colheitas feitas!`:'Nada pronto para colher.');
  renderFarm();
}

// ── Expansão da fazenda: +5 parcelas por vez (máx 25); a segunda custa mais ──
function custoDaExpansao(){ return farmCells.length<20?300:800; }
function expandFarm(){
  if(farmCells.length >= 25){ showInvNotif('🌾 Fazenda no tamanho máximo!'); return; }
  const custo = custoDaExpansao();
  if(campCoins < custo){ showInvNotif(`🪙 Precisa de ${custo} moedas para expandir!`); return; }
  campCoins-=custo;totalCoins=campCoins;
  for(let i=0;i<5;i++) farmCells.push({tilled:false, state:'empty', seed:null, wavesWatered:0, wavesToGrow:0});
  SaveSystem.writeText('mvh_farm_plots',String(farmCells.length));
  savePersistentData(true);
  showInvNotif(`🌾 Fazenda expandida! ${farmCells.length} parcelas (−${custo}🪙)`);
  renderFarm();
}
