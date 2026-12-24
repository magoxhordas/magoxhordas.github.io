// ══════════════════════════════════════════════════════════
// SISTEMA DE OFICINA
// ══════════════════════════════════════════════════════════
const WORKSHOP_DEFS = {
  tools:[
    { id:'enxada_metal',  pixelIcon:'pickaxe', name:'Enxada de Metal',
      desc:(lv)=>['Ara até duas parcelas vizinhas.','Ara a parcela escolhida e até quatro vizinhas livres.','Ara todas as parcelas vazias de uma só vez!'][lv]||'—',
      maxLevel:3, cost:emDegraus({madeira:9,pedra:7},{id:'raiz_sangue',de:1,n:2}) },
    { id:'regador_ferro', pixelIcon:'water', name:'Regador de Ferro',
      desc:(lv)=>['Rega todas as plantas. Colheita dupla em 15% das vezes.','Rega tudo e adianta uma onda de crescimento. Colheita dupla em 20% das vezes.'][lv]||'—',
      maxLevel:2, cost:emDegraus({madeira:9,pedra:10},{id:'cogumelo_lua',de:1,n:3}) },
    { id:'vara_pesca',    pixelIcon:'fishing', name:'Vara de Pesca',
      desc:(lv)=>['Zona de captura 22% maior. Peixe fica 8% mais lento.','Zona 44% maior. Peixe 16% mais lento.','Zona 66% maior. Peixe 24% mais lento. Espera 30% menor e 25% de chance de captura dupla.'][lv]+' +'+(lv+1)*2+' iscas por expedição.',
      maxLevel:3, cost:emDegraus({madeira:10,pedra:7},{id:'cogumelo_lua',de:1,n:2}) },
  ],
  enchants:[
    { id:'talismã_fogo',   pixelIcon:'fire', name:'Talismã de Fogo',   desc:lv=>'Dano base do herói aumenta '+porCento((lv+1)*META_BONUS.talisma_fogo)+' nas expedições.',
      maxLevel:3, cost:emDegraus({pedra:10,erva:7},{id:'raiz_sangue',de:1,n:3}) },
    { id:'talismã_gelo',   pixelIcon:'ice', name:'Talismã de Gelo',   desc:lv=>'Cada acerto tem '+porCento(META_BONUS.talisma_gelo)+' de chance de congelar inimigos comuns por '+((lv+2)*0.25).toLocaleString('pt-BR')+' s. Respeita imunidades.',
      maxLevel:3, cost:emDegraus({pedra:10,trigo:9},{id:'cogumelo_lua',de:1,n:3}) },
    { id:'talismã_sombra', pixelIcon:'shadow', name:'Talismã das Sombras',desc:lv=>'Reduz o dano recebido em '+porCento((lv+1)*META_BONUS.talisma_sombra)+'. O limite combinado com Pele Grossa e treino é '+porCento(REDUCAO_DA_VILA)+'.',
      maxLevel:3, cost:emDegraus({erva:9,madeira:9},{id:'raiz_sangue',de:1,n:3}) },
  ],
};

let wsCurrentTab = 'tools';
function openWorkshopPanel(){ wsSetTab('tools'); }
function closeWorkshopPanel(){ MXCampUI.close('forge'); }
function wsSetTab(tab){ wsCurrentTab=tab; renderWorkshopPanel(); }
function renderWorkshopPanel(){ MXCampUI.show('forge',wsCurrentTab); }
function buyWorkshop(id, tab){
  const def=(WORKSHOP_DEFS[tab]||[]).find(d=>d.id===id); if(!def) return;
  const curLv=workshopUpgrades[id]||0; if(curLv>=def.maxLevel) return;
  const cost=def.cost(curLv);
  if(!CampProgressionSystem.consume(cost)) return;
  workshopUpgrades[id]=curLv+1;
  savePersistentData(true);
  renderWorkshopPanel();
  return true;
}
