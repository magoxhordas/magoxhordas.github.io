/* As ults: um golpe grande por herói, carregado na luta e solto numa tecla (R, trocável em Controles).
     como se ganha   derrubar inimigos, ferir chefes, aguentar pancada e esquivar no último instante.
                     A carga entra aos poucos (ganho.teto por segundo): ninguém enche a barra num instante.
     quanto dói      a força é medida em segundos do dano que o herói já tem (golpe básico + armas), então
                     ela cresce com a partida. Em chefe há um limite por uso, contado na vida dele.
     entre ondas     a carga fica guardada. Ult interrompida pelo fim da onda devolve o que faltava.
   O desenho e a cena moram em ult-cena.js; as peças, em ults-atlas.js; as poses, na folha de cada herói. */
(function(g){
'use strict';
const {atan2,hypot,min,max,floor:F,round:R,abs,sin,cos,PI}=Math,TAU=PI*2;
const CFG=Object.freeze({
 ganho:Object.freeze({
  inicio:25,        // a campanha já começa com um pedaço, para a primeira sair cedo
  onda:34,          // limpar uma onda inteira rende perto disso, em qualquer altura da partida
  elite:2.4,        // quanto um elite vale a mais
  chefe:55,         // a vida toda de um chefe
  apanha:20,        // perder uma barra de vida inteira
  esquiva:3,        // esquiva no instante do golpe
  teto:1.9,         // % por segundo: 53 s, no mínimo, para encher
  folga:16,         // o que fica na fila esperando a vez
  duelo:45,         // Modo Chefão: não há horda, então já começa com um pedaço
  treino:14,        // % por segundo no treino da vila
 }),
 devolve:70,        // ult cortada no começo pelo fim da onda devolve até isto
 folego:750,        // ms sem levar dano quando a cena acaba
 piso:.22,          // cada golpe tira ao menos isto da vida de um inimigo comum
 forca:Object.freeze({mage:1,warrior:1,archer:1,viking:1,necromancer:1.3}), // o Necromante bate por meio do exército
 warrior:Object.freeze({ondas:3,intervalo:520,linhas:10,passo:46,saida:52,abre:.6,ritmo:74,cai:160,dano:1.6,queima:.3,queimaMs:2200,chefe:.08,empurra:30}),
 viking:Object.freeze({dura:12000,tamanho:1.5,vida:.5,defesa:.22,critico:.25,pressa:.5}),
 mage:Object.freeze({voo:640,segue:300,raio:205,dano:6.4,borda:.65,chefe:.08,congela:.45,minimo:3,maximo:8,gelo:2600,lento:.45,lentoMs:3000,geada:3400}),
 archer:Object.freeze({tiros:3,intervalo:560,largo:27,ritmo:2000,dano:2.3,chefe:.09,rastro:620,empurra:22}),
 necromancer:Object.freeze({dura:10000,anda:138,alcance:120,espera:1300,golpe:760,acerta:.5,raio:128,dano:1.35,chefe:.1,some:650}),
});
const DADOS=Object.freeze({
 warrior:Object.freeze({nome:'Maré de Espadas',icone:'ult_warrior',cor:'#ff9a3c',luz:'#fff1b8',resumo:'Três ondas de espadas em chamas avançam pela horda.',
  falas:['Uma espada eu empresto. O resto é brinde.','Fila única! Tem lâmina para todo mundo.','Vai chover aço. Quem esqueceu o guarda-chuva?','Mamãe mandou dividir. Estou dividindo vocês.']}),
 viking:Object.freeze({nome:'Sangue de Gigante',icone:'ult_viking',cor:'#ff6a4d',luz:'#ffe0b0',resumo:'Por 12 segundos ele cresce: mais vida, defesa, crítico e velocidade de ataque.',
  falas:['Eu avisei que comi tudo no café!','Eu cresci. Vocês continuam umas porcarias.','Agora é o teto que tem medo de mim!','Vem cá, petisco!']}),
 mage:Object.freeze({nome:'Inverno Inteiro',icone:'ult_mage',cor:'#6cc8f2',luz:'#e8fbff',resumo:'Uma bola de gelo gigante cai na horda e congela parte dela.',
  falas:['Trouxe o gelo. A bebida são vocês.','Esfriem a cabeça. E o resto também.','Previsão do tempo: azar.','Aprendi isto com a minha sogra.']}),
 archer:Object.freeze({nome:'Três Ventanias',icone:'ult_archer',cor:'#93d37e',luz:'#f6ffd0',resumo:'Três flechas de vento atravessam a arena e tudo o que estiver na linha.',
  falas:['Bastava uma flecha, mas você é feio demais.','Ninguém se mexe. Mentira, tanto faz.','Eu só erro na escolha dos inimigos.','O vento mandou um recado: tchau.']}),
 necromancer:Object.freeze({nome:'Último Derrotado',icone:'ult_necromancer',cor:'#6feb49',luz:'#eaffd0',resumo:'O último chefe que você matou levanta e luta do seu lado.',
  falas:['Levanta, {nome}. Hora extra, e sem pagamento.','{nome}, você perdeu para mim. Agora trabalha para mim.','Morrer não é desculpa para faltar, {nome}.','Olha quem voltou: {nome}. Ainda com cara de derrota.']}),
});
/* Quem o Necromante sabe levantar. esc e dy acertam o tamanho e o chão do retrato de cada um. */
/* O Verme Devorador e a Hidra ficam de fora: são grandes demais para lutar ao lado do herói.
   Quem mata um deles continua com o chefe anterior. */
const CHEFES=Object.freeze({
 boss_skel_king:{nome:'Rei Cadáver'},boss_aracne:{nome:'Aracne'},boss_frost:{nome:'Gigante de Gelo'},boss_balrog:{nome:'Balrog'},
 boss_medusa:{nome:'Medusa'},boss_brute:{nome:'Brutamontes'},hunter_spider:{nome:'Aranha Caçadora'},boss_white_wolf:{nome:'Lobo Branco'},
 boss_dune_breaker:{nome:'Quebra-Dunas'},boss_borralho:{nome:'Borralho'},boss_kraken:{nome:'Kraken'},boss_chimera:{nome:'Quimera'},
 ignis:{nome:'Cérbero'},zefiro:{nome:'Roc'},aurora:{nome:'Loba do Inverno'},umbra:{nome:'Pantera'},aegis:{nome:'Leão Solar'},
 boss_orc:{nome:'Capitão Orc'},
 guarda:{nome:'Cavaleiro Sem Cova'},   // enquanto nenhum chefe caiu
});
const CHAVE='mvh_ultimo_chefe';
let fx=[],vistos=new WeakMap(),cacada=null,ultimo;

const novo=()=>({carga:0,fila:0,usos:0,pronta:0});
const de=p=>p._ult||(p._ult=novo());
const herois=()=>[player,gameMode===2?player2:null].filter(p=>p&&!p.dead);
const treino=()=>!!g.MXTreino?.ativo;
const chefe=e=>CampProgressionSystem.isBoss(e)||!!e.type?.startsWith?.('boss')||e.kind==='hunter_spider'||e===petBoss;
const elite=e=>CampProgressionSystem.isElite(e);
const vivo=e=>e&&!e.dead&&e.hp>0;
const usando=p=>fx.some(o=>o.p===p&&o.ocupa)||g.MXUltCena?.de(p);

/* ── Carga ── */
function ganha(p,v){
 if(!p||p.dead||!(v>0)||usando(p))return;
 const s=de(p);if(s.carga<100)s.fila=min(CFG.ganho.folga,s.fila+v);
}
/* Quantos inimigos a onda costuma soltar: assim um abate vale parecido na onda 2 e na 32. */
function daOnda(){
 const d=DIFF[difficulty]||DIFF.medium,lote=min(d.spawnBatchMax||2,1+F(max(0,wave-1)/(d.spawnBatchEvery||9)));
 return max(6,d.waveLen/max(500,spawnInt||d.spawnBase)*lote);
}
function abateu(e,p){
 if(!p||e._porUlt)return;
 const v=min(4.5,CFG.ganho.onda/daOnda())*max(.7,min(1.6,Math.sqrt((e.xpVal||8)/8)));
 ganha(p,v*(elite(e)?CFG.ganho.elite:1));
}
const apanhou=(p,parte)=>ganha(p,CFG.ganho.apanha*max(0,min(1,parte)));
function esquivou(p){if(p._ultEsquiva===p._rvDash&&p._rvDash!==undefined)return;p._ultEsquiva=p._rvDash;ganha(p,CFG.ganho.esquiva)}
const chefes=()=>[bossMajor,bossOrc,bossSkel,bossSpider,petBoss&&!petBoss.tamed?petBoss:null,campaignObjectives.getBossTarget?.()].filter(Boolean);
/* Chefe rende pela vida que perde, para quem bateu por último. Curar ou trocar de fase não tira nada. */
function olhaChefes(){
 for(const b of chefes()){
  const antes=vistos.get(b),hp=max(0,Number(b.hp)||0);vistos.set(b,hp);
  if(antes>hp&&b.maxHp>0&&!b._porUltAgora)ganha(b._lastDamageOwner||herois()[0],CFG.ganho.chefe*min(1,(antes-hp)/b.maxHp));
  b._porUltAgora=false;
 }
 const c=campaignObjectives.getBossTarget?.();
 if(c)cacada=c;else if(cacada){if(!(cacada.hp>0))caiu('hunter_spider');cacada=null}
}
/* Aviso curto em cima do herói, com a tecla de quem joga no teclado. */
function avisa(p){
 const toque=g.document?.body?.classList?.contains('mobile-gameplay-active'),tecla=toque?'':g.GameSettings?.teclaDe?.(p.idx?'ult2':'ult');
 spawnLevelUpNotice(p.x,p.y-48,'ULT PRONTA'+(tecla?' · '+tecla:''),p.idx||0);
}
const pronta=p=>!!p&&!p.dead&&de(p).carga>=100&&!usando(p);

/* ── O último chefe que caiu ── fica guardado entre partidas. */
function caiu(id){if(!CHEFES[id]||id==='guarda')return;ultimo=id;g.SaveSystem?.writeText?.(CHAVE,id)}
/* Quem já jogava antes das ults: vale o último chefe do caminho até a maior onda que a pessoa alcançou. */
function antigo(){
 const ate=g.SaveSystem?.readNumber?.('mvh_max_wave',0)||0,l=(g.MagoCampaignBossData?.BOSS_RUSH_LIST||[]).filter(b=>b.wave<ate).sort((a,b)=>b.wave-a.wave);
 return l.map(b=>b.id==='skeleton_king'?'boss_skel_king':CHEFES[b.id]?b.id:'boss_'+b.id).find(id=>CHEFES[id])||'guarda';
}
function ultimoChefe(){
 if(ultimo===undefined){const v=g.SaveSystem?.readText?.(CHAVE,'');ultimo=CHEFES[v]?v:antigo()}
 return ultimo;
}

/* ── Força ── o dano por segundo do herói, contando as armas dele. */
function poder(p){
 const pressa=1+max(0,getCampaignShopAttackSpeedBonus(p)||0);
 let v=p.dmg*(1+min(3,p.multiShot||0)*.6)*1000/max(120,p.atkCd/pressa);
 for(const w of (p.idx?weaponSlots2:weaponSlots)||[]){
  const d=w&&WEAPON_DEFS[w.type];if(d&&d.classId===p.classId)v+=campaignWeaponDamage(d,w.rarity)*1000/campaignWeaponCooldown(d,w.rarity)*pressa;
 }
 return v*(CFG.forca[p.classId]||1);
}
/* Um golpe da ult. `conta` guarda quanto cada chefe já levou neste uso. */
function fere(o,e,dano,ang,mostra=true){
 if(!vivo(e)||e.damageable===false||typeof e.takeDmg!=='function')return 0;
 const p=o.p,grande=chefe(e);
 if(!grande&&!e.objectiveTarget)dano=max(dano,(e.maxHp||0)*CFG.piso*(elite(e)?.5:1));
 dano=applyCardCrit(p,dano,e);
 if(grande){const ja=o.conta.get(e)||0;dano=min(dano,e.maxHp*CFG[p.classId].chefe-ja);if(dano<1)return 0;o.conta.set(e,ja+dano)}
 const antes=e.hp;
 e._lastDamageOwner=p;e._lastDamageSource=p.classId==='necromancer'?'summon':'direct';e._runStatsAttackEventId=o.evento;e._porUlt=true;
 e.takeDmg(max(1,R(dano)));e._porUlt=false;e._porUltAgora=true;
 const tirou=max(0,antes-(Number(e.hp)||0));
 g.RunStats?.recordDamage({playerIndex:p.idx||0,hpBefore:antes,hpAfter:Number(e.hp)||0,amount:dano,sourceType:'ability',sourceId:'ult',sourceName:DADOS[p.classId].nome,targetType:grande?'boss':e.type||'enemy',attackEventId:o.evento});
 if(mostra)emitCampaignCombatImpact(p,e,null,tirou,o.evento,ang);
 return tirou;
}
function empurra(e,ang,forca){
 if(chefe(e)||e.objectiveTarget||!forca||!vivo(e))return;
 if(g.MXDevorador)g.MXDevorador.lanca(e,cos(ang)*forca,sin(ang)*forca,170,false);
}
const alvos=()=>allTargets(enemies).filter(e=>vivo(e)&&e.damageable!==false&&!(e._emergeUntil>MXWorld.elapsed));
const peso=e=>chefe(e)?5:elite(e)?2:1;
const giro=(a,b)=>{let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return abs(d)};
const melhor=(l,nota)=>{let m=null,v=0;for(const e of l){const n=nota(e);if(n>v){v=n;m=e}}return m};
/* O frio anda do meio para a borda junto com os cristais: cada um leva a sua parte quando ele chega.
   Os primeiros viram estátua. O resto e os chefes só andam devagar. */
const gelavel=e=>!chefe(e)&&!e.objectiveTarget&&!e.freezeImmune;
function esfria(o){
 const c=CFG.mage;
 for(;o.feitos<o.fila.length;o.feitos++){
  const {e,d}=o.fila[o.feitos],perto=max(0,d);if(o.ms<perto*1.2)return;
  if(!vivo(e))continue;
  fere(o,e,o.forca*c.dano*(1-(1-c.borda)*perto/c.raio),atan2(e.y-o.ay,e.x-o.ax),o.feitos<12);
  if(!vivo(e))continue;
  if(o.vagas>0&&gelavel(e)){o.vagas--;e.frozen=true;e.slowed=false;e.frozenTimer=max(e.frozenTimer||0,c.gelo);campaignStatusEffects.markEnemy(e,'ice',c.gelo)}
  else if(!e.frozen&&!e.objectiveTarget)campaignStatusEffects.applySlow(e,c.lento,c.lentoMs,o.p);
 }
}
/* Para onde o leque pega mais gente. Quem já foi atingido conta menos. */
function rumoDoLeque(p,alcance,abre,pegos){
 const l=alvos().map(e=>({e,a:atan2(e.y-p.y,e.x-p.x),d:hypot(e.x-p.x,e.y-p.y)})).filter(q=>q.d<alcance+40);
 const m=melhor(l,q=>l.reduce((s,o)=>s+(giro(o.a,q.a)<abre?peso(o.e)*(pegos.has(o.e)?.3:1):0),0));
 return m?m.a:p.lastAngle||0;
}
/* Para onde a flecha atravessa mais gente. */
function rumoDaLinha(p,largo){
 const l=alvos().map(e=>({e,x:e.x-p.x,y:e.y-p.y}));
 const m=melhor(l,q=>{const d=hypot(q.x,q.y)||1,ux=q.x/d,uy=q.y/d;return l.reduce((s,o)=>s+(o.x*ux+o.y*uy>0&&abs(o.x*uy-o.y*ux)<largo+(o.e.radius||12)*.6?peso(o.e):0),0)});
 return m?atan2(m.y,m.x):p.lastAngle||0;
}
/* Onde a bola pega mais gente. */
function meioDaHorda(p,raio,alcance){
 const l=alvos().filter(e=>hypot(e.x-p.x,e.y-p.y)<alcance),m=melhor(l,q=>l.reduce((s,e)=>s+(hypot(e.x-q.x,e.y-q.y)<raio?peso(e):0),0));
 if(!m)return {x:p.x+cos(p.lastAngle||0)*170,y:p.y+sin(p.lastAngle||0)*120};
 let x=0,y=0,n=0;for(const e of l)if(hypot(e.x-m.x,e.y-m.y)<raio*.8){const w=peso(e);x+=e.x*w;y+=e.y*w;n+=w}
 return {x:x/n,y:y/n};
}
const cerca=(x,y,f=24)=>({x:max(f,min(MXWorld.w-f,x)),y:max(208,min(MXWorld.h-f,y))});

/* ── O que cada uma faz ── começa quando a cena solta o golpe. */
const poe=o=>{fx.push(o);return o};
const base=(p,t,ocupa=true)=>({t,p,ocupa,ms:0,conta:new Map(),evento:g.RunStats?.createAttackEvent?.(p.idx||0)||null,forca:poder(p)});
const SOLTA={
 warrior(p){poe({...base(p,'mare'),onda:0,pegos:new Set(),filas:[]})},
 viking(p){
  const c=CFG.viking,extra=R(p.maxHp*c.vida);
  p.maxHp+=extra;p.hp=min(p.maxHp,p.hp+extra);p.dmgReduce=(p.dmgReduce||0)+c.defesa;p.baseCrit=(p.baseCrit||0)+c.critico;
  poe({...base(p,'gigante'),extra,dura:c.dura});
 },
 mage(p){const c=CFG.mage,a=cerca(...Object.values(meioDaHorda(p,c.raio*.8,460)),40);poe({...base(p,'bola'),x:p.x,y:p.y-70,ax:a.x,ay:a.y})},
 // A primeira flecha já saiu durante a cena: aqui ela só acerta quem estava no caminho.
 archer(p){poe({...base(p,'rajada'),n:0,adianta:de(p).usos===1?700:120,rumo:p.lastAngle||0,tiros:[]})},
 necromancer(p){const e=fx.find(o=>o.t==='espirito'&&o.p===p)||chama(p);e.est='luta';e.ms=0},
};
/* O espírito já existe durante a cena: é ela que o tira do chão. */
function chama(p){
 const lado=(p.dir==='left'||p.dir!=='right'&&cos(p.lastAngle||0)<-.1)?-1:1,q=cerca(p.x+lado*112,p.y-6,70);
 return poe({...base(p,'espirito'),id:ultimoChefe(),x:q.x,y:q.y,lado,est:'cena',golpe:-1,espera:250,anda:false});
}
function tira(o){
 if(o.t!=='gigante'||o.fim)return;o.fim=true;g.MXUltCena?.murcha(o.p);
 const p=o.p,c=CFG.viking;
 p.maxHp=max(1,p.maxHp-o.extra);p.hp=p.dead?0:max(1,min(p.hp,p.maxHp));p.dmgReduce-=c.defesa;p.baseCrit-=c.critico;
}
const TICK={
 mare(o,ms){
  const c=CFG.warrior,p=o.p;
  while(o.onda<c.ondas&&o.ms>=o.onda*c.intervalo){
   // Cada onda procura onde ainda tem gente em pé.
   const rumo=rumoDoLeque(p,c.saida+c.linhas*c.passo,c.abre,o.pegos);
   o.filas.push({x:p.x,y:p.y+12,rumo,de:o.onda*c.intervalo,n:0,bate:0,pegos:new Set()});o.onda++;p.lastAngle=rumo;
   g.Audio?.reforged?.('windup','ignis');
  }
  for(const f of o.filas){
   const t=o.ms-f.de;
   while(f.n<c.linhas&&t>=f.n*c.ritmo){g.MXUltCena?.finca(f,c.saida+f.n*c.passo,c.abre,f.n);f.n++}
   while(f.bate<c.linhas&&t>=f.bate*c.ritmo+c.cai){
    const r=c.saida+f.bate*c.passo;
    for(const e of alvos()){
     if(f.pegos.has(e))continue;const dx=e.x-f.x,dy=e.y+8-f.y,d=hypot(dx,dy),q=e.radius||12;
     if(d>r+c.passo*.6+q*.5||d<r-c.passo*.8-q||d>30&&giro(atan2(dy,dx),f.rumo)>c.abre+q/max(40,d))continue;
     f.pegos.add(e);o.pegos.add(e);const a=atan2(dy,dx);
     fere(o,e,o.forca*c.dano,a);
     if(vivo(e)){empurra(e,a,c.empurra);if(!chefe(e))campaignStatusEffects.applyBurn(e,p,{type:'ult',damageDone:0},o.forca*c.queima,c.queimaMs)}
    }
    if(f.bate%3===0){triggerScreenShake(3+f.bate*.2,110);g.Audio?.reforged?.('hit','ignis')}
    f.bate++;
   }
  }
  return o.onda<c.ondas||o.filas.some(f=>f.bate<c.linhas);
 },
 gigante(o){
  if(o.p.dead||o.ms>=o.dura){tira(o);return false}
  return true;
 },
 bola(o,ms,dt){
  const c=CFG.mage;if(o.caiu){esfria(o);return o.ms<c.geada}
  if(o.ms<c.voo){
   // Enquanto voa, a bola corrige o rumo devagar: o grupo não fica esperando.
   if(o.ms<c.voo*.8){const a=cerca(...Object.values(meioDaHorda(o.p,c.raio*.8,460)),40),dx=a.x-o.ax,dy=a.y-o.ay,d=hypot(dx,dy),n=min(d,c.segue*dt);if(d>1){o.ax+=dx/d*n;o.ay+=dy/d*n}}
   return true;
  }
  o.caiu=true;o.ocupa=false;o.ms=0;
  g.MXUltCena?.estoura(o);triggerScreenShake(15,460);g.Audio?.reforged?.('rupture','boss_frost');
  const l=alvos().map(e=>({e,d:hypot(e.x-o.ax,(e.y-o.ay)*1.15)-(e.radius||12)*.5})).filter(q=>q.d<c.raio).sort((a,b)=>a.d-b.d);
  o.fila=l;o.feitos=0;o.vagas=min(c.maximo,max(c.minimo,R(l.filter(q=>gelavel(q.e)).length*c.congela)));
  return true;
 },
 rajada(o,ms,dt){
  const c=CFG.archer,p=o.p;
  if(o.n<c.tiros){
   const falta=o.n*c.intervalo-o.ms;
   if(falta>90)o.rumo=rumoDaLinha(p,c.largo); // acompanha a horda até pouco antes de soltar
   if(falta<=0){
    const t={x:p.x,y:p.y-8,a:o.rumo,foi:o.n?0:o.adianta,ms:0,pegos:new Set(),lado:o.n};o.tiros.push(t);o.n++;
    p.lastAngle=o.rumo;p.isCasting=true;p.castTimer=p.castMaxTimer=300;
    triggerScreenShake(7,170);g.Audio?.reforged?.('rupture','zefiro');
   }
  }
  for(const t of o.tiros){
   t.ms+=ms;const antes=t.foi,ux=cos(t.a),uy=sin(t.a);t.foi+=c.ritmo*dt;
   if(antes<2600)for(const e of alvos()){
    if(t.pegos.has(e))continue;const x=e.x-t.x,y=e.y-t.y,u=x*ux+y*uy;
    if(u<-20||u>t.foi+30||abs(x*uy-y*ux)>c.largo+(e.radius||12))continue;
    t.pegos.add(e);fere(o,e,o.forca*c.dano,t.a);empurra(e,t.a,c.empurra);if(t.pegos.size<13)g.MXUltCena?.corta(e);
   }
  }
  o.tiros=o.tiros.filter(t=>t.ms<c.rastro+700);
  return o.n<c.tiros||o.tiros.length>0;
 },
 espirito(o,ms,dt){
  const c=CFG.necromancer;if(o.est==='cena')return true;
  if(o.est==='some')return o.ms<c.some;
  if(o.ms>=c.dura||o.p.dead){if(o.golpe<0||o.p.dead){o.est='some';o.ms=0;o.ocupa=false;g.MXUltCena?.desmancha(o)}}
  o.espera=max(0,o.espera-ms);
  if(o.golpe>=0){
   const antes=o.golpe;o.golpe+=ms/c.golpe;
   if(antes<c.acerta&&o.golpe>=c.acerta){
    const x=o.mx,y=o.my;g.MXUltCena?.soca(o,x,y);triggerScreenShake(9,220);g.Audio?.reforged?.('rupture',o.id);
    alvos().filter(e=>hypot(e.x-x,(e.y-y)*1.25)<c.raio+(e.radius||12)*.6).forEach((e,i)=>{const a=atan2(e.y-y,e.x-x);fere(o,e,o.forca*c.dano,a,i<8);empurra(e,a,46)});
   }
   if(o.golpe>=1)o.golpe=-1;return true;
  }
  const l=alvos(),alvo=melhor(l,e=>(chefe(e)?2.2:1)*1000/(120+hypot(e.x-o.x,e.y-o.y)));o.anda=false;
  if(!alvo){ // sem ninguém por perto, volta para o dono
   const dx=o.p.x-o.x,dy=o.p.y-o.y,d=hypot(dx,dy);if(d>120){o.x+=dx/d*c.anda*dt;o.y+=dy/d*c.anda*dt;o.anda=true;o.lado=dx<0?-1:1}return true}
  const dx=alvo.x-o.x,dy=alvo.y-o.y,d=hypot(dx,dy)||1,longe=c.alcance+(alvo.radius||12)*.7;o.lado=abs(dx)>6?(dx<0?-1:1):o.lado;
  if(d>longe){const v=c.anda*dt;Object.assign(o,cerca(o.x+dx/d*v,o.y+dy/d*v,40));o.anda=true}
  else if(o.espera<=0){o.golpe=0;o.espera=c.espera;const n=min(d,c.alcance);Object.assign(o,{mx:o.x+dx/d*n,my:o.y+dy/d*n+8})}
  return true;
 },
};

/* ── Uso ── */
/* O herói faz a pose virado para onde o golpe vai. */
function encara(p){
 const c=CFG[p.classId],m=p.classId==='mage'?meioDaHorda(p,c.raio*.8,460):null;
 const a=m?atan2(m.y-p.y,m.x-p.x):p.classId==='warrior'?rumoDoLeque(p,c.saida+c.linhas*c.passo,c.abre,new Set()):p.classId==='archer'?rumoDaLinha(p,c.largo):null;
 if(a===null)return;p.lastAngle=a;if(!m)p.dir=cos(a)>0?'right':'left';
}
function usa(p){
 if(state!=='playing'||!pronta(p)||p.frozen||g.MXUltCena?.ativa()||g.MXQueda?.ativa()||g.MXDerrota?.ativa())return false;
 levelNotices=levelNotices.filter(n=>!String(n.level).startsWith('ULT PRONTA'));
 const s=de(p);s.carga=s.fila=0;s.usos++;s.pronta=0;p._dashActive=false;
 if(p.classId==='necromancer')chama(p);
 encara(p);
 // A cena inteira passa no primeiro uso da partida; depois, só o golpe.
 const fim=()=>{p.inv=true;p.invT=max(p.invT||0,CFG.folego);SOLTA[p.classId](p)};
 if(g.MXUltCena)g.MXUltCena.comeca(p,s.usos===1,fim);else fim();
 return true;
}
/* A tecla: solta a ult, pula a cena que já está passando ou avisa que ainda falta. */
function aperta(p){
 if(g.MXUltCena?.ativa())return g.MXUltCena.pula();
 if(usa(p))return true;
 if(state==='playing'&&p&&!p.dead&&!usando(p)){de(p).negou=Date.now();g.Audio?.reforged?.('hover')}
 return false;
}
function tick(dt){
 const ms=dt*1000,c=CFG.ganho;olhaChefes();
 for(const p of herois()){
  const s=de(p);if(s.carga>=100||usando(p)){s.fila=0;continue}
  if(treino())s.fila=max(s.fila,c.treino*dt);
  const v=min(s.fila,(treino()?c.treino:c.teto)*dt);s.fila-=v;s.carga=min(100,s.carga+v);
  if(s.carga>=99.99){s.carga=100;s.pronta=Date.now();g.Audio?.reforged?.('ascend');avisa(p)}
 }
 fx=fx.filter(o=>{o.ms+=ms;return TICK[o.t](o,ms,dt)});
 g.MXUltCena?.tick(ms);
}
/* Fim da onda (ou da partida): ninguém entra na loja gigante, e o que sobrou da ult volta para a barra. */
function encerra(){
 for(const o of fx){
  const c=CFG[o.p.classId],resta=o.dura?1-o.ms/o.dura:o.t==='espirito'?(o.est==='some'?0:1-o.ms/c.dura):o.t==='mare'?1-o.onda/c.ondas:o.t==='rajada'?1-o.n/c.tiros:o.caiu?0:1;
  tira(o);const s=de(o.p);if(resta>0)s.carga=min(100,max(s.carga,CFG.devolve*resta));
 }
 fx=[];g.MXUltCena?.limpa();
}
function comeca(lista){
 fx=[];vistos=new WeakMap();cacada=null;g.MXUltCena?.limpa();
 for(const p of lista.filter(Boolean)){p._ult=novo();if(!treino())p._ult.carga=bossRushMode?CFG.ganho.duelo:CFG.ganho.inicio}
}
const gigante=p=>fx.find(o=>o.t==='gigante'&&o.p===p)||null;
/* Tamanho do corpo na tela. Só aparência: o raio de colisão continua o mesmo. */
function escala(p){
 if(!p||p.classId!=='viking')return 1;
 const na=g.MXUltCena?.cresce(p);if(na)return na;
 const o=gigante(p);if(!o)return 1;
 const fim=min(1,(o.dura-o.ms)/420);
 return 1+(CFG.viking.tamanho-1)*(fim<1?R(fim*4)/4:1);
}
const pressa=p=>p?.classId==='viking'&&gigante(p)?CFG.viking.pressa:0;
/* O que a HUD mostra: quanto carregou, ou quanto ainda resta da que está em uso. */
function estado(p){
 const s=de(p),o=fx.find(q=>q.p===p&&q.ocupa),dura=o&&(o.dura||o.t==='espirito'&&CFG.necromancer.dura);
 return {carga:s.carga/100,pronta:pronta(p),usando:!!o,resta:dura?max(0,1-(o.est==='cena'?0:o.ms)/dura):0,negou:s.negou||0};
}
g.MXUlt={CFG,DADOS,CHEFES,comeca,encerra,tick,ganha,abateu,apanhou,esquivou,caiu,ultimoChefe,pronta,usa,aperta,estado,escala,pressa,gigante,poder,de,get fx(){return fx}};
})(globalThis);
