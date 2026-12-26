/* Amuletos: prêmios dos puzzles das Ruínas do Véu. A coleção é para sempre; vão três por partida.
   Têm espaço próprio, fora das Runas e dos Ecos, servem a qualquer classe e mudam o jeito de jogar.

   Aqui ficam a coleção, as regras e o desenho dos efeitos. As durações contam o tempo de luta
   (MXTempo): pausa, loja e puzzle não gastam nada. */
(function(g){
'use strict';
const {hypot,min,max,floor:F,round:R}=Math;
const CHAVE='mvh_amuletos_v1',ESPACOS=3;
const N=Object.freeze({
 passo:{dura:2600,raio:360},                       // cópia do dash: quanto fica e até onde chama
 suspiro:{vida:.25,dura:3000,ritmo:.35},
 moeda:{cada:.02,teto:15,dura:4000,loja:1.2},
 casca:{folga:600},
 pavio:{raio:78,parte:.12,teto:4,perto:56,fere:.04,atraso:170,juntas:10},
 raiz:{espera:400,parado:.35,andando:.12},
 coracao:{vida:.75},
 sombra:{atraso:1500,raio:34,dano:1.3,passo:450,longe:30},
});
const pc=v=>R(v*100)+'%';
const LISTA=Object.freeze([
 {id:'passo_fantasma',nome:'Passo Fantasma',icone:'am_passo',fala:'Uma cópia sua, só que corajosa.',
  bom:`O dash deixa uma cópia por ${String(N.passo.dura/1000).replace('.',',')} s. A horda comum vai atrás dela.`,ruim:'Chefes não caem nessa.'},
 {id:'ultimo_suspiro',nome:'Último Suspiro',icone:'am_suspiro',fala:'O mundo segura a respiração. Você, não.',
  bom:`Com ${pc(N.suspiro.vida)} de vida ou menos, os inimigos ficam lentos por ${N.suspiro.dura/1000} s.`,ruim:'Só uma vez por onda.'},
 {id:'moeda_faminta',nome:'Moeda Faminta',icone:'am_moeda',fala:'Ela morde o troco.',
  bom:`Cada moeda pega dá +${pc(N.moeda.cada)} de dano por ${N.moeda.dura/1000} s. Junta até +${pc(N.moeda.cada*N.moeda.teto)}.`,ruim:`A loja cobra ${pc(N.moeda.loja-1)} a mais.`},
 {id:'casca_vazia',nome:'Casca Vazia',icone:'am_casca',fala:'Alguém saiu dela. Melhor não perguntar.',
  bom:'Bloqueia o primeiro golpe de cada onda.',ruim:'Fogo, veneno e poça passam pela fresta.'},
 {id:'pavio_curto',nome:'Pavio Curto',icone:'am_pavio',fala:'Todo inimigo é um barril em potencial.',
  bom:`Quem morre explode e tira dos vizinhos até ${pc(N.pavio.parte)} da vida que tinha.`,ruim:`De perto, a explosão também tira ${pc(N.pavio.fere)} da sua vida. Nunca mata você.`},
 {id:'pes_de_raiz',nome:'Pés de Raiz',icone:'am_raiz',fala:'A árvore também acha exercício superestimado.',
  bom:`Parado, você causa +${pc(N.raiz.parado)} de dano.`,ruim:`Andando, causa ${pc(N.raiz.andando)} a menos.`},
 {id:'coracao_emprestado',nome:'Coração Emprestado',icone:'am_coracao',fala:'O dono anterior não está usando.',
  bom:'Toda cura vale em dobro.',ruim:`Sua vida máxima começa ${pc(1-N.coracao.vida)} menor.`},
 {id:'sombra_atrasada',nome:'Sombra Atrasada',icone:'am_sombra',fala:'Chega tarde, mas chega batendo.',
  bom:`Sua sombra refaz o seu caminho ${String(N.sombra.atraso/1000).replace('.',',')} s depois e fere quem encosta nela.`,ruim:'Se você para, ela para de lutar.'},
]);
const POR=new Map(LISTA.map(a=>[a.id,a]));

/* ── Coleção ── */
function limpa(v){
 const tem=[...new Set(Array.isArray(v?.tem)?v.tem:[])].filter(id=>POR.has(id));
 return {tem,usa:[...new Set(Array.isArray(v?.usa)?v.usa:[])].filter(id=>tem.includes(id)).slice(0,ESPACOS)};
}
let dados=limpa(g.SaveSystem?.readJSON(CHAVE,null));
const grava=()=>g.SaveSystem?.writeJSON(CHAVE,dados);
const tem=id=>dados.tem.includes(id),usa=id=>dados.usa.includes(id);
const faltam=()=>LISTA.filter(a=>!tem(a.id));
/* Põe ou tira de um espaço. Só fora da partida. */
function troca(id){
 if(!tem(id))return {ok:false};
 if(usa(id))dados.usa=dados.usa.filter(v=>v!==id);
 else if(dados.usa.length>=ESPACOS)return {ok:false,cheio:true};
 else dados.usa=[...dados.usa,id];
 grava();return {ok:true,usa:usa(id)};
}
/* Prêmio do puzzle. Com espaço livre, já vale na partida em andamento. */
function ganha(id){
 if(!POR.has(id)||tem(id))return {ok:false};
 dados.tem=[...dados.tem,id];
 const cabe=dados.usa.length<ESPACOS;
 if(cabe){dados.usa=[...dados.usa,id];liga(id)}
 grava();return {ok:true,usa:cabe};
}

/* ── Partida ── */
let ativos=new Set(),grupo=[],fx=[],iscas=[],onda=null,lentoAte=0,casca=new Set(),suspirou=new Set();
const agora=()=>g.MXTempo.agora();
const herois=()=>[player,gameMode===2?player2:null].filter(p=>p&&!p.dead);
const chefe=e=>CampProgressionSystem.isBoss(e)||!!e.type?.startsWith?.('boss');
const vale=id=>ativos.has(id);
function liga(id){
 ativos.add(id);
 for(const pl of grupo)prepara(pl,id);
}
function prepara(pl,id){
 if(id==='coracao_emprestado'&&!pl._emprestado){
  pl._emprestado=true;pl.maxHp=max(1,R(pl.maxHp*N.coracao.vida));pl.hp=min(pl.hp,pl.maxHp);guardaVida(pl);
 }
 if(id==='casca_vazia')casca.add(pl);
}
const guardaVida=pl=>{pl._amVida=[pl.hp,pl.maxHp]};
/* Chamada por beginGame, depois das melhorias da vila. */
function comeca(lista){
 grupo=lista.filter(Boolean);fx=[];iscas=[];onda=null;lentoAte=0;casca=new Set();suspirou=new Set();ativos=new Set();
 for(const pl of grupo){pl._amMoedas=0;pl._amMoedasAte=0;pl._amParado=0;pl._amRastro=[];pl._amSombra=null;pl._amBateu=new Map();pl._amDash=pl._rvDash||0;guardaVida(pl)}
 for(const id of dados.usa)liga(id);
 if(ativos.size)folha();
}
const poe=o=>{if(fx.length>40)fx.shift();o.ms=-(o.atraso||0);fx.push(o);return o};

/* Dano extra de quem ataca; negativo quando o amuleto cobra o preço. */
function dano(pl){
 if(!pl||!ativos.size)return 0;
 let v=0;
 if(vale('moeda_faminta')&&agora()<pl._amMoedasAte)v+=pl._amMoedas*N.moeda.cada;
 if(vale('pes_de_raiz'))v+=pl.isMoving||pl._dashActive?-N.raiz.andando:pl._amParado>=N.raiz.espera?N.raiz.parado:0;
 return v;
}
function moeda(){
 if(!vale('moeda_faminta'))return;
 const t=agora();
 for(const pl of herois()){pl._amMoedas=min(N.moeda.teto,(t<pl._amMoedasAte?pl._amMoedas:0)+1);pl._amMoedasAte=t+N.moeda.dura}
}
const loja=()=>vale('moeda_faminta')?N.moeda.loja:1;
/* O golpe que a casca engole. Dano contínuo passa e não a gasta. */
function bloqueia(pl){
 if(!casca.delete(pl))return false;
 pl.inv=true;pl.invT=max(pl.invT||0,N.casca.folga);
 poe({t:'casca',pl,dura:560});Audio.reforged('hit');spawnLevelUpNotice(pl.x,pl.y-46,'CASCA VAZIA',pl.idx||0);
 return true;
}
function isca(e){
 if(!iscas.length||chefe(e)||e.objectiveTarget)return null;
 let melhor=null,d=N.passo.raio;
 for(const i of iscas){const k=hypot(i.x-e.x,i.y-e.y);if(k<d){d=k;melhor=i}}
 return melhor;
}
function dash(pl){
 pl._amDash=pl._rvDash;if(!vale('passo_fantasma'))return;
 iscas=iscas.filter(i=>i.dono!==pl);
 iscas.push({x:pl.x,y:pl.y,radius:pl.radius||14,hp:1,maxHp:1,dead:false,takeDmg:()=>0,dono:pl,cls:pl.classId,dir:pl.dir,desde:agora(),ate:agora()+N.passo.dura});
}
function morreu(e,pl){
 if(!vale('pavio_curto')||chefe(e)||e.objectiveTarget||fx.filter(o=>o.t==='estouro').length>=N.pavio.juntas)return;
 poe({t:'estouro',x:e.x,y:e.y,pl:pl||player,vida:e.maxHp||0,atraso:N.pavio.atraso,dura:460});
}
function explode(o){
 o.foi=true;const c=N.pavio,forca=min(o.vida*c.parte,(o.pl.dmg||1)*c.teto);
 for(const e of allTargets(enemies))if(!e.dead&&hypot(e.x-o.x,e.y-o.y)<c.raio+(e.radius||12)*.5)g.MXBonus.fere(o.pl,e,forca,'pavio_curto','Pavio Curto');
 for(const pl of herois()){
  const d=pl.maxHp*c.fere;
  if(!pl._dashActive&&hypot(pl.x-o.x,pl.y-o.y)<c.perto&&pl.hp>d+1)pl.takeDmg(d,true);
 }
 Audio.reforged('hit');
}
/* Dobra o que voltou desde o quadro anterior, venha de onde vier. Vida máxima nova não é cura. */
function dobraCura(pl){
 const [hp,teto]=pl._amVida||[pl.hp,pl.maxHp],veio=pl.hp-hp-max(0,pl.maxHp-teto);
 if(hp>0&&veio>0)pl.hp=min(pl.maxHp,pl.hp+veio);
}
function sombra(pl,t){
 const q=pl._amRastro,s=N.sombra;
 q.push({t,x:pl.x,y:pl.y,dir:pl.dir,anda:!!pl.isMoving||!!pl._dashActive});
 while(q.length>1&&q[1].t<=t-s.atraso)q.shift();
 const p=q[0];if(t-p.t<s.atraso-60){pl._amSombra=null;return}
 pl._amSombra=hypot(p.x-pl.x,p.y-pl.y)>s.longe?p:null;if(!pl._amSombra)return;
 for(const e of allTargets(enemies)){
  if(e.dead||e.damageable===false||hypot(e.x-p.x,e.y-p.y)>s.raio+(e.radius||12)||t<(pl._amBateu.get(e)||0))continue;
  pl._amBateu.set(e,t+s.passo);
  g.MXBonus.fere(pl,e,pl.dmg*s.dano,'sombra_atrasada','Sombra Atrasada');
 }
 if(pl._amBateu.size>60)for(const [e,k] of pl._amBateu)if(e.dead||k<t)pl._amBateu.delete(e);
}
function tick(dt){
 if(!ativos.size)return;
 const t=agora(),nova=bossRushMode?(bossMajor||petBoss||onda):wave;
 if(nova!==onda){onda=nova;suspirou.clear();if(vale('casca_vazia'))for(const pl of grupo)casca.add(pl)}
 for(const pl of herois()){
  if(vale('coracao_emprestado'))dobraCura(pl);
  if(vale('ultimo_suspiro')&&!suspirou.has(pl)&&pl.hp>0&&pl.hp<=pl.maxHp*N.suspiro.vida){
   suspirou.add(pl);lentoAte=t+N.suspiro.dura;spawnLevelUpNotice(pl.x,pl.y-46,'ÚLTIMO SUSPIRO',pl.idx||0);Audio.reforged('ascend');
  }
  if((pl._rvDash||0)!==pl._amDash)dash(pl);
  pl._amParado=pl.isMoving||pl._dashActive?0:(pl._amParado||0)+dt*1000;
  if(vale('sombra_atrasada'))sombra(pl,t);
  guardaVida(pl);
 }
 if(iscas.length)iscas=iscas.filter(i=>{if(t<i.ate)return true;i.dead=true;return false});
 for(const o of fx){o.ms+=dt*1000;if(o.t==='estouro'&&!o.foi&&o.ms>=0)explode(o)}
 fx=fx.filter(o=>o.ms<o.dura);
}
/* Quanto o tempo da horda corre: 1 é o normal. */
const ritmo=()=>lentoAte&&agora()<lentoAte?N.suspiro.ritmo:1;

/* ── Desenho ── Folha em assets/ruinas/amuletos.png, feita por scripts/build-ruinas.cjs. */
let img=null;
function folha(){if(!img){img=new Image();img.src='assets/ruinas/amuletos.png'}return img}
function peca(c,nome,x,y,q){
 const p=g.MXAmuletosAtlas?.[nome],f=folha();if(!p||!f.naturalWidth)return;
 const [sx,sy,w,h,ax,ay,n]=p,i=max(0,min(n-1,F(q)));
 c.imageSmoothingEnabled=false;c.drawImage(f,sx+i*(w+1),sy,w,h,R(x)-ax*2,R(y)-ay*2,w*2,h*2);
}
/* A joia grande de cada amuleto: no altar, pelo canvas; nas telas, como recorte da folha. */
function pinta(c,id,x,y){
 const p=g.MXAmuletosAtlas?.joias,f=folha(),i=LISTA.findIndex(a=>a.id===id);if(!p||i<0||!f.naturalWidth)return false;
 peca(c,'joias',x+(p[4]-(p[2]>>1))*2,y,i);return true;
}
function joia(id){
 const p=g.MXAmuletosAtlas?.joias,i=LISTA.findIndex(a=>a.id===id);if(!p||i<0)return '';
 return '<i class="am-joia" aria-hidden="true" style="--x:'+(p[0]+i*(p[2]+1))+';--y:'+p[1]+';--w:'+p[2]+';--h:'+p[3]+'"></i>';
}
/* Silhueta do herói numa cor só: cada pose é pintada uma vez e guardada. */
const poses=new Map(),LADO=112;
function silhueta(cls,dir,anda,quadro,cor,forca){
 const k=cls+dir+anda+quadro+cor;if(poses.has(k))return poses.get(k);
 const el=document.createElement('canvas');el.width=el.height=LADO;const c=el.getContext('2d');
 const d=dir==='up'?'up':dir==='left'||dir==='right'?'side':'down';
 if(!g.MXAnimation?.camp(c,cls,d,dir==='right',LADO/2,LADO-14,anda,quadro*90))return null;
 c.globalCompositeOperation='source-atop';c.globalAlpha=forca;c.fillStyle=cor;c.fillRect(0,0,LADO,LADO);
 if(poses.size>120)poses.clear();
 poses.set(k,el);return el;
}
const PE=15;
function vulto(c,o,cor,forca,alfa,quadro,anda){
 const el=silhueta(o.cls,o.dir,anda,quadro,cor,forca);if(!el)return;
 c.globalAlpha=alfa;c.drawImage(el,R(o.x-LADO/2),R(o.y+PE-LADO+14));c.globalAlpha=1;
}
function ents(c){
 if(!ativos.size)return [];
 const t=agora(),l=[];
 for(const i of iscas){
  const falta=i.ate-t,k=falta<500?(F(falta/70)%2?.25:.7):.8;
  l.push({y:i.y-.5,fn:()=>vulto(c,i,'#58b4f2',.62,k,0,false)});
 }
 for(const pl of herois()){
  const s=pl._amSombra;
  if(s)l.push({y:s.y-.5,fn:()=>vulto(c,{...s,cls:pl.classId},'#170b33',.86,.82,s.anda?F(t/90)%8:0,s.anda)});
 }
 return l;
}
function chao(c){
 if(!vale('pes_de_raiz'))return;
 for(const pl of herois())if(pl._amParado>120)peca(c,'raiz',pl.x,pl.y+PE+2,(pl._amParado-120)/75);
}
function desenha(c){
 for(const o of fx){
  if(o.ms<0){continue}
  const n=g.MXAmuletosAtlas?.[o.t]?.[6]||1,q=o.ms/o.dura*n;
  if(o.t==='casca')peca(c,'casca',o.pl.x,o.pl.y+PE,q);else peca(c,o.t,o.x,o.y+10,q);
 }
}
/* Borda fria enquanto o tempo da horda está lento, em blocos de quatro pixels. */
let moldura=null;
function tela(c,w,h){
 if(ritmo()===1)return;
 const a=ceil4(w),b=ceil4(h);
 if(!moldura||moldura.width!==a||moldura.height!==b){
  moldura=document.createElement('canvas');moldura.width=a;moldura.height=b;const m=moldura.getContext('2d');
  const T=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  for(let y=0;y<b;y++)for(let x=0;x<a;x++){
   const d=min(x,a-1-x,y*1.4,(b-1-y)*1.4),v=1-d/(b*.13);
   if(v>(T[(y&3)*4+(x&3)]+.5)/16){m.fillStyle=v>.75?'#1c3f86':v>.42?'#2f6fc0':'#6fc3f5';m.fillRect(x,y,1,1)}
  }
 }
 const falta=lentoAte-agora();
 c.save();c.globalAlpha=min(1,falta/400)*.55;c.imageSmoothingEnabled=false;c.drawImage(moldura,0,0,w,h);c.restore();
}
const ceil4=v=>Math.ceil(v/4);
/* Contorno do herói: casca inteira brilha de vez em quando; moedas cheias douram. */
function aro(pl){
 if(!ativos.size)return null;
 const t=agora();
 if(vale('moeda_faminta')&&t<pl._amMoedasAte&&pl._amMoedas>=N.moeda.teto*.6)return '#ffd65a';
 if(casca.has(pl)&&t%2600<220)return '#cfe8ff';
 return null;
}
g.MXAmuletos={LISTA,ESPACOS,N,POR,tem,usa,faltam,troca,ganha,limpa,comeca,vale,dano,moeda,loja,bloqueia,isca,morreu,tick,ritmo,ents,chao,desenha,tela,aro,joia,pinta,
 get colecao(){return dados.tem},get usados(){return dados.usa},get ativos(){return [...ativos]},get iscas(){return iscas},get efeitos(){return fx},get lentoAte(){return lentoAte}};
})(globalThis);
