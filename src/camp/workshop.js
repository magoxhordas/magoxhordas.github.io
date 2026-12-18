// ══════════════════════════════════════════════════════════
// SISTEMA DE OFICINA
// ══════════════════════════════════════════════════════════
const WORKSHOP_DEFS = {
  tools:[
    { id:'enxada_metal',  pixelIcon:'pickaxe', name:'Enxada de Metal',
      desc:(lv)=>['Ara até duas parcelas vizinhas.','Ara a parcela escolhida e até quatro vizinhas livres.','Ara todas as parcelas vazias de uma só vez!'][lv]||'—',
      maxLevel:3, cost:(lv)=>({madeira:8+lv*5, pedra:6+lv*4, ...(lv>0?{raiz_sangue:lv}: {})}) },
    { id:'regador_ferro', pixelIcon:'water', name:'Regador de Ferro',
      desc:(lv)=>['Rega todas as plantas. Colheita dupla em 15% das vezes.','Rega tudo e adianta uma onda de crescimento. Colheita dupla em 20% das vezes.'][lv]||'—',
      maxLevel:2, cost:(lv)=>({madeira:7+lv*5, pedra:8+lv*4, ...(lv>0?{cogumelo_lua:1}: {})}) },
    { id:'vara_pesca',    pixelIcon:'fishing', name:'Vara de Pesca',
      desc:(lv)=>['Zona de captura 22% maior. Peixe fica 8% mais lento.','Zona 44% maior. Peixe 16% mais lento.','Zona 66% maior. Peixe 24% mais lento. Espera 30% menor e 25% de chance de captura dupla.'][lv]||'—',
      maxLevel:3, cost:(lv)=>({madeira:9+lv*6, pedra:6+lv*4, ...(lv>0?{cogumelo_lua:lv}: {})}) },
  ],
  enchants:[
    { id:'talismã_fogo',   pixelIcon:'fire', name:'Talismã de Fogo',   desc:lv=>'Dano base do herói aumenta '+((lv+1)*15)+'% nas expedições.',
      maxLevel:3, cost:(lv)=>({pedra:6+lv*4, erva:4+lv*3, ...(lv>0?{raiz_sangue:lv}: {})}) },
    { id:'talismã_gelo',   pixelIcon:'ice', name:'Talismã de Gelo',   desc:lv=>'Cada acerto tem 20% de chance de congelar inimigos comuns por '+((lv+2)*0.25).toLocaleString('pt-BR')+' s. Respeita imunidades.',
      maxLevel:3, cost:(lv)=>({pedra:6+lv*4, trigo:6+lv*3, ...(lv>0?{cogumelo_lua:lv}: {})}) },
    { id:'talismã_sombra', pixelIcon:'shadow', name:'Talismã das Sombras',desc:lv=>'Reduz o dano recebido em '+((lv+1)*10)+'%. O limite combinado com Pele Grossa é 55%.',
      maxLevel:3, cost:(lv)=>({erva:6+lv*4, madeira:6+lv*3, ...(lv>0?{raiz_sangue:lv}: {})}) },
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
