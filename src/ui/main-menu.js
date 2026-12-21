// MENUS — principal, modo de jogo, dificuldade e nível de ameaça.
/* Paletas das particulas. Saem das cores dominantes de cada arte, para
   as motas parecerem poeira DAQUELA cena e nao um efeito generico. */
const MN_PALETAS={
  modo:      ['#e8b45c','#ffd8a0','#c8894b'],
  easy:      ['#7fe3a0','#4fbf7a','#cdf5dc'],
  medium:    ['#f0c666','#e8a03c','#ffe4ae'],
  hard:      ['#ff7a5c','#e04030','#ffb6a0'],
  chefao:    ['#ff5533','#ff9a70','#b81f10'],
};

function mnParticulas(idCanvas,paleta){
  if(typeof MenuParticulas==='undefined')return;
  const cv=document.getElementById(idCanvas);
  if(cv)MenuParticulas.ligar(cv,paleta);
}

// No celular não há teclado: a dica diz como se joga ali, e a Aliança avisa que precisa de um.
const MN_TOQUE=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
const MODOS=[
  {id:1, nome:'Solitário', cor:'#c8a84b', icone:'solo',
   desc:'Um herói contra as hordas.', linhas:['1 jogador',MN_TOQUE?'Joystick na tela':'WASD + Mouse']},
  {id:2, nome:'Aliança', cor:'#7cc4ff', icone:'dupla',
   desc:'Dois heróis, cooperativo local.', linhas:['2 jogadores',MN_TOQUE?'Precisa de teclado':'WASD e Setas']},
];

const DIFICULDADES=[
  {id:'easy',   nome:'Aprendiz',  cor:'#5fdc82', icone:'broto',  fundo:'bg-dif-easy',
   desc:'Para quem está começando.', linhas:['+20% vida','+12% moedas']},
  {id:'medium', nome:'Guerreiro', cor:'#e8c860', icone:'espada', fundo:'bg-dif-medium',
   desc:'Equilíbrio perfeito.',      linhas:['Vida padrão','Moedas padrão']},
  {id:'hard',   nome:'Lendário',  cor:'#ff6a55', icone:'cranio', fundo:'bg-dif-hard',
   desc:'Apenas para os mais corajosos.', linhas:['−15% vida','−14% moedas']},
];

let difBgAtual='a';

/* ══ ICONES DOS MENUS ══
   SVG desenhado a mao, no lugar dos sprites de pixel art.

   Por que nao reaproveitei os do jogo: aqueles sao sprites do MUNDO —
   grade baixa, pensados para 16px dentro da partida. Ampliados no menu
   eles ficam serrilhados e brigam com a tipografia fina das telas novas.
   Estes sao vetoriais: traco de espessura constante, cantos arredondados,
   e escalam em qualquer tamanho.

   Todos usam currentColor, entao herdam a cor da classe/dificuldade do
   proprio cartao — nenhuma cor fica presa no desenho. */
const MN_ICONES={
  /* Solitario: uma silhueta. Cabeca solta do corpo para leitura rapida
     mesmo em 26px. */
  solo:`<circle cx="12" cy="7.2" r="3.1"/>
        <path d="M5.6 20.4c0-3.6 2.9-6 6.4-6s6.4 2.4 6.4 6"/>`,
  /* Alianca: duas silhuetas, a de tras menor e mais apagada — sugere
     dupla sem virar borrao. */
  dupla:`<circle cx="9" cy="7.6" r="2.8"/>
         <path d="M3.2 20.2c0-3.3 2.6-5.5 5.8-5.5s5.8 2.2 5.8 5.5"/>
         <circle cx="16.8" cy="8.4" r="2.2" opacity=".62"/>
         <path d="M14.4 20.2c0-2.6 1.6-4.4 4-4.4 1.5 0 2.7.7 3.4 1.9" opacity=".62"/>`,
  /* Aprendiz: broto. Curva do caule + duas folhas; nada de arvore
     detalhada, que some no tamanho pequeno. */
  broto:`<path d="M12 20.5V11"/>
         <path d="M12 12.6C12 8.9 9.2 6 5.6 6c0 3.7 2.8 6.6 6.4 6.6z"/>
         <path d="M12 14.4c0-3 2.3-5.4 5.3-5.4 0 3-2.4 5.4-5.3 5.4z"/>`,
  /* Guerreiro: espada na diagonal, com guarda e pomo. Diagonal porque
     na vertical some no meio do circulo. */
  espada:`<path d="M19.6 4.4 11 13"/>
          <path d="m17.4 3.1 3.5-.1-.1 3.5"/>
          <path d="m7.4 16.6 3.9-3.9 2.1 2.1-3.9 3.9z"/>
          <path d="m6.1 17.9 2.1 2.1"/>
          <path d="M4.6 19.4 3 21"/>`,
  /* Lendario: cranio geometrico. Duas orbitas e a mandibula sugerida por
     tres tracos — reconhecivel sem virar mancha escura. */
  cranio:`<path d="M12 3c-4.4 0-7.6 3.1-7.6 7.3 0 2.5 1.1 4.2 2.6 5.3v2.6c0 1 .8 1.8 1.8 1.8h6.4c1 0 1.8-.8 1.8-1.8v-2.6c1.5-1.1 2.6-2.8 2.6-5.3C19.6 6.1 16.4 3 12 3z"/>
          <circle cx="9.1" cy="10.6" r="1.9" fill="currentColor" stroke="none"/>
          <circle cx="14.9" cy="10.6" r="1.9" fill="currentColor" stroke="none"/>
          <path d="M10.4 20v-2.4M13.6 20v-2.4"/>`,
  /* ── Menu principal ── */
  /* Chama: contorno externo mais a lingua interna. Sem a interna vira uma
     gota generica no tamanho pequeno. */
  chama:`<path d="M12.4 2.8c.5 5.8 4.4 7.4 4.4 11.5 0 3-2.1 5.1-4.8 5.1s-4.8-1.9-4.8-4.6c0-1 .3-1.9.8-2.8.1 1.1.7 1.7 1.5 1.7.9 0 1.5-.6 1.5-1.6 0-.8-.5-1.6-.5-3 0-2.4 1.4-4.6 1.9-6.3z"/>
         <path d="M12.2 11.9c.9 1.4 1.9 2.2 1.9 3.5 0 1.2-.9 2-2.1 2s-2-.8-2-1.8c0-1.3 1.3-2 2.2-3.7z" opacity=".62"/>`,
  /* Tenda: triangulo externo e a porta em V. */
  tenda:`<path d="M12 3.4 20.9 20H3.1z"/>
         <path d="M12 3.4 8.6 20"/>
         <path d="m12 3.4 3.4 16.6"/>`,
  /* Livro aberto: duas paginas espelhadas com a lombada no meio. */
  livro:`<path d="M4 5h4.8c1.6 0 2.9 1 2.9 2.4V20c0-1.1-1.3-2-2.7-2H4z"/>
         <path d="M20 5h-4.8c-1.6 0-2.9 1-2.9 2.4V20c0-1.1 1.3-2 2.7-2H20z"/>`,
  /* Portal: arco de entrada com um segundo arco dentro — le' como
     "descer" mesmo em 20px, que e' o que a Dungeon e'. */
  portal:`<path d="M5.6 20.4V10.2a6.4 6.4 0 0 1 12.8 0v10.2"/>
          <path d="M3.4 20.4h17.2"/>
          <path d="M9.4 20.4v-5.8a2.6 2.6 0 0 1 5.2 0v5.8"/>`,
  /* Engrenagem: nucleo e oito dentes em traco. Dentes desenhados como
     linhas, nao como recortes, para nao virar mancha no tamanho pequeno. */
  engrenagem:`<circle cx="12" cy="12" r="3.1"/>
              <path d="M12 2.7v2.7M12 18.6v2.7M21.3 12h-2.7M5.4 12H2.7"/>
              <path d="m18.6 5.4-1.9 1.9M7.3 16.7l-1.9 1.9M18.6 18.6l-1.9-1.9M7.3 7.3 5.4 5.4"/>`,
  /* Saida: porta aberta a esquerda e a seta indo embora. */
  saida:`<path d="M14 3.6H5.8c-1 0-1.8.8-1.8 1.8v13.2c0 1 .8 1.8 1.8 1.8H14"/>
         <path d="M20 12H9.6"/>
         <path d="m16.8 8.6 3.4 3.4-3.4 3.4"/>`,
};

/* Devolve o SVG pronto. `tam` e' so' a caixa: o traco acompanha porque
   vector-effect mantem a espessura ao escalar. */
function mnIcone(nome,tam){
  const glyph=window.LunarArt?.icon(nome,tam);if(glyph)return glyph;
  const d=MN_ICONES[nome]||MN_ICONES.espada;
  return `<svg class="mn-svg" viewBox="0 0 24 24" width="${tam}" height="${tam}"
    fill="none" stroke="currentColor" stroke-width="1.6"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}

/* ══ MENU PRINCIPAL ══
   Os itens sao DADOS, nao HTML solto: o icone sai do mesmo conjunto
   vetorial das outras telas, o rotulo e a acao ficam lado a lado, e o
   estado "em foco" tem um dono so'.

   Por que o realce anda: a referencia mostra sempre um item aceso. Com
   realce so' no :hover, o menu ficava apagado ate' o mouse encostar —
   e no teclado, invisivel. Aqui o item apontado assume a moldura, e ao
   tirar o mouse ela volta para o primeiro. */
/* A acao e' uma funcao, nao um texto: a chamada so' acontece no clique,
   entao nao importa a ordem em que os modulos foram carregados. */
const MP_TODOS=[
  {rotulo:'Jogar',          icone:'chama',      acao:()=>openCampaignSetup()},
  {rotulo:'Modo Chefão',    icone:'cranio',     acao:()=>openBossRushMenu()},
  {rotulo:'Acampamento',    icone:'tenda',      acao:()=>CampV2.abrir()},
  {rotulo:'Códex de Arda',  icone:'livro',      acao:()=>openCollection()},
  {rotulo:'Dungeon',        icone:'portal',     acao:()=>startDungeonMode(), recurso:'dungeon'},
  {rotulo:'Configurações',  icone:'engrenagem', acao:()=>openSettings()},
  {rotulo:'Sair',           icone:'saida',      acao:()=>closeGame(), classe:'mp-sair'},
];

function mpRealcar(el){
  if(!el)return;
  const nav=document.getElementById('mp-menu');
  if(!nav)return;
  nav.querySelectorAll('.mp-item').forEach(i=>i.classList.toggle('mp-ativo',i===el));
}

function buildMainMenu(){
  const nav=document.getElementById('mp-menu');
  if(!nav)return;
  /* Item preso a um recurso desligado nem chega a ser desenhado — botao
     cinza que nao faz nada seria pior do que nao existir. */
  const MP_ITENS=MP_TODOS.filter(it=>!it.recurso||window.recursoLigado(it.recurso));
  nav.innerHTML=MP_ITENS.map((it,i)=>
    `<button type="button" class="mp-item ${it.classe||''}${i===0?' mp-ativo':''}">`
    + `<span class="mp-icone">${mnIcone(it.icone,20)}</span>`
    + `<span class="mp-rotulo">${it.rotulo}</span></button>`).join('');

  const itens=[...nav.querySelectorAll('.mp-item')];
  itens.forEach((el,i)=>{
    el.addEventListener('click',()=>MP_ITENS[i].acao());
    el.addEventListener('mouseenter',()=>mpRealcar(el));
    el.addEventListener('focus',()=>mpRealcar(el));
    // Setas percorrem a lista; e' o unico jeito de navegar sem mouse.
    el.addEventListener('keydown',e=>{
      if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
      e.preventDefault();
      const passo=e.key==='ArrowDown'?1:-1;
      itens[(i+passo+itens.length)%itens.length].focus();
    });
  });
  nav.addEventListener('mouseleave',()=>mpRealcar(itens[0]));
}

/* Fundo da tela de dificuldade: mesma tecnica da tela de herois, duas
   camadas que se cruzam para a troca nao piscar. */
function difTrocarFundo(arquivo){
  const a=document.getElementById('dif-bg-a'), b=document.getElementById('dif-bg-b');
  if(!a||!b)return;
  const entra=difBgAtual==='a'?b:a, sai=difBgAtual==='a'?a:b;
  const url=`assets/menu/${arquivo}.jpg`;
  const img=new Image();
  img.onload=()=>{
    entra.style.backgroundImage=`url("${url}")`;
    entra.classList.add('ativa'); sai.classList.remove('ativa');
    difBgAtual=difBgAtual==='a'?'b':'a';
  };
  img.src=url;
}

/* ── MODO DE JOGO ── */
function buildModeMenu(){
  const alvo=document.getElementById('mode-cards');
  if(!alvo)return;
  alvo.innerHTML=MODOS.map(m=>`
    <div class="mn-cartao" data-modo="${m.id}" style="--cc:${m.cor}" tabindex="0"
         role="option" aria-selected="false" aria-label="${m.nome}">
      <div class="mn-cartao-fundo" style="background-image:url('assets/menu/bg-modo-jogo.jpg')"></div>
      <div class="mn-cartao-veu"></div>
      <span class="mn-cartao-icone">${mnIcone(m.icone,26)}</span>
      <span class="mn-cartao-nome">${m.nome}</span>
      <p class="mn-cartao-desc">${m.desc}</p>
      <div class="mn-cartao-linhas">
        ${m.linhas.map((l,i)=>`<span class="mn-cartao-linha${i?' neutra':''}">${l}</span>`).join('')}
      </div>
    </div>`).join('');

  alvo.querySelectorAll('.mn-cartao').forEach(c=>{
    const escolher=()=>selectMode(Number(c.dataset.modo));
    c.addEventListener('click',()=>duploConfirmar(c,escolher,confirmarModo));
    c.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();escolher();} });
  });
  selectMode(_selMode||1);
  mnParticulas('part-mode-menu',MN_PALETAS.modo);
}

function selectMode(n){
  _selMode=n;
  document.querySelectorAll('#mode-cards .mn-cartao').forEach(c=>{
    const meu=Number(c.dataset.modo)===n;
    c.classList.toggle('selecionado',meu);
    c.setAttribute('aria-selected',meu?'true':'false');
  });
}

function confirmarModo(){
  gameMode=_selMode;
  showScreen('play-menu');
  buildDiffMenu();
}

function voltarAoModo(){
  showScreen('mode-menu');
  buildModeMenu();
}

/* ── DIFICULDADE ── */
function buildDiffMenu(){
  const alvo=document.getElementById('diff-cards');
  if(!alvo)return;
  alvo.innerHTML=DIFICULDADES.map(d=>`
    <div class="mn-cartao" data-dif="${d.id}" style="--cc:${d.cor}" tabindex="0"
         role="option" aria-selected="false" aria-label="${d.nome}">
      <div class="mn-cartao-fundo" style="background-image:url('assets/menu/${d.fundo}.jpg')"></div>
      <div class="mn-cartao-veu"></div>
      <span class="mn-cartao-icone">${mnIcone(d.icone,26)}</span>
      <span class="mn-cartao-nome">${d.nome}</span>
      <p class="mn-cartao-desc">${d.desc}</p>
      <div class="mn-cartao-linhas">
        ${d.linhas.map(l=>`<span class="mn-cartao-linha">${l}</span>`).join('')}
      </div>
    </div>`).join('');

  alvo.querySelectorAll('.mn-cartao').forEach(c=>{
    const escolher=()=>selectDiff(c.dataset.dif);
    c.addEventListener('click',()=>duploConfirmar(c,escolher,goCharSelect));
    c.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();escolher();} });
  });
  selectDiff(_selDiff||'medium');
}

function selectDiff(d){
  _selDiff=d;
  difficulty=d;
  document.querySelectorAll('#diff-cards .mn-cartao').forEach(c=>{
    const meu=c.dataset.dif===d;
    c.classList.toggle('selecionado',meu);
    c.setAttribute('aria-selected',meu?'true':'false');
  });
  const ficha=DIFICULDADES.find(x=>x.id===d);
  if(ficha)difTrocarFundo(ficha.fundo);
  // as motas acompanham a dificuldade: verde, dourado ou vermelho
  mnParticulas('part-play-menu',MN_PALETAS[d]||MN_PALETAS.medium);
  if(typeof MenuParticulas!=='undefined')MenuParticulas.pintar(MN_PALETAS[d]||MN_PALETAS.medium);
  if(typeof atualizarAmeaca==='function')atualizarAmeaca();
}

function atualizarAmeaca(){
  const bloco=document.getElementById('threat-block');
  const sistema=typeof BossModifierSystem!=='undefined'?BossModifierSystem:null;
  if(!bloco||!sistema)return;
  const permite=sistema.dificuldadePermite(_selDiff);
  bloco.style.display=permite?'':'none';
  if(!permite){_selThreat=0;return;}
  _selThreat=sistema.ajustarNivel(_selThreat,_selDiff);
  const teto=sistema.limitePara(_selDiff);
  const valor=document.getElementById('threat-value');if(valor)valor.textContent=_selThreat;
  const pips=document.getElementById('threat-pips');
  if(pips){pips.replaceChildren(...Array.from({length:teto},(_,i)=>{const pip=document.createElement('span');pip.className='threat-pip'+(i<_selThreat?' on':'');return pip;}));}
  const detalhe=document.getElementById('threat-detail');
  if(detalhe){
    const bonus=Math.round(((BossModifierData.CONFIG.BONUS_RECOMPENSA[_selThreat])||0)*100);
    detalhe.textContent=_selThreat===0?'Chefões se comportam normalmente.':`${_selThreat} modificador${_selThreat>1?'es':''} por chefão · +${bonus}% de moedas`;
  }
  const menos=document.getElementById('threat-minus'),mais=document.getElementById('threat-plus');
  if(menos)menos.disabled=_selThreat<=0;if(mais)mais.disabled=_selThreat>=teto;
}
function mudarAmeaca(delta){
  if(typeof BossModifierSystem==='undefined'||!BossModifierSystem.dificuldadePermite(_selDiff))return;
  _selThreat=BossModifierSystem.ajustarNivel(_selThreat+delta,_selDiff);atualizarAmeaca();
}
