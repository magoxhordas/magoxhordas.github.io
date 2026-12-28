const {BOSS_RUSH_LIST,PET_BOSS_RUSH_LIST,BOSS_RUSH_ARENA_NAMES}=window.MagoCampaignBossData;
// BOSS RUSH MODE
// ═══════════════════════════════════════════════════════


// Pet bosses — aparecem apenas se o jogador já teve o encontro (capturado ou não)


let bossRushMode=false;
let bossRushQueue=[];
let bossRushCurrent=0;
// Instante (Date.now) em que o proximo chefe deve entrar na arena. Zero =
// nada pendente. Substitui um setTimeout que era descartado se o jogador
// estivesse pausado quando ele vencia — ver bossRushCobrarProximo().
let bossRushPendingAt=0;
function bossRushAgendarProximo(atrasoMs){ bossRushPendingAt=Date.now()+atrasoMs; }
// Chamada pelo laco a cada quadro de jogo. Como o laco nao roda pausado, a
// cobranca simplesmente espera o jogador voltar.
function bossRushCobrarProximo(){
  if(!bossRushMode||!bossRushPendingAt||Date.now()<bossRushPendingAt) return;
  if((typeof bossMajor!=='undefined'&&bossMajor&&!bossMajor.dead)||
     (typeof petBoss!=='undefined'&&petBoss&&!petBoss.dead)) return;
  if(typeof campaignObjectives!=='undefined'&&campaignObjectives.isDuelActive?.()) return;
  bossRushPendingAt=0;
  spawnNextBossRush();
}
let bossRushSelected=[];

const BOSS_RUSH_ART={
  skeleton_king:{path:'assets/bosses/skelking/icon.png',color:'#aabbff'},
  aracne:{path:'assets/bosses/aracne/icon.png',color:'#aa66dd'},
  frost:{path:'assets/bosses/icegolem/icon.png',color:'#88ccee'},
  sandworm:{path:'assets/bosses/sandworm/icon.png',color:'#ffd22b'},
  balrog:{path:'assets/bosses/balrog/icon.png',color:'#cc4400'},
  brute:{path:'assets/bosses/orc/icon.png',color:'#8fbf4a'},
  hunter_spider:{path:'assets/bosses/huntress/icon.png',color:'#e08a45'},
  white_wolf:{path:'assets/bosses/whitewolf/icon.png',color:'#bfe0ff'},
  dune_breaker:{path:'assets/bosses/dunebreaker/icon.png',color:'#f3d068'},
  borralho:{path:'assets/bosses/borralho/icon.png',color:'#ff9a3d'},
  kraken:{path:'assets/bosses/kraken/icon.png',color:'#e2557f'},
  hydra:{path:'assets/bosses/hydra/icon.png',color:'#3aa898'},
  chimera:{path:'assets/bosses/chimera/icon.png',color:'#ff9a3a'},
  medusa:{path:'assets/bosses/medusa/icon.png',color:'#c78aee'},
};

function bossRushPixelIcon(b,size=46){
  const art=BOSS_RUSH_ART[b.id];
  if(art&&!b.petId)return codexArtIconHtml(art.path,size,'br-boss-art',art.color);
  if(b.petId)return gamePetBossIconHtml(b.petId,size);
  let data=null;
  if(b.id==='skeleton_king'&&typeof SKING_DOWN!=='undefined'&&typeof PAL_SKELETON_KING!=='undefined')data={spr:SKING_DOWN[0],pal:PAL_SKELETON_KING};
  else if(b.id==='aracne'&&typeof ARACNE_FRONT!=='undefined'&&typeof PAL_ARACNE_ANCESTRAL!=='undefined')data={spr:ARACNE_FRONT[0],pal:PAL_ARACNE_ANCESTRAL};
  else if(b.id==='frost'&&typeof FROST_GIANT_FRONT!=='undefined'&&typeof PAL_FROST_GIANT!=='undefined')data={spr:FROST_GIANT_FRONT[0],pal:PAL_FROST_GIANT};
  else if(b.id==='balrog'&&typeof BALROG_BODY!=='undefined'&&typeof PAL_BOSS_BALROG!=='undefined')data={spr:BALROG_BODY[0],pal:PAL_BOSS_BALROG};
  else if(b.id==='brute'&&typeof BRUTE_BODY!=='undefined'&&typeof PAL_BOSS_BRUTE!=='undefined')data={spr:BRUTE_BODY[0],pal:PAL_BOSS_BRUTE};
  return gamePixelIconHtml(data||collGameIcon(b.id==='balrog'?'fire':'skull'),size);
}

/* ══ Tela do Modo Chefão ══
   Grade de retratos em páginas (pontos embaixo), a ficha do chefe em foco ao lado e
   a ordem da luta numa faixa. Ideia tirada das telas de escolha de lutador: todo
   espaço tem o mesmo tamanho, o trancado continua no lugar (escuro, com cadeado) e
   o nome mora na ficha, não espremido embaixo do retrato. Antes eram duas fileiras
   soltas de cartões que rolavam e quebravam linha a cada chefe novo.
   Cada grupo (senhores, guardiões, criaturas) vira páginas de até BR_POR_PAGINA: chefe novo
   ganha página nova sozinho, sem mexer no desenho. */
const BR_POR_PAGINA=8;
const BR_GRUPOS=[['senhor','SENHORES'],['guardiao','GUARDIÕES'],['criatura','CRIATURAS']];
// Apelido do chefe nas falas (boss-voices.js); a Caçadora traz o dela em boss-data.
// Nome curto embaixo do retrato (o inteiro fica na ficha): uma linha só, sem quebrar no meio.
const BR_CURTO={skeleton_king:'Rei',aracne:'Aracne',frost:'Gigante',sandworm:'Verme',brute:'Bruto',hunter_spider:'Caçadora',white_wolf:'Lobo',dune_breaker:'Dunas',borralho:'Borralho',kraken:'Kraken',hydra:'Hidra',chimera:'Quimera',medusa:'Medusa'};
const brCurto=b=>(b.petId&&typeof PET_DEFS!=='undefined'?PET_DEFS[b.petId]?.name:BR_CURTO[b.id])||b.name;
const BR_VOZES={skeleton_king:'boss_skel_king',aracne:'boss_aracne',frost:'boss_frost',sandworm:'boss_sandworm',balrog:'boss_balrog',brute:'boss_brute',white_wolf:'boss_white_wolf',dune_breaker:'boss_dune_breaker',borralho:'boss_borralho',kraken:'boss_kraken',hydra:'boss_hydra',chimera:'boss_chimera',medusa:'boss_medusa'};
let brPagina=0,brFoco=null,brArrasto=null,brEngolir=0;

const brEsc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
// "Já teve encontro": capturou, ou o encontro ficou salvo mesmo sem captura.
function brPetConhecido(pb){
  return !!capturedPets[pb.petId]||SaveSystem.readText('mvh_pet_met_'+pb.petId,'')==='1';
}
function brEntradas(){
  const maxWave=SaveSystem.readNumber('mvh_max_wave',0);
  return [
    ...BOSS_RUSH_LIST.map(b=>({b,grupo:b.guardiao?'guardiao':'senhor',livre:maxWave>=b.unlockWave})),
    ...PET_BOSS_RUSH_LIST.map(b=>({b,grupo:'criatura',livre:brPetConhecido(b),capturado:!!capturedPets[b.petId]})),
  ];
}
function brPaginas(entradas){
  const paginas=[];
  for(const [grupo,nome] of BR_GRUPOS){
    const lista=entradas.filter(e=>e.grupo===grupo);
    for(let i=0;i<lista.length;i+=BR_POR_PAGINA)paginas.push({grupo,nome,itens:lista.slice(i,i+BR_POR_PAGINA)});
  }
  return paginas;
}
// Retrato que enche o espaço. A criatura vem da folha 4 × 3 dela, recortada no
// primeiro quadro de frente (a CSS aproxima, porque o bicho não ocupa o quadro todo).
function brRostoHtml(b,classe=''){
  if(b.petId)return `<span class="br-face br-face-pet ${classe}" style="background-image:url('assets/pets/animated-v2/${b.petId}.png')" aria-hidden="true"></span>`;
  const art=BOSS_RUSH_ART[b.id];
  if(art)return `<img class="br-face ${classe}" src="${art.path}" alt="" aria-hidden="true" draggable="false">`;
  return `<span class="br-face ${classe}" aria-hidden="true">${bossRushPixelIcon(b,48)}</span>`;
}
function brPosicao(id){return bossRushSelected.indexOf(id)+1;}
function brFicha(ent){
  const b=ent.b,pet=b.petId&&typeof PET_DEFS!=='undefined'?PET_DEFS[b.petId]:null;
  const voz=(typeof MXBossVoices!=='undefined'?MXBossVoices.book:null)?.[BR_VOZES[b.id]];
  const codex=typeof CODEX_BOSS_DATA!=='undefined'?CODEX_BOSS_DATA.find(c=>c.id===b.id):null;
  const lema=b.lema||pet?.bossName||voz?.title||'';
  const golpes=pet?(globalThis.MXFeras?.nomes(b.petId)||[pet.bossSpecial]).filter(Boolean):(codex?.powers||[]).slice(0,3).map(p=>p[0]);
  const tipo=ent.grupo==='criatura'?`CRIATURA · ONDA ${b.wave}`:b.duel?`DUELO · ONDA ${b.unlockWave}`:b.guardiao?`GUARDIÃO · ONDA ${b.unlockWave}`:`SENHOR · ONDA ${b.unlockWave}`;
  const pos=brPosicao(b.id);
  let estado;
  if(!ent.livre)estado=ent.grupo==='criatura'?'Encontre esta criatura numa expedição para liberar.':`Chegue à onda ${b.unlockWave} da campanha para liberar.`;
  else if(pos)estado=`Na fila: ${pos}º a lutar.`;
  else if(ent.grupo==='criatura')estado=ent.capturado?'Já mora no seu santuário.':'Ainda não foi capturada.';
  else estado='Pronto para a luta.';
  return {lema,golpes,tipo,estado,pos,arena:BOSS_RUSH_ARENA_NAMES[b.arena]||''};
}

function brPintarFicha(entradas=brEntradas()){
  const caixa=document.getElementById('br-ficha');if(!caixa)return;
  const ent=entradas.find(e=>e.b.id===brFoco);
  if(!ent){caixa.innerHTML='';return;}
  const f=brFicha(ent),b=ent.b;
  caixa.className='br-ficha'+(ent.livre?'':' br-locked')+(f.pos?' br-marcado':'')+(ent.grupo==='criatura'?' br-pet':'');
  caixa.innerHTML=`
    <div class="br-ficha-retrato">${brRostoHtml(b,'br-face-vivo')}${ent.livre?'':gamePixelIconHtml('lock',24,null,'br-cadeado')}${f.pos?`<b class="br-ordem">${f.pos}</b>`:''}</div>
    <div class="br-ficha-texto">
      <small class="br-ficha-tipo">${brEsc(f.tipo)}</small>
      <h2 class="br-ficha-nome">${brEsc(b.name)}</h2>
      ${f.lema?`<p class="br-ficha-lema">${brEsc(f.lema)}</p>`:''}
      ${f.arena?`<p class="br-ficha-arena"><b>ARENA</b> ${brEsc(f.arena.replace(/^ARENA /,''))}</p>`:''}
      ${f.golpes.length?`<ul class="br-ficha-golpes" aria-label="Golpes">${f.golpes.map(g=>`<li>${brEsc(g)}</li>`).join('')}</ul>`:''}
      <p class="br-ficha-estado">${brEsc(f.estado)}</p>
    </div>
    ${ent.livre?`<button type="button" class="mn-btn br-ficha-acao" data-id="${b.id}">${f.pos?'TIRAR DA FILA':'PÔR NA FILA'}</button>`:''}`;
  if(typeof hydrateGamePixelIcons==='function')hydrateGamePixelIcons(caixa);
}
// Passar o mouse ou o foco só troca a ficha e o aro: redesenhar a grade inteira
// a cada passagem roubaria o clique que vem logo depois.
function brMarcarFoco(){
  document.querySelectorAll('#br-boss-list .br-boss-card').forEach(el=>{
    const sim=el.dataset.id===brFoco;el.classList.toggle('br-foco',sim);el.tabIndex=sim?0:-1;
  });
}

function buildBossRushScreen(){
  const grade=document.getElementById('br-boss-list');
  if(!grade) return;
  brLigarTela();
  const entradas=brEntradas(),paginas=brPaginas(entradas);
  brPagina=Math.max(0,Math.min(brPagina,paginas.length-1));
  const pag=paginas[brPagina];
  if(!pag||!pag.itens.some(e=>e.b.id===brFoco))brFoco=pag?.itens[0]?.b.id||null;
  const focado=document.activeElement?.closest?.('#br-boss-list')!=null;

  // Abas: uma por grupo, levam à primeira página dele. O número é quantos dele estão na fila.
  const abas=document.getElementById('br-abas');
  if(abas)abas.innerHTML=BR_GRUPOS.map(([grupo,nome])=>{
    const i=paginas.findIndex(p=>p.grupo===grupo);if(i<0)return '';
    const n=entradas.filter(e=>e.grupo===grupo&&bossRushSelected.includes(e.b.id)).length;
    const livres=entradas.filter(e=>e.grupo===grupo&&e.livre).length,total=entradas.filter(e=>e.grupo===grupo).length;
    return `<button type="button" class="br-aba${pag?.grupo===grupo?' active':''}" role="tab" aria-selected="${pag?.grupo===grupo}" data-pagina="${i}">`+
      `<span>${nome}</span><small>${livres}/${total}</small>${n?`<b>${n}</b>`:''}</button>`;
  }).join('');

  grade.innerHTML=(pag?.itens||[]).map(ent=>{
    const id=ent.b.id,pos=brPosicao(id);
    const rotulo=ent.b.name+(ent.livre?'':', trancado')+(pos?`, ${pos}º da fila`:'');
    return `<button type="button" class="br-boss-card${ent.livre?'':' br-locked'}${pos?' br-marcado':''}${id===brFoco?' br-foco':''}${ent.grupo==='criatura'?' br-pet':''}" `+
      `data-id="${id}" aria-label="${brEsc(rotulo)}"${ent.livre?` aria-pressed="${pos>0}"`:''} tabindex="${id===brFoco?0:-1}">`+
      `<span class="br-slot">${brRostoHtml(ent.b)}${ent.livre?'':gamePixelIconHtml('lock',16,null,'br-cadeado')}</span>`+
      `${pos?`<b class="br-ordem">${pos}</b>`:''}<span class="br-slot-nome" aria-hidden="true">${brEsc(brCurto(ent.b))}</span></button>`;
  }).join('')+'<span class="br-vazio" aria-hidden="true"></span>'.repeat(Math.max(0,BR_POR_PAGINA-(pag?.itens.length||0)));
  if(typeof hydrateGamePixelIcons==='function')hydrateGamePixelIcons(grade);

  // Pontos de página: o atual vira uma barra, e as setas param nas pontas.
  const pontos=document.getElementById('br-pontos');
  if(pontos)pontos.innerHTML=paginas.map((p,i)=>`<button type="button" class="br-ponto${i===brPagina?' atual':''}" data-pagina="${i}" `+
    `aria-label="Página ${i+1} de ${paginas.length}: ${p.nome.toLowerCase()}"${i===brPagina?' aria-current="page"':''}></button>`).join('');
  const ant=document.getElementById('br-ant'),prox=document.getElementById('br-prox');
  if(ant)ant.disabled=brPagina<=0;
  if(prox)prox.disabled=brPagina>=paginas.length-1;

  // A fila mostra a ordem da luta; tocar num chefe da fila tira ele.
  const fila=document.getElementById('br-fila');
  if(fila){
    const porId=Object.fromEntries(entradas.map(e=>[e.b.id,e]));
    const faltam=entradas.filter(e=>e.livre&&!bossRushSelected.includes(e.b.id)).length;
    const chips=bossRushSelected.map((id,i)=>porId[id]?`<button type="button" class="br-chip" data-id="${id}" aria-label="Tirar ${brEsc(porId[id].b.name)} da fila">`+
      `<b>${i+1}</b>${brRostoHtml(porId[id].b,'br-chip-rosto')}<span>${brEsc(porId[id].b.name)}</span><i aria-hidden="true">×</i></button>`:'').join('');
    fila.innerHTML=`<span class="br-fila-rotulo">ORDEM</span>`+
      (chips?`<div class="br-fila-trilho">${chips}</div>`:`<p class="br-fila-vazia">Marque os chefes na ordem da luta.<span> Sem ondas normais.</span></p>`)+
      `<button type="button" class="br-fila-botao" data-acao="todos"${faltam?'':' disabled'}>TODOS</button>`+
      `<button type="button" class="br-fila-botao" data-acao="limpar"${chips?'':' disabled'}>LIMPAR</button>`;
  }

  brPintarFicha(entradas);
  if(focado)grade.querySelector('.br-foco')?.focus({preventScroll:true});
  const btn=document.getElementById('br-start-btn');
  if(btn) btn.disabled=bossRushSelected.length===0;
}

function brEscolher(id){
  const ent=brEntradas().find(e=>e.b.id===id);if(!ent)return;
  brFoco=id;
  if(ent.livre)bossRushSelected=bossRushSelected.includes(id)?bossRushSelected.filter(x=>x!==id):[...bossRushSelected,id];
  buildBossRushScreen();
}
function brIrPagina(n,focarUltimo=false){
  const paginas=brPaginas(brEntradas());
  const alvo=Math.max(0,Math.min(n,paginas.length-1));
  if(alvo===brPagina)return false;
  brPagina=alvo;
  const itens=paginas[alvo].itens;
  brFoco=(focarUltimo?itens[itens.length-1]:itens[0])?.b.id||null;
  buildBossRushScreen();
  return true;
}
function brTelaAberta(){
  const tela=document.getElementById('bossrush-screen');
  return !!tela&&getComputedStyle(tela).display!=='none';
}
// Setas andam na grade e viram a página nas bordas; Q/E e PageUp/PageDown trocam
// de página; Esc volta ao menu, como no Códex.
function brTeclado(e){
  if(!brTelaAberta()||e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.key;
  if(k==='Escape'){e.preventDefault();showScreen('main-menu');return;}
  if(k==='PageDown'||k==='e'||k==='E'){e.preventDefault();brIrPagina(brPagina+1);return;}
  if(k==='PageUp'||k==='q'||k==='Q'){e.preventDefault();brIrPagina(brPagina-1);return;}
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return;
  if(e.target.closest?.('#br-fila,.mn-rodape'))return;
  const cartas=[...document.querySelectorAll('#br-boss-list .br-boss-card')];
  if(!cartas.length)return;
  e.preventDefault();
  const colunas=Math.max(1,Math.round(document.getElementById('br-boss-list').clientWidth/Math.max(1,cartas[0].offsetWidth)))||4;
  let i=Math.max(0,cartas.findIndex(el=>el.dataset.id===brFoco));
  if(k==='ArrowRight'){if(i>=cartas.length-1||(i+1)%colunas===0){if(brIrPagina(brPagina+1))return;}else i++;}
  else if(k==='ArrowLeft'){if(i%colunas===0){if(brIrPagina(brPagina-1,true))return;}else i--;}
  else if(k==='ArrowDown')i=Math.min(cartas.length-1,i+colunas);
  else if(k==='ArrowUp')i=Math.max(0,i-colunas);
  brFoco=cartas[i].dataset.id;brMarcarFoco();brPintarFicha();cartas[i].focus({preventScroll:true});
}
function brLigarTela(){
  const tela=document.getElementById('bossrush-screen');
  if(!tela||tela.dataset.brLigada)return;
  tela.dataset.brLigada='1';
  const grade=document.getElementById('br-boss-list');
  grade.addEventListener('click',e=>{
    // Um arrasto que virou a página não pode também marcar o chefe onde o dedo saiu.
    if(performance.now()<brEngolir){e.preventDefault();e.stopPropagation();return;}
    const el=e.target.closest('.br-boss-card');if(el)brEscolher(el.dataset.id);
  });
  const espiar=el=>{if(el&&el.dataset.id!==brFoco){brFoco=el.dataset.id;brMarcarFoco();brPintarFicha();}};
  grade.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')espiar(e.target.closest('.br-boss-card'));});
  grade.addEventListener('focusin',e=>espiar(e.target.closest('.br-boss-card')));
  grade.addEventListener('pointerdown',e=>{brArrasto={x:e.clientX,y:e.clientY};});
  grade.addEventListener('pointercancel',()=>{brArrasto=null;});
  grade.addEventListener('pointerup',e=>{
    const a=brArrasto;brArrasto=null;if(!a)return;
    const dx=e.clientX-a.x,dy=e.clientY-a.y;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4&&brIrPagina(brPagina+(dx<0?1:-1)))brEngolir=performance.now()+400;
  });
  document.getElementById('br-abas')?.addEventListener('click',e=>{const el=e.target.closest('[data-pagina]');if(el)brIrPagina(+el.dataset.pagina);});
  document.getElementById('br-pontos')?.addEventListener('click',e=>{const el=e.target.closest('[data-pagina]');if(el)brIrPagina(+el.dataset.pagina);});
  document.getElementById('br-ant')?.addEventListener('click',()=>brIrPagina(brPagina-1));
  document.getElementById('br-prox')?.addEventListener('click',()=>brIrPagina(brPagina+1));
  document.getElementById('br-ficha')?.addEventListener('click',e=>{const el=e.target.closest('.br-ficha-acao');if(el)brEscolher(el.dataset.id);});
  document.getElementById('br-fila')?.addEventListener('click',e=>{
    const chip=e.target.closest('.br-chip'),acao=e.target.closest('[data-acao]')?.dataset.acao;
    if(chip){bossRushSelected=bossRushSelected.filter(x=>x!==chip.dataset.id);buildBossRushScreen();return;}
    if(acao==='limpar')bossRushSelected=[];
    else if(acao==='todos')bossRushSelected=[...bossRushSelected,...brEntradas().filter(x=>x.livre&&!bossRushSelected.includes(x.b.id)).map(x=>x.b.id)];
    else return;
    buildBossRushScreen();
  });
  document.addEventListener('keydown',brTeclado);
}

function startBossRush(){
  if(!bossRushSelected.length) return;
  if(typeof cleanupCampaignRuntime==='function')cleanupCampaignRuntime('boss-rush-start');
  bossRushMode=true;
  // A fila segue a ordem em que o jogador marcou (os números da tela).
  const allBosses=[...BOSS_RUSH_LIST,...PET_BOSS_RUSH_LIST];
  bossRushQueue=bossRushSelected.map(id=>allBosses.find(b=>b.id===id)).filter(Boolean);
  bossRushCurrent=0;
  bossRushPendingAt=0;
  /* gameMode e difficulty tambem, nao so' as variaveis de SELECAO.
     confirmCharSelect() decide pedir ou nao um segundo heroi lendo
     `gameMode`, e ele so' era atualizado la' dentro de beginGame(). Depois
     de uma run cooperativa, o Boss Rush — que e' sempre solo — exigia um
     JOGADOR 2, e a escolha dele era descartada logo em seguida, quando
     beginGame fazia gameMode=_selMode=1. goCharSelect() ja' fazia esse
     par; aqui faltava. */
  _selMode=1; _selDiff='medium';
  gameMode=1; difficulty='medium';
  charSelectStep=1; buildCharSelectUI(1);
  showScreen('char-select');
}


function prepareBossRushArena(b){
  const arena=b.arena||'crypt';
  // Cada combate começa limpo: nada do chefe anterior atravessa o portal.
  if(typeof resetCampaignMapObjects==='function')resetCampaignMapObjects();
  else {
    enemies=[];projs=[];coins=[];parts=[];meleeAnims=[];firePatches=[];
    structures=[];webBlobs=[];webPuddles=[];
    bossOrc=null;bossSkel=null;bossSpider=null;bossMajor=null;
    if(typeof petBoss!=='undefined')petBoss=null;
  }
  // O convés que a hidra quebrou e as estátuas da Medusa voltam inteiros para o próximo da fila.
  globalThis.MXNavio?.reset();globalThis.MXGrecia?.reset();
  buildBG(arena);
  const arrivals=[];
  if(player&&!player.dead)arrivals.push(player);
  if(gameMode===2&&player2&&!player2.dead)arrivals.push(player2);
  arrivals.forEach((pl,index)=>{
    pl.x=(globalThis.MXWorld?.w||W)/2+(arrivals.length>1?(index===0?-42:42):0);
    pl.y=(globalThis.MXWorld?.bounds.t||210)+200;
    if('vx' in pl)pl.vx=0;
    if('vy' in pl)pl.vy=0;
  });
  spawnParts(W/2,H-74,'#75f09a',20,95);
  spawnLevelUpNotice(W/2,H/2-74,`✦ ${BOSS_RUSH_ARENA_NAMES[arena]||'NOVA ARENA'} ✦`,0);
}

function spawnNextBossRush(){
  if(bossRushCurrent>=bossRushQueue.length){ endBossRush(true); return; }
  const b=bossRushQueue[bossRushCurrent++];
  let duelo=null;
  if(typeof RunStats!=='undefined')RunStats.recordBossStart({id:b.id||b.petId||'boss',name:b.name||'Chefão'});
  prepareBossRushArena(b);
  if(typeof Audio!=='undefined'){
    Audio.playBossMusic(b.petId?'pet':b.id);
    Audio.playBossSpawn();
  }
  const hud=document.getElementById('br-hud');
  if(hud){hud.className='br-hud visible';hud.textContent=`Boss ${bossRushCurrent}/${bossRushQueue.length}: ${b.icon} ${b.name}`;}

  // Pet boss — spawn via PetWildBoss
  if(b.petId){
    petBoss=new PetWildBoss(b.petId, b.wave||8);
    petBoss.x=W/2; petBoss.y=240; globalThis.MXRun?.boss(petBoss);
    // Show pet HP bar
    document.getElementById('pet-enc-hpbar-wrap').classList.add('visible');
    document.getElementById('pet-enc-hp-bar').style.width='100%';
    document.getElementById('pet-enc-hp-text').textContent=`${b.name.toUpperCase()}: 100%`;
    document.getElementById('pet-enc-taming').style.display='none';
    // Override taming so in boss rush it just dies instead of being captured
    petBoss._bossRushMode=true;
    bossWarning=1800; bossSpawnedThisWave=true; waveTimer=999999;
    spawnLevelUpNotice(W/2,H/2-50,`⚔ ${b.icon} ${b.name.toUpperCase()}!`,0);
    spawnParts(W/2,H/2,PET_DEFS[b.petId].color,20,100);
  } else if(b.duel){
    // Duelo: a luta vem do sistema de objetivos (a Caçadora da onda 9).
    const petHpWrap=document.getElementById('pet-enc-hpbar-wrap');
    if(petHpWrap)petHpWrap.classList.remove('visible');
    duelo=typeof campaignObjectives!=='undefined'?campaignObjectives.startDuel(b.duel,{hp:b.hp}):null;
    if(duelo)globalThis.MXRun?.boss(duelo);
    bossWarning=1800; bossSpawnedThisWave=true; waveTimer=999999;
    spawnLevelUpNotice(W/2,H/2-50,`⚔ ${b.icon} ${b.name.toUpperCase()}!`,0);
    // Sem o duelo a fila não pode travar: segue para o próximo.
    if(!duelo)bossRushAgendarProximo(600);
  } else {
    // Regular boss
    const petHpWrap=document.getElementById('pet-enc-hpbar-wrap');
    if(petHpWrap)petHpWrap.classList.remove('visible');
    const ctors={BossSkeletonKing,BossAracne,BossFrostBehemoth,BossSandworm,BossBalrog,BossOrc,BossBrute,BossWhiteWolf,BossDuneBreaker,BossBorralho,BossKraken,BossHydra,BossChimera,BossMedusa};
    const ctor=ctors[b.cls]||BossOrc;
    bossMajor=new ctor(b.wave||5);
    bossMajor.x=W/2; bossMajor.y=240; globalThis.MXRun?.boss(bossMajor);
    bossWarning=1800; bossSpawnedThisWave=true; waveTimer=999999;
    spawnLevelUpNotice(W/2,H/2-50,`⚔ ${b.icon} ${b.name.toUpperCase()}!`,0);
  }
  CampProgressionSystem.onBossStarted([player,player2],duelo||petBoss||bossMajor);
}

// O duelo terminou com a Caçadora no chão: o mesmo fim de um chefe comum do modo.
function bossRushVenceuDuelo(id,alvo){
  if(!bossRushMode)return;
  const b=bossRushQueue[Math.max(0,bossRushCurrent-1)];
  if(typeof RunStats!=='undefined')RunStats.recordBossEnd({id,name:b?.name||'Chefão',victory:true,playerIndex:alvo?._lastDamageOwner?.idx||0});
  if(typeof CombatJuiceSystem!=='undefined')CombatJuiceSystem.morteDeChefe({alvo,x:alvo?.x??W/2,y:alvo?.y??H/2});
  if(typeof Audio!=='undefined')Audio.playBossDefeat();
  kills+=8;
  spawnParts(W/2,H/2,'#ffcc44',20,120);
  spawnLevelUpNotice(W/2,H/2-40,'🏆 BOSS DERROTADO!',0);
  bossRushAgendarProximo(2000);
}

let campaignCompletionPending=false;
let campaignVictoryRevealTimer=null;
let campaignVictoryReturnTimer=null;
let campaignVictoryCountdownTimer=null;

function cancelPendingVictoryReveal(){
  if(campaignVictoryRevealTimer) clearTimeout(campaignVictoryRevealTimer);
  campaignVictoryRevealTimer=null;
}

function scheduleVictoryScreen(mode,delay){
  cancelPendingVictoryReveal();
  campaignVictoryRevealTimer=setTimeout(()=>{
    campaignVictoryRevealTimer=null;
    if(state==='victory') showVictoryScreen(mode);
  },delay);
}

function endBossRush(victory){
  if(victory&&typeof GameSettings!=='undefined'&&typeof GameSettings.recordBossRushVictory==='function'){
    const completedAll=GameSettings.recordBossRushVictory(bossRushQueue);
    if(completedAll&&typeof AchievementSystem!=='undefined')AchievementSystem.notify('bossRushComplete');
  }
  if(typeof cleanupCampaignRuntime==='function')cleanupCampaignRuntime('boss-rush-end');
  if(victory) state='victory';
  bossRushMode=false;
  document.body.classList.remove('boss-rush-no-coins');
  const hud=document.getElementById('br-hud'); if(hud) hud.className='br-hud';
  if(victory){
    spawnLevelUpNotice(W/2,H/2-40,'🏆 BOSS RUSH CONCLUÍDO!',0);
    spawnParts(W/2,H/2,'#f0d080',30,120);
    spawnParts(W/2,H/2,'#ff9922',20,100);
    scheduleVictoryScreen('bossrush',2600);
  } else {
    cancelPendingVictoryReveal();
    setTimeout(()=>endGame(),0);
  }
}

function showVictoryScreen(mode='bossrush'){
  cancelPendingVictoryReveal();
  CampProgressionSystem.endRun([player,player2]);
  runCookingBuffs=[];
  if(raf){cancelAnimationFrame(raf);raf=null;}
  if(typeof PostRunScreen!=='undefined'){
    savePersistentData(true);
    PostRunScreen.finishAndOpen('victory',{wave:mode==='campaign'?CAMPAIGN_LAST_WAVE:Math.max(1,bossRushCurrent),level:Math.max(player?.level||1,player2?.level||1)});
    return;
  }
  const campaignClear=mode==='campaign';
  const screen=document.getElementById('victory-screen');
  screen.classList.toggle('campaign-clear',campaignClear);
  document.getElementById('vic-emblem').textContent=campaignClear?'👑':'🏆';
  document.getElementById('vic-title').textContent=campaignClear?'JOGO CONCLUÍDO!':'VITÓRIA!';
  document.getElementById('vic-sub').textContent=campaignClear
    ?'— A MEDUSA PERDEU A CABEÇA · A CAMPANHA FOI ZERADA —'
    :'— Todas as criaturas foram derrotadas —';
  const hubBtn=document.getElementById('vic-hub-btn');
  hubBtn.style.display=campaignClear?'none':'';
  document.getElementById('vic-menu-btn').textContent=campaignClear?'VOLTAR AO MENU AGORA':'MENU PRINCIPAL';
  // Stats
  const p2line=gameMode===2&&player2?`<br>Nível P2: <b>${player2.level}</b>`:'';
  document.getElementById('vic-stats').innerHTML=
    (campaignClear?`Campanha concluída: <b>Onda ${CAMPAIGN_LAST_WAVE}</b><br>`:`Ondas sobrevividas: <b>${totalWavesSurvived}</b><br>`)+
    `Monstros eliminados: <b>${kills}</b><br>`+
    `Nível P1: <b>${player?player.level:1}</b>${p2line}`;
  // Boss chips
  const bossDiv=document.getElementById('vic-bosses');
  bossDiv.innerHTML='';
  const clearedBosses=campaignClear?[
    {icon:'💀',name:'Rei Esqueleto'},
    {icon:'🕷',name:'Aracne'},
    {icon:'❄',name:'Behemoth Glacial'},
    {icon:'🐍',name:'Verme da Areia'},
    {icon:'🔥',name:'Balrog'},
    {icon:'🐉',name:'Hidra dos Afogados'},
    {icon:'🐍',name:'Medusa'}
  ]:(bossRushQueue||[]);
  clearedBosses.forEach((b,i)=>{
    const chip=document.createElement('div');
    chip.className='vic-boss-chip';
    chip.style.animationDelay=`${i*0.14+0.25}s`;
    chip.innerHTML=campaignClear
      ?`<span class="pixel-inline">${b.icon} ${b.name} <span style="color:#88cc44;font-size:12px;">✓</span></span>`
      :`<span class="pixel-inline">${bossRushPixelIcon(b,22)} ${b.name} <span style="color:#88cc44;font-size:12px;">✓</span></span>`;
    bossDiv.appendChild(chip);
  });
  // Particles
  const pDiv=document.getElementById('victory-particles');
  pDiv.innerHTML='';
  const colors=campaignClear
    ?['#ffbd4a','#ff5a20','#d51c16','#ff8126','#ffd878','#82130e']
    :['#f0d080','#ff9922','#ffcc44','#ff6600','#ffffff','#ffee88'];
  for(let i=0;i<40;i++){
    const p=document.createElement('div');
    p.className='vic-particle';
    const sz=3+Math.random()*9;
    p.style.cssText=`width:${sz}px;height:${sz}px;background:${colors[i%colors.length]};`+
      `left:${Math.random()*100}%;`+
      `animation-duration:${2.5+Math.random()*3.5}s;`+
      `animation-delay:${Math.random()*2.5}s;opacity:0.85;`;
    pDiv.appendChild(p);
  }
  savePersistentData(true);
  screen.classList.add('open');
  const autoReturn=document.getElementById('vic-auto-return');
  if(campaignVictoryReturnTimer) clearTimeout(campaignVictoryReturnTimer);
  if(campaignVictoryCountdownTimer) clearInterval(campaignVictoryCountdownTimer);
  if(campaignClear){
    let seconds=9;
    autoReturn.textContent=`Retornando ao menu em ${seconds}s`;
    campaignVictoryCountdownTimer=setInterval(()=>{
      seconds--;
      autoReturn.textContent=seconds>0?`Retornando ao menu em ${seconds}s`:'Retornando ao menu...';
    },1000);
    campaignVictoryReturnTimer=setTimeout(()=>closeVictory('menu'),9000);
  }else{
    autoReturn.textContent='';
  }
}

function closeVictory(dest){
  cancelPendingVictoryReveal();
  if(campaignVictoryReturnTimer) clearTimeout(campaignVictoryReturnTimer);
  if(campaignVictoryCountdownTimer) clearInterval(campaignVictoryCountdownTimer);
  campaignVictoryReturnTimer=null;
  campaignVictoryCountdownTimer=null;
  const screen=document.getElementById('victory-screen');
  screen.classList.remove('open','campaign-clear');
  document.getElementById('victory-particles').innerHTML='';
  document.getElementById('vic-auto-return').textContent='';
  if(dest==='hub') goToHub();
  else {
    goMainMenu();
    if(typeof Audio!=='undefined') Audio.playMenuMusic();
  }
}

function completeCampaign(){
  if(campaignCompletionPending||state==='victory'||state==='dead') return;
  campaignCompletionPending=true;
  if(typeof cleanupCampaignRuntime==='function')cleanupCampaignRuntime('campaign-complete');
  state='victory';
  document.body.classList.remove('campaign-coop-active');
  totalWavesSurvived++;
  MXMaldicao.paga(CAMPAIGN_LAST_WAVE);
  growFarm(1);
  const d=DIFF[difficulty]||DIFF.medium;
  totalCoins+=Math.max(1,Math.round(d.waveBonusBase+CAMPAIGN_LAST_WAVE*d.waveBonusRate));
  if(SaveSystem.readNumber('mvh_max_wave',0)<CAMPAIGN_LAST_WAVE) SaveSystem.writeText('mvh_max_wave',CAMPAIGN_LAST_WAVE);
  SaveSystem.writeText('mvh_campaign_complete','1');
  savePersistentData(true);
  spawnParts(W/2,H/2,'#ffcc44',36,145);
  spawnParts(W/2,H/2,'#e0a6ff',30,125);
  spawnLevelUpNotice(W/2,H/2-44,'👑 A MEDUSA PERDEU A CABEÇA!',0);
  if(typeof Audio!=='undefined') Audio.stopMusic(.9);
  scheduleVictoryScreen('campaign',1900);
}

// ═══════════════════════════════════════════════════════
