// ══════════════════════════════════════════════════════════
// MAPA DE EXPEDIÇÃO
// ══════════════════════════════════════════════════════════
const BIOME_DEFS = [
  { id:'castelo',    pixelIcon:'castle', name:'Ruínas do Castelo',
    desc:'O campo de batalha familiar. Hordas equilibradas e bosses regulares.',
    difficulty:2, rewards:'Equipamentos e Ouro', modHp:1, modDmg:1, modReward:1 },
  { id:'floresta',   pixelIcon:'tree', name:'Floresta Sombria',
    desc:'Criaturas ágeis e rastejantes. Perigo em cada sombra. Sementes raras.',
    difficulty:3, rewards:'Sementes Raras e Ervas', modHp:1.2, modDmg:1.1, modReward:1.3 },
  { id:'vulcao',     pixelIcon:'volcano', name:'Cratera Vulcânica',
    desc:'Inimigos de fogo resistentes. O solo queima. Materiais preciosos.',
    difficulty:4, rewards:'Pedras e Minérios', modHp:1.4, modDmg:1.3, modReward:1.5 },
  { id:'pantano',    pixelIcon:'herb', name:'Pântano Maldito',
    desc:'Veneno e lentidão por toda parte. Alta chance de drops de cogumelo.',
    difficulty:3, rewards:'Cogumelos e Raízes', modHp:1.15, modDmg:1.2, modReward:1.35 },
  { id:'abismo',     pixelIcon:'abyss', name:'Abismo Eterno',
    desc:'O nível mais difícil. Bosses mais fortes. Recompensas legendárias.',
    difficulty:5, rewards:'Todos os itens raros', modHp:1.8, modDmg:1.6, modReward:2.0 },
  { id:'aldeia',     pixelIcon:'village', name:'Aldeia Sitiada',
    desc:'Defenda os aldeões! Ondas rápidas e numerosas. Mais moedas.',
    difficulty:2, rewards:'Moedas e Comida', modHp:0.9, modDmg:1.0, modReward:1.2 },
];

function openExpeditionMap(){
  renderExpeditionMap();
  document.getElementById('expedition-map-panel').classList.add('open');
}
function closeExpeditionMap(){
  document.getElementById('expedition-map-panel').classList.remove('open');
}
function renderExpeditionMap(){
  const cards = document.getElementById('biome-cards');
  cards.innerHTML='';
  for(const b of BIOME_DEFS){
    const card=document.createElement('div');
    card.className='biome-card'+(selectedBiome===b.id?' selected':'');
    const pips=Array.from({length:5},(_,i)=>`<div class="diff-pip${i<b.difficulty?' on':''}"></div>`).join('');
    card.innerHTML=`<div class="biome-icon">${gamePixelIconHtml(b.pixelIcon,42)}</div>
      <div class="biome-name">${b.name}</div>
      <div class="biome-desc">${b.desc}</div>
      <div class="biome-diff">${pips}</div>
      <div class="biome-rewards"><span class="pixel-inline">${gamePixelIconHtml('chest',16)} ${b.rewards}</span></div>`;
    card.onclick=()=>{ selectedBiome=b.id; renderExpeditionMap(); };
    cards.appendChild(card);
  }
}
function startExpeditionFromMap(){
  // Apply biome modifiers to the run
  const biome = BIOME_DEFS.find(b=>b.id===selectedBiome)||BIOME_DEFS[0];
  window._biomeModHp = biome.modHp;
  window._biomeModDmg = biome.modDmg;
  window._biomeModReward = biome.modReward;
  closeExpeditionMap();
  if(typeof CampV2!=='undefined')CampV2.S.voltarAoFechar=false;
  startNewRun();
}
