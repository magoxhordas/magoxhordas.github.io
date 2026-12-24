/* Casa de Treino: o boneco que mede o dano por segundo e as cinco provas que liberam o último
   nível de cada habilidade. A arena usa o motor de verdade da partida (heróis, armas, pets e
   refeições valem), mas nada do que acontece aqui entra em recorde, conquista, contrato ou bolsa. */
(function(g){
'use strict';
const {sin,cos,PI,hypot,min,max,round:R,floor:F,random}=Math;
const B=g.CampBonds,dados=B.data;
const peca=(c,nome,x,y,q)=>g.CampValleyScene.sprite(c,nome,R(x),R(y),q);
const sorteia=l=>l[F(random()*l.length)];
const VIDA=8000,JANELA=5;                       // vida do boneco e segundos da média

/* ═══ As provas ═══ Uma por habilidade. `dicas` aparece na contagem; as falas são do Guerreiro,
   que leva tudo ao pé da letra. */
const PROVAS={
 vida:{nome:'Recreio dos Monstros',dica:'Fique de pé por 35 segundos no meio deles.',tempo:35,
  ganhou:['Você sobreviveu ao recreio. No meu tempo o recreio mordia mais, mas serve.','Trinta e cinco segundos de pé. Eu contei. Contei em voz alta, ninguém pediu.'],
  perdeu:['Você deitou. A prova era ficar em pé. Li duas vezes para ter certeza.','Os monstros perguntaram se você volta amanhã. Gostaram de você. Do gosto, no caso.']},
 dano:{nome:'Palha Voando',dica:'Desmanche 12 fardos em 40 segundos.',tempo:40,
  ganhou:['Doze fardos. A vaca da Dália vai chorar, mas a prova é sua.','Você venceu a palha. A palha não revidou, porém venceu.'],
  perdeu:['O tempo acabou e a palha continua sentada. Ela nem suou.','Bater com força. Com FORÇA. Você fez carinho nos fardos.']},
 passo:{nome:'Corrida dos Sinos',dica:'Toque os 12 sinos antes do tempo acabar.',tempo:0,
  ganhou:['Doze sinos. A vila inteira achou que era almoço. Brina está furiosa com você.','Rápido assim só vi o Arqueiro, quando alguém falou em cortar a franja dele.'],
  perdeu:['Uma tartaruga passou por você. Eu vi. Ela também viu. Ela riu.','Quando chegou ao último sino ele já tinha enferrujado.']},
 guarda:{nome:'Guerra de Almofada',dica:'Desvie das almofadas por 30 segundos. A quarta na cara encerra a aula.',tempo:30,
  ganhou:['Você apanhou pouco. Para esta vila, isso é quase nobreza.','Desviou das almofadas. O próximo passo é desviar das minhas histórias.'],
  perdeu:['Derrotado por uma almofada. Vou escrever isso no quadro. Com letra bonita.','Quatro almofadas na cara. Dorme bem, pelo menos?']},
 mente:{nome:'Runas do Merlin',dica:'Decore a ordem e pise nas runas. Três acertos de sequência vencem.',tempo:75,
  ganhou:['Acertou tudo. Merlin disse que foi sorte. Ele diz isso de todo mundo, menos dele.','Você decorou doze runas. Eu decorei o caminho de casa. Cada um com seu dom.'],
  perdeu:['Você pisou na runa errada com muita confiança. A confiança foi nota dez.','Merlin pediu para avisar que as runas são quatro. Quatro. Ele fez com os dedos.']}
};
const ERROS={guarda:4,mente:3},MIRA=.8;         // almofadas na cara, runas erradas e aviso da almofada
let ativo=false,modo='',J=null,hud=null,fimEl=null;
const pronta=id=>!!dados.provas[id];

/* ═══ Boneco e fardo ═══ */
let Boneco,Fardo,Bicho;
function classes(){
 if(Boneco)return;
 // Nunca cai: a vida volta a cada quadro e o que faltou é o dano daquele quadro.
 Boneco=class extends Enemy{
  constructor(x,y){
   super(x,y,1,'boneco');
   Object.assign(this,{casa:{x,y},radius:17,hp:VIDA,maxHp:VIDA,damage:0,speed:0,baseSpeed:0,golpe:-9,parado:true});
  }
  get dead(){return false}
  set dead(v){}
  update(dt){this.recolhe();campaignStatusEffects.updateEnemy(this,dt);NecromancerSystem.updateTargetEffects(this,dt);this.x=this.casa.x;this.y=this.casa.y}
  recolhe(){const d=VIDA-this.hp;if(d>0){this.golpe=MXWorld.elapsed;this.hp=VIDA;if(J?.soma)J.soma(d)}}
  _handleDeath(){}
  draw(t){
   const q=MXWorld.elapsed-this.golpe,k=max(0,1-q/.9),v=2*R(sin(q*17)*5*k),x=this.x,y=this.y+14;
   MXBodyFx.paint(this,ctx,t,c=>{peca(c,'boneco',x,y);peca(c,'boneco_corpo',x+v,y-20)},{lado:70,cima:112,baixo:26,pe:14});
   if(q<.4)for(let i=0;i<6;i++){const u=q*90,a=i*2.4;ctx.fillStyle=i%2?'#f0b648':'#fff0b0';ctx.fillRect(R(x+cos(a)*u),R(y-46+sin(a)*u*.5+u*u*.012),4,2)}
  }
 };
 Fardo=class extends Enemy{
  constructor(x,y,vida){
   super(x,y,1,'fardo');
   Object.assign(this,{casa:{x,y},radius:20,hp:vida,maxHp:vida,damage:0,speed:0,baseSpeed:0,parado:true});
  }
  update(dt){campaignStatusEffects.updateEnemy(this,dt);this.x=this.casa.x;this.y=this.casa.y}
  _handleDeath(){spawnParts(this.x,this.y-12,'#f3d077',22,120);spawnParts(this.x,this.y-12,'#b98230',12,80);Audio.reforged('hit');J.feitos++}
  draw(t){
   const k=this.hp/this.maxHp;
   MXBodyFx.paint(this,ctx,t,c=>peca(c,'fardo',this.x,this.y+14,k>.66?0:k>.33?1:2),{lado:52,cima:66,baixo:26,pe:14});
   if(k<1)drawHPBar(this.x,this.y-50,k,34);
  }
 };
 // Monstro de recreio: luta de verdade, mas não deixa moeda, item nem abate no Códex.
 Bicho=class extends Enemy{
  constructor(x,y,tipo){super(x,y,2,tipo);this.damage=J.dono.maxHp*.085;this.hp=this.maxHp=70;this._emergeUntil=MXWorld.elapsed+.43}
  _handleDeath(){spawnParts(this.x,this.y,'#ffdd9a',12,70)}
 };
}
// Um ponto livre a certa distância do herói, dentro da arena.
function perto(de,r0,r1,m=70){
 for(let i=0;i<40;i++){
  const a=random()*2*PI,r=r0+random()*(r1-r0),p={x:de.x+cos(a)*r,y:de.y+sin(a)*r*.8},q=MXWorld.confine(p,m);
  if(hypot(q.x-p.x,q.y-p.y)<8&&!enemies.some(e=>!e.dead&&hypot(e.x-q.x,e.y-q.y)<64))return q;
 }
 return MXWorld.confine({x:de.x+r0*(random()<.5?-1:1),y:de.y+(random()-.5)*r0},m);
}

/* ═══ Regras de cada prova ═══ comeca() monta, passo(dt) devolve true/false ao terminar. */
const REGRA={
 vida:{
  comeca(){J.prox=0},
  passo(dt){
   J.prox-=dt;
   if(J.prox<=0&&enemies.length<9){
    J.prox=max(.55,1.25-(35-J.resta)*.022);
    const p=perto(J.dono,250,330);enemies.push(new Bicho(p.x,p.y,sorteia(['runner_goblin','runner_goblin','hungry_wolf','shield_orc','archer_skeleton'])));
   }
   if(J.resta<=0)return true;
  },
  placar:()=>['fique de pé',max(0,Math.ceil(J.resta))+' s']
 },
 dano:{
  comeca(){J.feitos=0;J.postos=0},
  passo(){
   while(J.postos<12&&enemies.length<4){const longe=max(120,J.dono.range*.78),p=perto(J.dono,longe,longe+140);enemies.push(new Fardo(p.x,p.y,98));J.postos++}
   if(J.feitos>=12)return true;
   if(J.resta<=0)return false;
  },
  placar:()=>['fardos',J.feitos+' / 12']
 },
 passo:{
  comeca(){
   // O caminho é sorteado, mas o tempo acompanha a distância e o passo de cada classe sem treino.
   J.sinos=[];let de=J.dono,soma=0;
   for(let i=0;i<12;i++){const p=perto(de,190,300);soma+=hypot(p.x-de.x,p.y-de.y);J.sinos.push({...p,tocou:-9});de=p}
   J.resta=J.total=soma/(CLASS_DEFS[J.dono.classId].baseSpd||130)*.98+3.2;J.feitos=0;
  },
  passo(){
   const s=J.sinos[J.feitos],p=J.dono;
   if(s&&hypot(p.x-s.x,(p.y-s.y)*1.2)<40){s.tocou=MXWorld.elapsed;J.feitos++;Audio.reforged(J.feitos===12?'bless':'coin');spawnParts(s.x,s.y-40,'#ffe08a',8,60)}
   if(J.feitos>=12)return true;
   if(J.resta<=0)return false;
  },
  placar:()=>['sinos',J.feitos+' / 12']
 },
 guarda:{
  comeca(){J.voo=[];J.prox=.4;J.erros=0;J.serie=0},
  passo(dt){
   const p=J.dono,k=1-J.resta/30;
   J.prox-=dt;
   if(J.prox<=0){
    J.prox=1.35-.45*k;J.serie++;
    const a=random()*2*PI,lanca=(ang,dx=0)=>{
     const de={x:p.x+cos(ang)*330,y:p.y+sin(ang)*270},ate={x:p.x+dx,y:p.y},m=hypot(ate.x-de.x,ate.y-de.y)||1;
     J.voo.push({x:de.x,y:de.y,ux:(ate.x-de.x)/m,uy:(ate.y-de.y)/m,mira:MIRA,anda:0,q:F(random()*4)});
    };
    if(J.serie%5===0)for(let i=0;i<4;i++)lanca(a+i*PI*2/5);        // roda com uma saída
    else if(J.serie%3===0)for(const d of [-90,0,90])lanca(a,d);    // leque
    else{lanca(a);if(k>.55)lanca(a+1.9)}
   }
   for(const b of J.voo){
    if(b.mira>0){b.mira-=dt;continue}
    const v=405*dt;b.x+=b.ux*v;b.y+=b.uy*v;b.anda+=v;
    if(b.anda>720)b.fim=true;
    else if(hypot(b.x-p.x,b.y-(p.y-10))<22){
     if(p.inv)continue;
     b.fim=true;J.erros++;p.inv=true;p.invT=900;p._rvHurt=.16;
     spawnParts(p.x,p.y-14,'#fff6dc',18,90);triggerScreenShake(4,160);Audio.reforged('hit');
     spawnLevelUpNotice(p.x,p.y-46,sorteia(['POF!','NA CARA!','PENAS!']),p.idx);
    }
   }
   J.voo=J.voo.filter(b=>!b.fim);
   if(J.erros>=ERROS.guarda)return false;
   if(J.resta<=0)return true;
  },
  placar:()=>['na cara',J.erros+' / '+ERROS.guarda]
 },
 mente:{
  comeca(){
   const {x,y}=J.dono;J.erros=0;J.rodada=0;J.lajes=[[0,-104],[136,0],[0,104],[-136,0]].map(([a,b],n)=>({n,x:x+a,y:y+b,luz:0}));this.nova();
  },
  nova(){
   J.ordem=[];for(let i=0;i<3+J.rodada;i++){let n;do n=F(random()*4);while(n===J.ordem.at(-1));J.ordem.push(n)}
   this.mostra();
  },
  mostra(){J.vendo=0;J.rel=.7;J.dado=0;J.sobre=-1},
  passo(dt){
   const p=J.dono;
   for(const l of J.lajes)l.luz=max(0,l.luz-dt);
   if(J.vendo<J.ordem.length){
    J.rel-=dt;
    if(J.rel<=0){const n=J.ordem[J.vendo++];J.lajes[n].luz=.5;J.rel=J.vendo<J.ordem.length?.72:.6;Audio.reforged('coin')}
    J.sobre=J.lajes.findIndex(l=>hypot(p.x-l.x,(p.y-l.y)*1.35)<33); // quem já está em cima precisa sair e voltar
   }else{
    const i=J.lajes.findIndex(l=>hypot(p.x-l.x,(p.y+8-l.y)*1.35)<33);
    if(i!==J.sobre){
     J.sobre=i;
     if(i>=0){
      J.lajes[i].luz=.45;
      if(i===J.ordem[J.dado]){
       Audio.reforged('select');spawnParts(J.lajes[i].x,J.lajes[i].y,'#c8f2ff',7,46);
       if(++J.dado===J.ordem.length){if(++J.rodada===3)return true;Audio.reforged('bless');spawnLevelUpNotice(p.x,p.y-48,'CERTO!',p.idx);this.nova();J.rel=1.1}
      }else{J.erros++;triggerScreenShake(4,160);Audio.reforged('back');spawnLevelUpNotice(p.x,p.y-48,'RUNA ERRADA',p.idx);if(J.erros<ERROS.mente){this.mostra();J.rel=1.1}}
     }
    }
   }
   if(J.erros>=ERROS.mente||J.resta<=0)return false;
  },
  placar:()=>[J.vendo<J.ordem.length?'olhe a ordem':'sua vez','rodada '+min(3,J.rodada+1)+' / 3 · erros '+J.erros+' / '+ERROS.mente]
 }
};

/* ═══ Boneco: medidor ═══ */
const chave=()=>[J.dono.classId,J.arma||'punho',J.arma?J.raro:'common'].join(':');
const armas=()=>Object.keys(WEAPON_DEFS).filter(id=>WEAPON_DEFS[id].classId===J.dono.classId);
function zera(){Object.assign(J,{lista:[],soma5:0,total:0,maior:0,desde:0,ultimo:-9})}
function troca(){
 weaponSlots=[J.arma?{type:J.arma,rarity:J.raro,timer:0,attackCount:0,hitCount:0,damageDone:0}:null,null,null];
 updateWeaponUI();projs=projs.filter(p=>!p.owner);firePatches=[];zera();
}
function turma(){
 const {x,y}=J.centro;
 enemies=(J.quantos===1?[[0,0]]:[[0,0],[-96,22],[96,22],[-54,-76],[54,-76]]).map(([a,b])=>new Boneco(x+a,y+b));zera();
}
const boneco={
 comeca(){
  J.centro=MXWorld.confine({x:J.dono.x,y:J.dono.y-104},90);J.arma='';J.raro='common';J.quantos=1;
  J.soma=d=>{const t=MXWorld.elapsed;if(t-J.ultimo>4)zera(),J.desde=t;J.lista.push([t,d]);J.soma5+=d;J.total+=d;J.maior=max(J.maior,d);J.ultimo=t};
  turma();troca();
 },
 passo(){
  const t=MXWorld.elapsed;
  while(J.lista.length&&t-J.lista[0][0]>JANELA)J.soma5-=J.lista.shift()[1];
  J.dps=J.lista.length?max(0,J.soma5)/min(JANELA,max(1,t-J.desde)):0;
  if(t-J.desde>=JANELA&&J.dps>(dados.boneco[chave()]||0)){dados.boneco[chave()]=R(J.dps);J.novo=true}
 }
};

/* ═══ Painel ═══ */
const el=(tag,classe,texto='')=>{const e=document.createElement(tag);e.className=classe;e.textContent=texto;return e};
const botao=(texto,fn,classe='')=>{const b=el('button','tr-bot '+classe,texto);b.type='button';b.onclick=()=>{b.blur();fn(b)};return b};
function monta(){
 hud?.remove();hud=el('section','treino-hud');hud.id='treino-hud';
 const quadro=el('div','tr-quadro vk-panel'),b=el('div','tr-botoes');
 if(modo==='boneco'){
  quadro.innerHTML='<small>DANO POR SEG.</small><strong class="tr-dps">0</strong><dl><dt>Recorde</dt><dd class="tr-rec">0</dd><dt>Maior</dt><dd class="tr-maior">0</dd><dt>Total</dt><dd class="tr-total">0</dd></dl>';
  const nome=()=>'Arma: '+(J.arma?WEAPON_DEFS[J.arma].name:'nenhuma'),raro=()=>J.arma?RARITY_NAMES[J.raro]:'—';
  const corRaro=()=>{r.style.color=J.arma?RARITY_COLORS[J.raro]:'';r.disabled=!J.arma};
  const a=botao(nome(),()=>{const l=['',...armas()];J.arma=l[(l.indexOf(J.arma)+1)%l.length];troca();a.textContent=nome();r.textContent=raro();corRaro()},'tr-arma');
  const r=botao(raro(),()=>{J.raro=RARITIES[(RARITIES.indexOf(J.raro)+1)%RARITIES.length];troca();r.textContent=raro();corRaro()},'tr-raro');corRaro();
  b.append(a,r,botao('1 alvo',k=>{J.quantos=J.quantos===1?5:1;turma();k.textContent=J.quantos===1?'1 alvo':'5 alvos'},'tr-turma'),botao('Zerar',zera,'tr-zera'));
 }else quadro.innerHTML='<small>'+PROVAS[modo].nome.toUpperCase()+'</small><strong class="tr-placar"></strong><span class="tr-oque"></span><div class="tr-tempo"><i></i></div>';
 b.append(botao('Sair',()=>sair(true),'tr-sair'));
 const conta=el('div','tr-conta');conta.hidden=modo==='boneco';
 if(modo!=='boneco')conta.append(el('b','','3'),el('p','',PROVAS[modo].dica));
 hud.append(quadro,b,conta);document.getElementById('vg-hud').append(hud);
}
const poe=(q,v)=>{const e=hud.querySelector(q);if(e&&e.textContent!==v)e.textContent=v};
function painel(){
 if(modo==='boneco'){
  poe('.tr-dps',J.dps.toFixed(J.dps<100?1:0).replace('.',','));poe('.tr-maior',String(R(J.maior)));poe('.tr-total',R(J.total).toLocaleString('pt-BR'));
  poe('.tr-rec',String(dados.boneco[chave()]||0));hud.classList.toggle('novo',!!J.novo);
  return;
 }
 const conta=hud.querySelector('.tr-conta'),n=J.conta>0?String(Math.ceil(J.conta)):'';
 if(!conta.hidden){poe('.tr-conta b',n||'JÁ!');if(J.conta<-.6)conta.hidden=true}
 const [oque,valor]=REGRA[modo].placar();poe('.tr-placar',valor);poe('.tr-oque',oque);
 const barra=hud.querySelector('.tr-tempo i'),w=(max(0,J.resta/J.total)*100).toFixed(1)+'%';if(barra.style.width!==w)barra.style.width=w;
 hud.classList.toggle('acaba',J.resta<8&&J.conta<=0);
}

/* ═══ Entrar, terminar e sair ═══ */
function entra(qual='boneco'){
 if(qual!=='boneco'&&!PROVAS[qual])return false;
 classes();fimEl?.remove();
 if(ativo)limpa();
 ativo=true;modo=qual;
 CampV2.S.voltarAoFechar=false;CampV2.pausar();hideAllScreens();
 document.getElementById('camp2-screen').style.display='none';
 cleanupCampaignRuntime('treino');
 // Mesmas regras do duelo do Modo Chefão: sem ondas, moedas nem objetos soltos no mapa.
 bossRushMode=true;bossRushQueue=[{id:'treino',name:'Casa de Treino',arena:'forest'}];bossRushCurrent=1;bossRushPendingAt=0;
 _selMode=1;_selDiff='medium';
 document.body.classList.add('em-treino');
 rotuloDaPausa('Sair do treino');
 beginGame();
 waveTimer=999999;waveAnnounce=0;
 player._revivesLeft=0;
 player.x=MXWorld.w/2;player.y=(MXWorld.bounds.t+MXWorld.bounds.b)/2+20;
 for(const p of [currentPet,currentPet2])if(p)Object.assign(p,{x:player.x+44*p.lado,y:player.y+14});
 J={dono:player,conta:modo==='boneco'?0:3,resta:PROVAS[modo]?.tempo||1,total:PROVAS[modo]?.tempo||1,dps:0};
 (REGRA[modo]||boneco).comeca();monta();painel();
 return true;
}
function rotuloDaPausa(texto){
 const b=document.querySelector('#pause-menu button[onclick="goMainMenu()"] .pixel-btn-content');if(b)b.lastChild.textContent=' '+texto;
}
function tick(dt){
 if(!ativo||!J||J.fim)return;
 player.x=MXWorld.confine(player,20).x;
 if(modo==='boneco'){boneco.passo(dt);painel();return}
 J.conta-=dt;
 if(J.conta<=0){J.resta-=dt;const r=REGRA[modo].passo(dt);if(r!==undefined||J.caiu)return acaba(!J.caiu&&r===true)}
 painel();
}
// O herói não morre no treino: a queda só encerra a prova.
function salva(p){
 if(!ativo||p!==player)return false;
 p.hp=p.maxHp;p.inv=true;p.invT=1200;if(J)J.caiu=modo!=='boneco';
 return true;
}
function acaba(ganhou){
 J.fim=true;state='endwave';                      // o laço para no último quadro
 const p=PROVAS[modo],skill=B.skills.find(s=>s[0]===modo),nova=ganhou&&!pronta(modo);
 if(ganhou){dados.provas[modo]=true;B.save()}
 Audio.reforged(ganhou?'level':'back');
 fimEl?.remove();fimEl=el('div','treino-fim');fimEl.id='treino-fim';fimEl.setAttribute('role','dialog');fimEl.setAttribute('aria-label',p.nome);
 const cartao=el('div','tr-cartao vk-panel'),fala=el('div','tr-fala'),rosto=document.createElement('img');
 rosto.src='assets/heroes/warrior/icon.png';rosto.alt='';fala.append(rosto,el('p','','“'+sorteia(ganhou?p.ganhou:p.perdeu)+'”'));
 const bs=el('div','tr-fim-botoes');
 bs.append(ganhou?botao('Voltar à Casa de Treino',()=>sair(true),'forte'):botao('Tentar de novo',()=>entra(modo),'forte'));
 if(!ganhou)bs.append(botao('Voltar',()=>sair(true)));
 cartao.append(el('small','',skill[1].toUpperCase()),el('h3','',ganhou?'Prova vencida!':'Não foi desta vez'),fala,
  el('p','tr-saldo',nova?'O nível 5 de '+skill[1]+' está liberado para treinar.':ganhou?'Você já tinha vencido esta prova. Bonito mesmo assim.':'O nível 5 de '+skill[1]+' continua esperando.'),bs);
 fimEl.append(cartao);document.body.append(fimEl);bs.firstChild.focus({preventScroll:true});
}
function limpa(){
 if(raf){cancelAnimationFrame(raf);raf=null}
 fimEl?.remove();fimEl=null;hud?.remove();hud=null;J=null;
 CampProgressionSystem.endRun([player,player2]);runCookingBuffs=[];
 cleanupCampaignRuntime('treino');RunStats.discard();
 enemies=[];projs=[];coins=[];parts=[];meleeAnims=[];firePatches=[];structures=[];levelNotices=[];
 currentPet=currentPet2=duplaDePets=null;
}
function sair(abrePainel=false){
 if(!ativo)return false;
 const veio=modo;limpa();B.save();
 ativo=false;modo='';
 resetBossRushState(false);
 document.body.classList.remove('em-treino','campaign-hud-active','campaign-coop-active');
 rotuloDaPausa('Menu Principal');
 state='menu';CampV2.abrir(false);
 if(abrePainel)CampV2.village.ui.training(veio==='boneco'?'':undefined);
 return true;
}

/* ═══ Desenho ═══ */
function chao(c,t){
 if(!ativo||!J)return;
 if(modo==='mente')for(const l of J.lajes)peca(c,'laje'+l.n,l.x,l.y,l.luz>0?1:0);
 if(modo==='guarda')for(const b of J.voo){
  if(b.mira<=0)continue;
  const k=1-b.mira/MIRA;c.fillStyle=k>.7?'#ffe08a':'#e0685c';
  for(let r=0;r<620*min(1,k*1.8);r+=22)c.fillRect(R(b.x+b.ux*r)-4,R(b.y+b.uy*r)-2,8,4);
 }
}
const ents=(c,t)=>!ativo||modo!=='passo'||!J?[]:J.sinos.map((s,i)=>({s,i})).filter(({s,i})=>i===J.feitos||MXWorld.elapsed-s.tocou<1).map(({s,i})=>({y:s.y,fn(){
 const q=MXWorld.elapsed-s.tocou,bate=q<1;
 c.save();if(bate)c.globalAlpha=min(1,(1-q)*2);
 peca(c,'sino',s.x,s.y+6,bate?1+(F(q*12)&1):F(t/420)%8===0?1:0);c.restore();
}}));
function ar(c,t){
 if(!ativo||!J)return;
 if(modo==='guarda')for(const b of J.voo)if(b.mira<=0)peca(c,'almofada',b.x,b.y,(b.q+F(t/70))%4);
 // Seta de pixel que aponta o próximo sino.
 const s=modo==='passo'&&J.sinos[J.feitos];
 if(s){
  const p=J.dono,d=hypot(s.x-p.x,s.y-p.y);if(d<90)return;
  const a=Math.atan2(s.y-p.y,s.x-p.x),r=46+3*sin(t/110),x=p.x+cos(a)*r,y=p.y-8+sin(a)*r;
  for(const [cor,m] of [['#0d0a1a',2],['#ffe08a',0]]){c.fillStyle=cor;for(let i=0;i<5;i++)for(const l of [-1,1]){const u=-i*3,v=l*i*3;c.fillRect(R(x+cos(a)*u-sin(a)*v)-2-m,R(y+sin(a)*u+cos(a)*v)-2-m,4+2*m,4+2*m)}}
 }
}
g.MXTreino={PROVAS,entra,sair,tick,salva,chao,ar,ents,pronta,
 get ativo(){return ativo},get modo(){return modo},get jogo(){return J},
 recorde:classe=>dados.boneco[classe+':punho:common']||0};
})(window);
