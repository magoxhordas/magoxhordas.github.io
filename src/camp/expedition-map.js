// ══════════════════════════════════════════════════════════
// MAPA DE EXPEDIÇÃO
// ══════════════════════════════════════════════════════════
/* vida e dano valem para inimigos, minichefes e chefes; ouro, para as moedas;
   achados, para a chance de cair material; raros, para as duas sementes raras;
   ritmo, para a pressa da horda; saque é o que o lugar costuma largar. */
const BIOME_DEFS = [
  { id:'castelo',  pixelIcon:'castle', name:'Ruínas do Castelo', difficulty:1,
    desc:'A campanha como ela é, sem surpresa no caminho.', rewards:'Um pouco de tudo' },
  { id:'aldeia',   pixelIcon:'village', name:'Aldeia Sitiada', difficulty:2, dano:1.05, ritmo:1.2, ouro:1.1,
    desc:'A horda chega mais depressa e não deixa ninguém respirar.', rewards:'Trigo e madeira',
    saque:{semente_trigo:6,semente_tomate:2,semente_erva:1,madeira:6,pedra:3} },
  { id:'floresta', pixelIcon:'tree', name:'Floresta Sombria', difficulty:2, vida:1.15, dano:1.1, achados:1.35, raros:1.5,
    desc:'Bichos mais duros de cair. A mata paga em semente.', rewards:'Sementes e ervas',
    saque:{semente_trigo:4,semente_tomate:4,semente_erva:6,madeira:3,pedra:1} },
  { id:'pantano',  pixelIcon:'herb', name:'Pântano Maldito', difficulty:3, vida:1.2, dano:1.15, achados:1.3, raros:2.5,
    desc:'Aqui tudo morde mais forte. Até o cogumelo.', rewards:'Cogumelo lunar e raiz de sangue' },
  { id:'vulcao',   pixelIcon:'volcano', name:'Cratera Vulcânica', difficulty:4, vida:1.35, dano:1.25, achados:1.6,
    desc:'Monstros curtidos no fogo: aguentam mais e batem mais.', rewards:'Pedra e madeira',
    saque:{semente_trigo:1,semente_tomate:1,semente_erva:1,madeira:6,pedra:9} },
  { id:'abismo',   pixelIcon:'abyss', name:'Abismo Eterno', difficulty:5, vida:1.6, dano:1.45, ouro:1.35, achados:2, raros:2.5,
    desc:'O pior lugar do mundo, e ele faz questão de lembrar.', rewards:'De tudo, e em dobro' },
];

/* O destino da partida em curso. Quem começa pelo menu, e não pelo portal, joga
   a campanha comum; o Modo Chefão nunca usa destino. "Jogar de novo" mantém. */
const MXDestino=(()=>{
  let id='castelo';
  const atual=()=>typeof bossRushMode!=='undefined'&&bossRushMode?BIOME_DEFS[0]:BIOME_DEFS.find(b=>b.id===id)||BIOME_DEFS[0];
  const o={escolhe(novo){id=BIOME_DEFS.some(b=>b.id===novo)?novo:'castelo'},get atual(){return atual()},get saque(){return atual().saque||null}};
  // A maldição do Merlin pesa por cima do lugar; o prêmio dela soma, para não multiplicar com o do Abismo.
  const praga=()=>globalThis.MXMaldicao;
  for(const k of ['vida','dano','ouro','ritmo'])Object.defineProperty(o,k,{get:()=>(atual()[k]||1)*(praga()?.[k]||1)});
  Object.defineProperty(o,'achados',{get:()=>(atual().achados||1)+(praga()?.achados||0)});
  Object.defineProperty(o,'raros',{get:()=>atual().raros||1});
  return Object.freeze(o);
})();
globalThis.MXDestino=MXDestino;
/* Os números do cartão saem da mesma tabela que a partida usa. */
function efeitosDoDestino(b){
  const p=v=>'+'+Math.round((v-1)*100)+'%',risco=[],ganho=[];
  if(b.vida)risco.push(`${p(b.vida)} vida`);
  if(b.dano)risco.push(`${p(b.dano)} dano`);
  if(b.ritmo)risco.push(`${p(b.ritmo)} pressa`);
  if(b.ouro)ganho.push(`${p(b.ouro)} moedas`);
  if(b.achados)ganho.push(`${p(b.achados)} achados`);
  return {risco:'Inimigos: '+(risco.join(' · ')||'normais'),ganho:ganho.join(' · ')||'Recompensa normal'};
}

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
    const card=document.createElement('button'),{risco,ganho}=efeitosDoDestino(b);
    card.type='button';card.className='biome-card'+(selectedBiome===b.id?' selected':'');card.setAttribute('aria-pressed',selectedBiome===b.id);
    const pips=Array.from({length:5},(_,i)=>`<div class="diff-pip${i<b.difficulty?' on':''}"></div>`).join('');
    card.innerHTML=`<div class="biome-icon">${gamePixelIconHtml(b.pixelIcon,42)}</div>
      <div class="biome-topo"><div class="biome-name">${b.name}</div><div class="biome-diff" aria-label="Dificuldade ${b.difficulty} de 5">${pips}</div></div>
      <div class="biome-desc">${b.desc}</div>
      <div class="biome-risco">${risco}</div>
      <div class="biome-rewards"><b>${ganho}</b><span>${b.rewards}</span></div>`;
    card.onclick=()=>{ selectedBiome=b.id; renderExpeditionMap(); };
    cards.appendChild(card);
  }
}
function startExpeditionFromMap(){
  closeExpeditionMap();
  if(typeof CampV2!=='undefined')CampV2.S.voltarAoFechar=false;
  startNewRun();
  MXDestino.escolhe(selectedBiome); // depois: abrir a campanha volta ao destino comum
}
