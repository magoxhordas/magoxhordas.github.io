// ── Char select state ──
charSelectStep = 1;

function goCharSelect(){
  gameMode=_selMode; difficulty=_selDiff;
  charSelectStep=1;
  buildCharSelectUI(1);
  showScreen('char-select');
}

function resetBossRushState(clearSelection=false){
  if(typeof cancelPendingVictoryReveal==='function') cancelPendingVictoryReveal();
  bossRushMode=false;
  bossRushQueue=[];
  bossRushCurrent=0;
  bossRushPendingAt=0;   // nao deixa a entrada de um chefe pendente atravessar para a proxima partida
  if(clearSelection) bossRushSelected=[];
  document.body.classList.remove('boss-rush-no-coins');
  const hud=document.getElementById('br-hud');
  if(hud){ hud.className='br-hud'; hud.textContent=''; }
}

function openCampaignSetup(){
  if(raf){ cancelAnimationFrame(raf); raf=null; }
  if(typeof cleanupCampaignRuntime==='function')cleanupCampaignRuntime('campaign-setup');
  closeCampaignChapterOverlay();
  MXDestino.escolhe('castelo');
  // Jogar abre primeiro o MODO DE JOGO; a dificuldade e' a tela seguinte.
  resetBossRushState(false);
  state='menu';
  showScreen('mode-menu');
  buildModeMenu();
}

function openBossRushMenu(){
  if(raf){ cancelAnimationFrame(raf); raf=null; }
  if(typeof cleanupCampaignRuntime==='function')cleanupCampaignRuntime('boss-rush-menu');
  closeCampaignChapterOverlay();
  resetBossRushState(false);
  state='menu';
  showScreen('bossrush-screen');
  buildBossRushScreen();
  mnParticulas('part-bossrush-screen',MN_PALETAS.chefao);
}

function cancelCharSelect(){
  if(bossRushMode){
    resetBossRushState(false);
    showScreen('bossrush-screen');
    buildBossRushScreen();
    return;
  }
  showScreen('play-menu');
  buildDiffMenu();
}

/* ══ TELA DE HEROIS ══
   Uma tela so'. Escolher um heroi nao abre outra janela: desce uma ABA
   com a ficha dele, logo abaixo da grade. Os cinco continuam visiveis,
   entao da' para comparar sem ir e voltar. */

const CS_CLASSES=['mage','warrior','archer','viking','necromancer'];
let csHeroiEscolhido=null;
let csJogadorAtual=1;
let csBgAtual='a';

/* Troca o fundo com cruzamento. Duas camadas alternadas: a escondida
   recebe a imagem e so' entao sobe o alpha — com uma so' a troca piscaria. */
function csTrocarFundo(classe){
  const a=document.getElementById('cs-bg-a'), b=document.getElementById('cs-bg-b');
  if(!a||!b)return;
  const entra=csBgAtual==='a'?b:a, sai=csBgAtual==='a'?a:b;
  const url=`assets/heroes/bg-${classe}.jpg`;
  const img=new Image();
  img.onload=()=>{
    entra.style.backgroundImage=`url("${url}")`;
    entra.classList.add('ativa');
    sai.classList.remove('ativa');
    csBgAtual=csBgAtual==='a'?'b':'a';
  };
  img.src=url;
}

/* Um laco de animacao por canvas. Para sozinho quando o elemento sai do
   documento, entao reconstruir a tela nao deixa lacos orfaos rodando. */
/* Cada canvas guarda a "geracao" do laco que o desenha. Ao iniciar um
   novo, a geracao muda e o laco antigo se encerra sozinho no proximo
   quadro. Sem isto, escolher heróis em sequencia deixava um laco vivo por
   clique — cinco cliques, cinco lacos desenhando no MESMO canvas e
   brigando entre si, o que fazia o retrato tremer. */
let csGeracao=0;
function csAnimarRetrato(canvas, classe, atacando, fill){
  if(!canvas)return;
  const minha=++csGeracao;
  canvas.dataset.geracao=String(minha);
  let jaApareceu=false;
  (function quadro(){
    if(!canvas.isConnected)return;
    if(canvas.dataset.geracao!==String(minha))return;   // outro laco assumiu
    /* Tela escondida: PARA — mas so' DEPOIS de ter aparecido uma vez.
       Sem parar, os cinco retratos seguiam desenhando em canvas invisivel
       para sempre depois de uma unica visita: cinco desenhos de sprite por
       quadro, inclusive durante a partida, competindo com o laco do jogo.
       E o "depois de ter aparecido" nao e' detalhe: buildCharSelectUI cria
       os cartoes ANTES do showScreen, entao no primeiro quadro a tela
       ainda esta' oculta — um guarda simples matava os cinco lacos ali
       mesmo e o retrato nunca animava. Parar e' seguro porque os dois
       caminhos que abrem esta tela (goCharSelect e startBossRush)
       reconstroem os cartoes antes de mostra-la. */
    const visivel = canvas.offsetParent!==null;
    if(visivel) jaApareceu=true;
    if(jaApareceu && !visivel) return;
    if(!visivel){ requestAnimationFrame(quadro); return; }
    const c=canvas.getContext('2d');
    c.clearRect(0,0,canvas.width,canvas.height);
    const t=Date.now();
    if(typeof drawHeroPortrait==='function'){
      atacando()
        ? drawHeroPortrait(canvas,classe,'atkFrame',Math.floor(t/75)%198,fill)
        : drawHeroPortrait(canvas,classe,'walkFrame',Math.floor(t/300)%6,fill);
    }
    requestAnimationFrame(quadro);
  })();
}

/* ══ DUPLO CLIQUE = CONTINUAR ══
   Nas tres telas de escolha (modo, dificuldade e heroi) o primeiro clique
   marca o cartao e o segundo, se vier logo em seguida NO MESMO cartao, ja'
   avanca — o mesmo que apertar CONTINUAR, sem ter de mirar no botao la'
   embaixo.
   Feito na mao em cima do 'click' em vez de usar o evento 'dblclick' porque
   no celular o navegador nao dispara dblclick de forma confiavel enquanto a
   pagina puder ser ampliada: o toque duplo vira zoom. O CSS dos cartoes tira
   esse zoom (touch-action:manipulation) e aqui a dupla e' contada pelo tempo,
   valendo igual para o mouse e para o dedo. */
const DUPLO_MS=400;
let _duploAlvo=null, _duploEm=0, _duploTravaAte=0;

function duploConfirmar(cartao, escolher, confirmar){
  escolher();
  const agora=performance.now();
  const dupla = _duploAlvo===cartao && agora-_duploEm<=DUPLO_MS && agora>=_duploTravaAte;
  _duploAlvo = cartao;
  _duploEm   = agora;
  if(!dupla) return;
  /* Quem confirma fecha a porta por um instante. E' esta trava — e so' ela —
     que impede o impulso de continuar sozinho: o terceiro e o quarto clique
     da mesma rajada nao podem confirmar de novo, nem neste cartao nem na tela
     seguinte, que ja' nasceu debaixo do cursor. */
  _duploTravaAte = agora+DUPLO_MS;
  confirmar();
}

/* O retrato e' desenhado em 1:1 e so' o CSS amplia: ampliar duas vezes (no canvas e na tela)
   deixava pixels de larguras diferentes. O 0.9 e' a mesma folga passada a csAnimarRetrato. */
function csLadoRetrato(cid){
  const corte=typeof HERO_IMG_SETS!=='undefined'&&HERO_IMG_SETS[cid]?.crop;
  return corte?Math.ceil(Math.max(corte.w,corte.h)/0.9):110;
}

/* A arma passa do retrato no golpe. O canvas ganha uma borda livre e o CSS o aumenta na mesma
   conta, um pouco para baixo, para sobrar espaço ao que ele ergue. O que passar da carta é cortado nela. */
const CS_BORDA=16;
function csRetratoHtml(cid){
  const lado=csLadoRetrato(cid), cheio=lado+CS_BORDA*2;
  return `<canvas width="${cheio}" height="${cheio}" style="transform:translateY(3%) scale(${cheio/lado})" aria-hidden="true"></canvas>`;
}

function buildCharSelectUI(playerIdx){
  csJogadorAtual=playerIdx;
  csHeroiEscolhido=null;

  document.getElementById('cs-sub-texto').textContent = gameMode===2
    ? `JOGADOR ${playerIdx} · ${playerIdx===1?'WASD':'SETAS'}`
    : 'ENCONTRE SEU ESTILO';

  const grade=document.getElementById('cs-cards-row');
  grade.innerHTML='';
  const anterior = playerIdx===1 ? selectedClass.p1 : selectedClass.p2;

  CS_CLASSES.forEach(cid=>{
    const def=CLASS_DEFS[cid];
    const cartao=document.createElement('div');
    cartao.className=`cs-heroi ${cid}`;
    cartao.style.setProperty('--cc', def.color);
    cartao.dataset.cid=cid;
    cartao.tabIndex=0;
    cartao.setAttribute('role','option');
    cartao.setAttribute('aria-selected','false');
    cartao.setAttribute('aria-label',`${def.name} — ${def.badge}`);
    cartao.innerHTML=`
      ${csRetratoHtml(cid)}
      <span class="cs-heroi-nome">${def.name}</span>
      <span class="cs-heroi-badge">${def.badge}</span>`;

    cartao.addEventListener('click',()=>duploConfirmar(cartao,()=>csEscolher(cid),confirmCharSelect));
    cartao.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){ e.preventDefault(); csEscolher(cid); }
    });
    grade.appendChild(cartao);

    // no cartao ele ataca quando esta escolhido; senao, anda
    csAnimarRetrato(cartao.querySelector('canvas'),cid,()=>cartao.classList.contains('focado'),0.9*csLadoRetrato(cid)/(csLadoRetrato(cid)+CS_BORDA*2));
  });

  csFecharAba();
  // Se o jogador ja' tinha uma classe, a tela abre nela; senao, o fundo
  // mostra o primeiro sem comprometer a escolha.
  if(anterior&&CLASS_DEFS[anterior]) csEscolher(anterior,true);
  else csTrocarFundo(CS_CLASSES[0]);
}

/* Escolher = marcar o cartao, trocar o fundo e DESCER a aba com a ficha. */
function csEscolher(cid, semAnimarBarras){
  if(!CLASS_DEFS[cid])return;
  const def=CLASS_DEFS[cid];
  csHeroiEscolhido=cid;
  if(csJogadorAtual===1) selectedClass.p1=cid; else selectedClass.p2=cid;

  const grade=document.getElementById('cs-cards-row');
  grade.querySelectorAll('.cs-heroi').forEach(c=>{
    const meu=c.dataset.cid===cid;
    c.classList.toggle('focado',meu);
    c.setAttribute('aria-selected', meu?'true':'false');
  });

  csTrocarFundo(cid);
  // particulas na cor do heroi, para a tela respirar junto com o fundo
  if(typeof MenuParticulas!=='undefined'){
    const cv=document.getElementById('part-char-select');
    const paleta=[def.color,'#ffffff',def.color];
    if(cv)MenuParticulas.ligar(cv,paleta); else MenuParticulas.pintar(paleta);
    MenuParticulas.pintar(paleta);
  }
  csPreencherAba(cid,def,semAnimarBarras);

  const aba=document.getElementById('cs-aba');
  aba.classList.add('aberta');

  const botao=document.getElementById('cs-confirm-btn');
  botao.disabled=false;
  botao.textContent=(gameMode===2&&csJogadorAtual===1)?'JOGADOR 2':'INICIAR';
}

function csFecharAba(){
  const aba=document.getElementById('cs-aba');
  if(aba) aba.classList.remove('aberta');
  const botao=document.getElementById('cs-confirm-btn');
  if(botao){ botao.disabled=true; botao.textContent='INICIAR'; }
}

function csPreencherAba(cid,def,semAnimarBarras){
  const aba=document.getElementById('cs-aba');
  aba.style.setProperty('--cc',def.color);
  document.getElementById('cs-det-nome').textContent=def.name;
  document.getElementById('cs-det-badge').textContent=def.badge;
  document.getElementById('cs-det-desc').textContent=def.desc;
  document.getElementById('cs-det-arma').textContent=`⚔ ${def.weapon}`;
  document.getElementById('cs-det-poder').textContent=def.ability;
  document.getElementById('cs-det-poder-desc').textContent=def.abilityDesc;
  const ult=globalThis.MXUlt?.DADOS[cid];
  if(ult){
    document.getElementById('cs-det-ult').textContent='Ult: '+ult.nome;
    document.getElementById('cs-det-ult-desc').textContent=ult.resumo;
    document.getElementById('cs-det-ult-icone').innerHTML=globalThis.VigilIcons?.svg(ult.icone,24)||'';
  }

  const ordem=[['VIDA','vida'],['DANO','dano'],['VELOCIDADE','veloc'],['CRÍTICO','crit']];
  document.getElementById('cs-det-stats').innerHTML=ordem.map(([rotulo,chave])=>{
    const v=Math.max(0,Math.min(100,Number(def.stats[chave])||0));
    return `<div class="cs-atributo">
      <span class="cs-atributo-nome">${rotulo}</span>
      <div class="cs-atributo-trilho"><div class="cs-atributo-barra" data-valor="${v}"></div></div>
    </div>`;
  }).join('');

  // as barras nascem em zero e crescem: o valor e' percebido ao chegar
  const pintar=()=>aba.querySelectorAll('.cs-atributo-barra')
    .forEach(b=>{ b.style.width=b.dataset.valor+'%'; });
  if(semAnimarBarras) pintar(); else requestAnimationFrame(()=>requestAnimationFrame(pintar));


}

function confirmCharSelect(){
  if(gameMode===2 && charSelectStep===1){
    charSelectStep=2;
    buildCharSelectUI(2);
  } else {
    beginGame();
  }
}

/* ══ MENUS: MODO DE JOGO e DIFICULDADE ══
   Eram uma tela so' com tudo empilhado. Agora sao duas, cada uma com um
   assunto, na mesma linguagem da tela de herois. */
