/* A horda da Arena das Górgonas: Minotauro, Carpideira, Cria de Argos e Hoplita de Pedra.
   Mesmo compasso dos outros: arma (dá para ver e fugir), acerta e volta (hora de revidar).
   Os quatro conversam entre si: o grito da Carpideira acorda estátuas e enfurece a horda, e a
   investida do Minotauro atropela quem estiver no caminho, amigo ou não. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,PI}=Math;
 const TIPOS=Object.freeze(['minotauro','carpideira','argos','hoplita']);
 const CFG=Object.freeze({
  minotauro:Object.freeze({perto:82,arma:540,gira:430,volta:640,recarga:2300,lamina:80,corre:Object.freeze({de:135,ate:340,raspa:780,trava:260,vel:430,dura:900,larg:24,dano:1.25,horda:.3}),freia:300,tonto:1700,bonus:1.35}),
  carpideira:Object.freeze({foge:118,longe:215,puxa:760,grito:620,volta:520,recarga:3300,alcance:205,cone:.52,lento:900,ira:3200,raioIra:210,garra:Object.freeze({perto:54,ergue:320,rasga:130,volta:360,alcance:62,cone:.95})}),
  argos:Object.freeze({foge:150,longe:275,mira:1080,trava:340,raio:640,volta:880,recarga:3000,alcance:430,larg:9,giro:.42,entre:260,dano:.72,resto:.24,bonus:1.3,juntos:2}),
  hoplita:Object.freeze({estatua:2700,perto:150,acorda:620,casca:.35,arma:520,estoca:170,volta:600,recarga:2000,alcance:100,lanca:98,larg:15,avanco:210,bloqueio:.3,arco:1.05}),
 });
 const ondas=[],marcas=[];
 const herois=()=>typeof campaignSharedPlayers==='function'?campaignSharedPlayers():[];
 const vivos=()=>typeof enemies!=='undefined'?enemies:[];
 const solidos=()=>typeof corposDeCenario==='function'?corposDeCenario():g.MXWorld?.props||[];
 const {virar,olhar,andar}=g.MXPirates.util;
 const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),rumo=(a,b)=>atan2(b.y-a.y,b.x-a.x);
 const perto=e=>herois().reduce((m,p)=>!m||dist(p,e)<dist(m,e)?p:m,null);
 const naTela=e=>!g.MXCamera||MXCamera.visible(e,-8);
 const som=(n,...a)=>g.Audio?.reforged?.(n,...a);
 function fase(e,nome,ms){e._gol=nome;e._golT=ms;e._golM=ms}
 function solta(e){e._gol=null;e._pose=null;e.golpeAnim=0}
 function pose(e,estado,q){e._pose=estado;e._poseQ=q;e.golpeAnim=60}
 const parte=e=>1-max(0,e._golT)/e._golM;
 const entre=(e,estado,de,ate,k=parte(e))=>pose(e,estado,de+min(ate-de,F(max(0,k)*(ate-de+1))));
 const recarrega=(e,ms)=>{e._cd=ms*(.85+.4*e._sorte)};
 const empurra=(p,a,n,ms=260)=>g.MXDevorador?.lanca(p,cos(a)*n,sin(a)*n,ms,false);
 function bater(e,dentro,dano,efeito){for(const p of herois())if(!e._pegou.has(p)&&dentro(p)){e._pegou.add(p);p.takeDmg(dano);efeito?.(p)}}
 const noArco=(e,p,al,cone)=>dist(e,p)<al+p.radius*.6&&A(virar(rumo(e,p)-e._ang))<cone;
 // Atordoado não é gelado: a marca evita que o corpo fique azul.
 const frear=(p,ms)=>{p.slowed=true;p._atordoado=performance.now()+ms+120;p.slowTimer=max(p.slowTimer||0,ms)};
 /* O que o golpe deixa por um instante: rachadura, poeira, queimado, estalo. Conta o tempo do jogo. */
 const marca=(tipo,x,y,dur,o={})=>{if(marcas.length>44)marcas.shift();marcas.push({tipo,x,y,dur,ms:0,v:F(Math.random()*3),...o})};
 const quantos=(tipo,...n)=>vivos().reduce((s,e)=>s+(!e.dead&&e.type===tipo&&n.includes(e._gol)?1:0),0);

 /* ═══ Minotauro ═══ Colado gira o machado; de longe abaixa os chifres e corre até bater em algo. */
 function minotauro(e,dt,px,py,alvo,mult){
  const c=CFG.minotauro,i=c.corre,d=dist(e,alvo),ms=dt*1000;
  if(e._gol==='arma'){if(e._golT>200)e._ang=rumo(e,alvo);entre(e,'hit',0,4);if(e._golT<=0){fase(e,'gira',c.gira);e._pegou=new Set();som('hit');triggerScreenShake(3,140)}return}
  if(e._gol==='gira'){
   entre(e,'hit',5,9);andar(e,alvo.x,alvo.y,e.speed*1.5,dt,mult);
   bater(e,p=>dist(e,p)<c.lamina+p.radius*.5,e.damage*1.1,p=>empurra(p,rumo(e,p),70));
   if(e._golT<=0){fase(e,'volta',c.volta);const x=e.x+cos(e._ang)*34,y=e.y+16+sin(e._ang)*20;marca('fenda',x,y,1500);marca('poeira',x,y,520);spawnParts(x,y,'#b9aecb',9,58);triggerScreenShake(5,170);som('hit')}return;
  }
  if(e._gol==='volta'){entre(e,'hit',10,13);if(e._golT<=0)solta(e);return}
  if(e._gol==='raspa'){
   if(e._golT>i.trava)e._ang=rumo(e,alvo);olhar(e,e._ang);pose(e,'surge',e._golT>i.raspa*.75?0:1+F(e._golT/130)%2);
   if(F(e._golT/130)!==F((e._golT+ms)/130)){const x=e.x-cos(e._ang)*16,y=e.y+e.radius;spawnParts(x,y,'#b9aecb',3,38);marca('casco',x,y,900,{a:e._ang})}
   if(e._golT<=0){fase(e,'corre',i.dura);e._pegou=new Set();e._corri=0;som('windup')}return;
  }
  if(e._gol==='corre'){
   const v=i.vel*mult*min(1,.45+e._corri/90),x=e.x,y=e.y,w=g.MXWorld.bounds;e._corri+=v*dt;
   e.x+=cos(e._ang)*v*dt;e.y+=sin(e._ang)*v*dt;pose(e,'surge',3+F(e._corri/12)%6);olhar(e,e._ang);
   if(F(e._corri/26)!==F((e._corri-v*dt)/26)){const s=F(e._corri/26)%2?1:-1,x=e.x-cos(e._ang)*18-sin(e._ang)*7*s,y=e.y+e.radius+cos(e._ang)*4*s;marca('casco',x,y,1100,{a:e._ang});marca('poeira',x,y,380);spawnParts(x,y,'#b9aecb',1,30)}
   bater(e,p=>dist(e,p)<e.radius+p.radius*.6+10,e.damage*i.dano,p=>{empurra(p,e._ang,120,320);triggerScreenShake(6,200);som('hit')});
   for(const o of vivos())if(o!==e&&!o.dead&&!e._pegou.has(o)&&dist(e,o)<e.radius+o.radius){
    e._pegou.add(o);o._lastDamageSource='direct';o._lastDamageOwner=null;const a=rumo(e,o);o.x+=cos(a)*26;o.y+=sin(a)*20;o.takeDmg(o.maxHp*i.horda);
   }
   const parede=e.x<w.l+6||e.x>w.r-6||e.y<w.t+2||e.y>w.b-4,pedra=!parede&&solidos().find(o=>!o.dead&&o.type!=='rune'&&hypot(o.x-e.x,o.y-e.y)<(o.radius||18)+e.radius*.7&&A(virar(atan2(o.y-e.y,o.x-e.x)-e._ang))<1.1);
   if((parede||pedra)&&e._corri>40){
    e.x=x-cos(e._ang)*8;e.y=y-sin(e._ang)*8;fase(e,'tonto',c.tonto);triggerScreenShake(9,320);som('rupture');marca('fenda',e.x+cos(e._ang)*30,e.y+e.radius+sin(e._ang)*16,2000);marca('poeira',e.x+cos(e._ang)*26,e.y+e.radius,620);
    spawnParts(e.x+cos(e._ang)*24,e.y+sin(e._ang)*18,'#d9d4c8',16,90);spawnLevelUpNotice(e.x,e.y-56,'TONTO!',0);g.MXGreciaChao?.vibra?.(.5);return;
   }
   if(e._golT<=0)fase(e,'freia',c.freia);return;
  }
  if(e._gol==='freia'){pose(e,'surge',4);e.x+=cos(e._ang)*130*parte(e)*dt;if(e._golT<=0)solta(e);return}
  if(e._gol==='tonto'){pose(e,'surge',9+F((c.tonto-e._golT)/170)%3);if(e._golT<=0){solta(e);e._cd=500}return}
  if(e._cd<=0&&d<c.perto){e._ang=rumo(e,alvo);olhar(e,e._ang);fase(e,'arma',c.arma);recarrega(e,c.recarga);return}
  if(e._cd<=0&&d>i.de&&d<i.ate&&naTela(e)&&quantos(e.type,'raspa','corre')<2){e._ang=rumo(e,alvo);olhar(e,e._ang);fase(e,'raspa',i.raspa);recarrega(e,c.recarga*1.25);return}
  andar(e,px,py,e.speed,dt,mult);
 }

 /* ═══ Carpideira ═══ Mantém distância, puxa o ar e grita num leque. Encurralada, arranha. */
 function carpideira(e,dt,px,py,alvo,mult){
  const c=CFG.carpideira,q=c.garra,d=dist(e,alvo);
  if(e._gol==='puxa'){if(e._golT>260)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,3);if(e._golT<=0){fase(e,'grito',c.grito);e._pegou=new Set();gritar(e)}return}
  if(e._gol==='grito'){
   pose(e,'hit',4+F((c.grito-e._golT)/70)%5);const k=min(1,parte(e)*1.7);
   bater(e,p=>noArco(e,p,c.alcance*k,c.cone),e.damage*.95,p=>{frear(p,c.lento);empurra(p,e._ang,84,300)});
   if(e._golT<=0)fase(e,'volta',c.volta);return;
  }
  if(e._gol==='volta'){entre(e,'hit',9,11);if(e._golT<=0)solta(e);return}
  if(e._gol==='ergue'){entre(e,'surge',0,3);e._ang=rumo(e,alvo);if(e._golT<=0){fase(e,'rasga',q.rasga);e._pegou=new Set()}return}
  if(e._gol==='rasga'){entre(e,'surge',4,5);e.x+=cos(e._ang)*150*dt;e.y+=sin(e._ang)*150*dt;bater(e,p=>noArco(e,p,q.alcance,q.cone),e.damage*.8);if(e._golT<=0)fase(e,'recolhe',q.volta);return}
  if(e._gol==='recolhe'){entre(e,'surge',6,7);if(e._golT<=0)solta(e);return}
  if(d<q.perto&&(e._garraCd||0)<=0){e._ang=rumo(e,alvo);olhar(e,e._ang);fase(e,'ergue',q.ergue);e._garraCd=1700;return}
  e._garraCd=(e._garraCd||0)-dt*1000;
  if(e._cd<=0&&d<c.alcance*.92&&naTela(e)){e._ang=rumo(e,alvo);olhar(e,e._ang);fase(e,'puxa',c.puxa);recarrega(e,c.recarga);return}
  if(d>c.longe)andar(e,px,py,e.speed,dt,mult);
  else if(d<c.foge)andar(e,2*e.x-alvo.x,2*e.y-alvo.y,e.speed*.75,dt,mult);
  else{const a=rumo(e,alvo)+PI/2*e._lado;andar(e,e.x+cos(a)*30,e.y+sin(a)*30,e.speed*.55,dt,mult)}
 }
 function gritar(e){
  const c=CFG.carpideira;som('grecia','grito');triggerScreenShake(4,300);
  for(let i=0;i<4;i++)ondas.push({x:e.x,y:e.y-14,a:e._ang,ms:-i*120,dur:430,ate:c.alcance,cone:c.cone,dono:e});
  for(let i=0;i<3;i++)ondas.push({x:e.x,y:e.y-14,a:e._ang+(i-1)*c.cone*.62,ms:-60-(i===1?0:130),dur:640,ate:c.alcance,cone:0,rosto:1,n:i,dono:e});
  for(const o of vivos())if(o!==e&&!o.dead&&dist(o,e)<c.raioIra){if(o._gol==='estatua')acordar(o);if(PASSOS[o.type]&&o.type!=='carpideira')o._ira=c.ira}
 }

 /* ═══ Cria de Argos ═══ Mira, trava e solta o raio, que gira devagar atrás de quem corre. */
 function argos(e,dt,px,py,alvo,mult){
  const c=CFG.argos,d=dist(e,alvo);
  if(e._gol==='mira'){
   if(e._golT>c.trava)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,5);
   if(e._golT<=0){fase(e,'raio',c.raio);e._toques=new Map();som('grecia','raio');triggerScreenShake(2,160)}return;
  }
  if(e._gol==='raio'){
   pose(e,'hit',6+F((c.raio-e._golT)/60)%4);const f=virar(rumo(e,alvo)-e._ang),v=c.giro*dt;e._ang+=max(-v,min(v,f));olhar(e,e._ang);
   const r=e._raio=tracar(e,c.alcance);
   for(const p of herois()){const u=e._toques.get(p)||0;if(e._golT<u-c.entre||!u)if(naReta(p,r)){e._toques.set(p,e._golT||1);p.takeDmg(e.damage*(u?c.resto:c.dano));marcarElemento(p,'arcane',260)}}
   if(F(e._golT/40)%2)spawnParts(r.x2,r.y2,'#ff8fc4',2,44);if(F(e._golT/70)!==F((e._golT+dt*1000)/70))marca('queima',r.x2,r.y2+8,1100);
   if(e._golT<=0){fase(e,'volta',c.volta);e._raio=null}return;
  }
  if(e._gol==='volta'){entre(e,'hit',10,13);if(e._golT<=0)solta(e);return}
  if(e._cd<=0&&d<c.longe+90&&naTela(e)&&quantos(e.type,'mira','raio')<c.juntos){e._ang=rumo(e,alvo);olhar(e,e._ang);fase(e,'mira',c.mira);recarrega(e,c.recarga);return}
  if(d>c.longe)andar(e,px,py,e.speed,dt,mult);
  else if(d<c.foge)andar(e,2*e.x-alvo.x,2*e.y-alvo.y,e.speed*.9,dt,mult);
  else{const a=rumo(e,alvo)+PI/2*e._lado;andar(e,e.x+cos(a)*30,e.y+sin(a)*30,e.speed*.6,dt,mult)}
 }
 const olho=e=>({x:e.x+cos(e._ang)*15,y:e.y-15+sin(e._ang)*7});
 /* O raio para na primeira coisa sólida: colunas e estátuas servem de abrigo. */
 function tracar(e,al,origem=olho(e)){
  const {x,y}=origem,ca=cos(e._ang),sa=sin(e._ang),b=g.MXWorld.bounds;let L=al;
  if(ca>0)L=min(L,(b.r+14-x)/ca);else if(ca<0)L=min(L,(b.l-14-x)/ca);if(sa>0)L=min(L,(b.b+10-y)/sa);else if(sa<0)L=min(L,(b.t-34-y)/sa);
  for(const o of solidos()){if(o.dead||o.type==='rune')continue;const dx=o.x-x,dy=o.y-14-y,f=dx*ca+dy*sa,l=A(dy*ca-dx*sa),r=(o.radius||18)*.8;if(f>10&&f<L+r&&l<r)L=min(L,max(12,f-r*.5))}
  L=max(12,L);return {x,y,a:e._ang,L,x2:x+ca*L,y2:y+sa*L};
 }
 function naReta(p,r,larg=CFG.argos.larg){const dx=p.x-r.x,dy=p.y-10-r.y,f=dx*cos(r.a)+dy*sin(r.a),l=A(dy*cos(r.a)-dx*sin(r.a));return f>-4&&f<r.L+4&&l<larg+p.radius*.6}

 /* ═══ Hoplita de Pedra ═══ Chega como estátua, acorda e avança atrás do escudo. */
 function acordar(e){if(e._gol!=='estatua')return;fase(e,'acorda',CFG.hoplita.acorda);spawnParts(e.x,e.y-14,'#d9d4c8',9,52);spawnParts(e.x,e.y-10,'#c78aee',5,40);marca('poeira',e.x,e.y+e.radius,560)}
 function hoplita(e,dt,px,py,alvo,mult){
  const c=CFG.hoplita,d=dist(e,alvo);
  if(e._gol==='estatua'){pose(e,'surge',e._golT<700&&F(e._golT/90)%2?1:0);if(e._golT<=0||d<c.perto)acordar(e);return}
  if(e._gol==='acorda'){entre(e,'surge',1,9);if(e._golT<=0)solta(e);return}
  e._ang??=rumo(e,alvo);
  if(e._gol==='arma'){if(e._golT>200)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,4);if(e._golT<=0){fase(e,'estoca',c.estoca);e._pegou=new Set();marca('poeira',e.x-cos(e._ang)*12,e.y+e.radius,360);som('dash')}return}
  if(e._gol==='estoca'){
   entre(e,'hit',5,6);e.x+=cos(e._ang)*c.avanco*mult*dt;e.y+=sin(e._ang)*c.avanco*mult*dt;
   bater(e,p=>g.MXSinais.naFaixa(p,e.x,e.y,e._ang,c.lanca,c.larg),e.damage);if(e._golT<=0)fase(e,'volta',c.volta);return;
  }
  if(e._gol==='volta'){entre(e,'hit',7,11);if(e._golT<=0)solta(e);return}
  // Vira devagar: dar a volta nele vale a pena.
  const f=virar(rumo(e,alvo)-e._ang),v=2.1*mult*dt;e._ang=virar(e._ang+max(-v,min(v,f)));olhar(e,e._ang);
  if(e._cd<=0&&d<c.alcance&&A(f)<.5){fase(e,'arma',c.arma);recarrega(e,c.recarga);return}
  if(d>c.alcance*.62)andar(e,px,py,e.speed*(A(f)>.9?.4:1),dt,mult);
 }
 const PASSOS={minotauro,carpideira,argos,hoplita};

 function step(e,dt,px,py){
  const f=PASSOS[e.type];if(!f)return false;
  if(e._sorte===undefined){
   e._sorte=Math.random();e._lado=Math.random()<.5?-1:1;e._cd=600+Math.random()*1200;e._gol=null;e._golT=0;e._pegou=new Set();
   if(e.type==='hoplita'&&!e._acordado){e.dir=Math.random()<.5?'left':'down';fase(e,'estatua',CFG.hoplita.estatua*(.7+.6*e._sorte))}
  }
  const alvo=perto(e);if(!alvo)return true;
  let mult=campaignStatusEffects.updateEnemy(e,dt);const ms=dt*1000;if(e.dead)return true;
  if(e._ira>0){e._ira-=ms;mult*=1.32;e._aro='#c98aff';if(e._ira<=0)e._aro=null}
  e._cd-=ms*(e._ira>0?1.3:1);if(e._gol)e._golT-=ms;if(e._aviso>0)e._aviso-=ms;
  f(e,dt,px,py,alvo,mult);
  const w=g.MXWorld;e.x=max(14,min(w.w-14,e.x));e.y=max(w.bounds.t-20,min(w.h-16,e.y));
  return true;
 }
 function bloqueia(e,dano){
  const direto=e._lastDamageSource!=='summon'&&e._lastDamageSource!=='pet';
  if(e.type==='minotauro')return e._gol==='tonto'?dano*CFG.minotauro.bonus:dano;
  if(e.type==='argos')return e._gol==='mira'||e._gol==='raio'?dano*CFG.argos.bonus:dano;
  if(e.type!=='hoplita')return dano;
  const c=CFG.hoplita;if(e._gol==='estatua'){if(e._golT>260)e._golT=260;return dano*c.casca}
  if(e._gol||e.frozen||!direto||e._ang===undefined)return dano;
  const dono=e._lastDamageOwner;if(!dono||!Number.isFinite(dono.x)||A(virar(rumo(e,dono)-e._ang))>c.arco)return dano;
  if(!(e._aviso>0)){e._aviso=1000;spawnLevelUpNotice(e.x,e.y-44,'ESCUDO!',0);spawnParts(e.x+cos(e._ang)*18,e.y-8+sin(e._ang)*12,'#ffe9a8',6,48);marca('estalo',e.x+cos(e._ang)*20,e.y-10+sin(e._ang)*12,190,{cima:1})}
  return dano*c.bloqueio;
 }
 const semToque=e=>PASSOS[e.type]&&(e._gol==='volta'||e._gol==='estatua'||e._gol==='acorda'||e._gol==='tonto');

 /* ═══ Desenho ═══ */
 const caixa=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 /* Moldes prontos uma vez só: a rachadura em três desenhos e quatro tamanhos, e o rosto do pranto. */
 const moldes=new Map(),acaso=(a,b)=>{const n=sin(a*127.1+b*311.7)*43758.5453;return n-F(n)};
 function molde(nome,w,h,fn){let q=moldes.get(nome);if(!q){q=document.createElement('canvas');q.width=w;q.height=h;fn(q.getContext('2d'));moldes.set(nome,q)}return q}
 const fenda=(v,p)=>molde('f'+v+p,132,88,c=>{
  for(const passe of [0,1])for(let r=0;r<7;r++){
   let a=r/7*PI*2+acaso(r,v)*.6,x=66,y=44,L=(28+acaso(r,v+3)*32)*(p+1)/4,grossa=6;
   while(L>0){const n=6+acaso(L,r)*5;for(let i=0;i<n;i+=2){x+=cos(a)*2;y+=sin(a)*1.3;const w=max(1,R(grossa));passe?caixa(c,x-w/2,y-w/2,w,max(1,w-1),'#08050f'):caixa(c,x-w/2-1,y-w/2+1,w+2,w,'#8579a6')}L-=n;grossa*=.76;a+=(acaso(L,v+r)-.5)*1.5}
  }
 });
 const PRANTO=['..aaaaaaa..','.aabbbbbaa.','aabbbbbbbaa','abkkbbbkkba','abkkkbkkkba','abbkkbkkbba','abkbbbbbkba','.akbkkkbka.','.abkkkkkba.','.abkkkkkba.','.aabkkkbaa.','..aabkbaa..','....aaa....'];
 const rosto=()=>molde('pranto',11,13,c=>PRANTO.forEach((l,j)=>[...l].forEach((q,i)=>{if(q!=='.')caixa(c,i,j,1,1,{a:'#7d49b8',b:'#ecd0ff',k:'#1a0d30'}[q])})));
 function pintaMarca(c,o){
  const k=o.ms/o.dur,s=1-k;
  if(o.tipo==='fenda'){c.globalAlpha=min(1,s*2.4);c.drawImage(fenda(o.v,min(3,F(o.ms/45))),R(o.x-66),R(o.y-44));
   // Lascas de piso que pulam e assentam.
   if(o.ms<420)for(let i=0;i<8;i++){const a=i*.785+o.v,r=10+o.ms*.075*(.6+acaso(i,o.v)),h=sin(min(1,o.ms/420)*PI)*(9+acaso(i,4)*12),w=3+i%3;caixa(c,o.x+cos(a)*r,o.y+sin(a)*r*.6-h,w,w,'#17102a');caixa(c,o.x+cos(a)*r,o.y+sin(a)*r*.6-h,w-1,w-1,i&1?'#8a7fa6':'#5d5278')}}
  else if(o.tipo==='casco'){c.globalAlpha=.8*s;const x=cos(o.a),y=sin(o.a);for(let i=0;i<5;i++)caixa(c,o.x-x*i*3-1,o.y-y*i*2.4,5-F(i/2),3,i?'#0d0818':'#2c2440')}
  else if(o.tipo==='poeira'){for(let i=0;i<7;i++){const a=i*.9+o.v,r=5+k*(12+acaso(i,o.v)*13),w=R((6-i%3)*(1-k*.7));if(w<1)continue;c.globalAlpha=.75*s;caixa(c,o.x+cos(a)*r-w/2,o.y+sin(a)*r*.45-k*(6+i%3*5)-w/2,w,w-1,i&1?'#8d82a6':'#c3bad2')}}
  else if(o.tipo==='queima'){c.globalAlpha=min(1,s*1.6);caixa(c,o.x-6,o.y-2,12,4,'#0b0612');caixa(c,o.x-3,o.y-4,7,8,'#0b0612');if(k<.55){caixa(c,o.x-3,o.y-1,6,2,k<.25?'#ffc3dd':'#e8246f');caixa(c,o.x,o.y-2,2,4,k<.25?'#ffffff':'#8d0f4c')}}
  else if(o.tipo==='estalo'){const n=R(5+k*9);c.globalAlpha=1;for(let i=0;i<8;i++){const a=i*PI/4+.2,l=i&1?n*.6:n;for(let q=R(k*n);q<l;q+=3)caixa(c,o.x+cos(a)*q-1,o.y+sin(a)*q-1,i&1?2:3,i&1?2:3,q<l*.5?'#ffffff':'#ffd98a')}}
 }
 /* Na queda do chefe o mundo está parado: raio, grito e aviso no chão saem da frente da cena. */
 const emCena=()=>!!g.MXDerrota?.ativa?.();
 function under(c,t){
  if(marcas.length){c.save();for(const o of marcas)if(!o.cima)pintaMarca(c,o);c.restore()}
  const S=g.MXSinais;if(!S||emCena())return;
  // O raio clareia o piso por onde passa.
  for(const e of vivos())if(!e.dead&&e._raio){const r=e._raio,x=cos(r.a),y=sin(r.a);c.save();for(const [w,al] of [[34,.1],[20,.16]]){c.globalAlpha=al;for(let d=4;d<r.L;d+=12)caixa(c,r.x+x*d-w/2,r.y+16+y*d-w*.3+F((t*.03+d)%3),w,w*.6,'#ff5a9c')}c.restore()}
  for(const e of vivos()){
   if(e.dead||!e._gol||e.frozen||!PASSOS[e.type])continue;const k=parte(e),y=e.y+e.radius*.6;
   if(e._gol==='arma'&&e.type==='minotauro')S.elipse(c,e.x,y,CFG.minotauro.lamina,CFG.minotauro.lamina*.72,k);
   else if(e._gol==='raspa')S.faixa(c,e.x,y,e._ang,CFG.minotauro.corre.ate,CFG.minotauro.corre.larg,k);
   else if(e._gol==='puxa')S.leque(c,e.x,y,e._ang,CFG.carpideira.cone,18,CFG.carpideira.alcance,k);
   else if(e._gol==='arma'&&e.type==='hoplita')S.faixa(c,e.x,y,e._ang,CFG.hoplita.lanca+20,CFG.hoplita.larg,k);
   else if(e._gol==='mira')mira(c,tracar(e,CFG.argos.alcance),e._golT<=CFG.argos.trava,t);
  }
 }
 /* Fio de mira do olho: pontilhado enquanto procura, cheio quando trava. */
 function mira(c,r,trava,t){
  c.save();c.globalAlpha=trava?.95:.55;const p=trava?F(t/60)%2:0;
  // Travou: quatro cantos fecham em volta do lugar que vai queimar.
  if(trava){const n=9+F(t/50)%3*2;for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){caixa(c,r.x2+a*n-(a>0?5:0),r.y2+b*n*.8,6,2,'#ff4f97');caixa(c,r.x2+a*n,r.y2+b*n*.8-(b>0?4:0),2,6,'#ff4f97')}}
  for(let d=6;d<r.L;d+=trava?6:12){const x=r.x+cos(r.a)*(d+(trava?0:t*.05%12)),y=r.y+sin(r.a)*(d+(trava?0:t*.05%12));caixa(c,x-1,y-1,trava?4:3,trava?3:2,trava?(p?'#fff':'#ff4f97'):'#ff8fc4')}
  c.restore();
 }
 /* Raio em pixels: casca escura, corpo rosa e miolo branco que treme. `larg` engrossa para a Medusa. */
 function feixe(c,r,t,larg=9,cs=['#7a0f4a','#e8246f','#ff9ac6','#ffffff']){
  const ca=cos(r.a),sa=sin(r.a),n=F(r.L/4);c.save();
  for(let q=0;q<4;q++){const l=larg*[1.25,.95,.6,.28][q];for(let i=0;i<=n;i++){const v=l+sin(i*.9-t*.05+q)*l*.22,d=i*4;caixa(c,r.x+ca*d-(A(ca)>.7?2:v),r.y+sa*d-(A(ca)>.7?v:2),A(ca)>.7?5:v*2,A(ca)>.7?v*2:5,cs[q])}}
  // Dois fios de luz se trançam em volta do miolo, e a pupila estoura em pontas.
  for(const f of [0,PI])for(let d=8;d<r.L;d+=6){const v=sin(d*.09-t*.022+f)*larg*1.05;caixa(c,r.x+ca*d-sa*v-1,r.y+sa*d+ca*v-1,3,3,cos(d*.09-t*.022+f)>0?cs[3]:cs[2])}
  for(let i=0;i<8;i++){const a=i*PI/4+(F(t/50)&1)*.39,l=larg*(i&1?1.1:1.9);for(let d=3;d<l;d+=3)caixa(c,r.x+cos(a)*d-1,r.y+sin(a)*d-1,3,3,d<l*.5?cs[3]:cs[2])}
  for(let i=0;i<9;i++){const a=r.a+PI+(i-4)*.36+sin(t*.02+i)*.2,d=6+(t*.08+i*7)%18;caixa(c,r.x2+cos(a)*d-2,r.y2+sin(a)*d-2,4,4,cs[1+i%3])}
  c.restore();
 }
 function ents(c,t){
  const l=[];if(emCena())return l;
  for(const e of vivos())if(!e.dead&&e._raio)l.push({y:e._raio.a>0?max(e.y+2,e._raio.y2):e.y-2,fn:()=>feixe(c,e._raio,t)});
  return l;
 }
 /* Grito: frentes de som dentadas que abrem no leque, sem círculo nenhum. */
 function over(c,t){
  if(marcas.length){c.save();for(const o of marcas)if(o.cima)pintaMarca(c,o);c.restore()}
  if(emCena())return;
  for(const e of vivos()){
   if(e.dead||!e._gol||!PASSOS[e.type]||e.frozen)continue;const a=e._ang,k=parte(e);
   if(e._gol==='gira'){ // o vento do machado vai até onde ele corta de verdade
    const L=CFG.minotauro.lamina,g0=a-k*PI*2*1.15;c.save();for(const s of [0,PI])for(let i=0;i<13;i++){const q=i/12,b=g0+s+q*1.5,r=L*(.74+q*.16),w=R(3+(1-q)*5);c.globalAlpha=(1-q)*.85;caixa(c,e.x+cos(b)*r-w/2,e.y+6+sin(b)*r*.72-w/2,w,w,q<.2?'#ffffff':q<.5?'#c9d3f0':'#8f6fb8')}c.restore();
   }else if(e._gol==='corre'&&e._corri>50){ // riscos de vento dos dois lados
    c.save();c.globalAlpha=.6;for(let i=0;i<6;i++){const l=(i-2.5)*9,d=18+(t*.4+i*23)%46,x=e.x-cos(a)*d-sin(a)*l,y=e.y-6-sin(a)*d+cos(a)*l*.8;for(let q=0;q<4;q++)caixa(c,x-cos(a)*q*5-1,y-sin(a)*q*5-1,4,2,q?'#9a8fc0':'#efeaff')}c.restore();
   }else if(e._gol==='estoca'){ // a ponta fura o ar até o alcance da lança
    const r=44+min(1,k*1.7)*(CFG.hoplita.lanca-44);c.save();for(let m=0;m<3;m++){c.globalAlpha=(1-m*.28)*(1-k*.5);for(let q=-3;q<=3;q++){const d=r-m*12-A(q)*5,l=q*(3.4-m*.6);if(d>30)caixa(c,e.x+cos(a)*d-sin(a)*l-2,e.y-4+sin(a)*d+cos(a)*l-2,q?4:7,q?3:4,m?'#a88fe0':q?'#e6dcff':'#ffffff')}}c.restore();
   }
  }
  for(const o of ondas){
   if(o.ms<0||o.dono.dead)continue;
   if(o.rosto){ // rostos do pranto voam no meio do grito
    const k=o.ms/o.dur,r=24+(o.ate-34)*(1-(1-k)**1.6),l=sin(o.ms*.014+o.n*2)*7,x=o.x+cos(o.a)*r-sin(o.a)*l,y=o.y+sin(o.a)*r*.86+cos(o.a)*l,s=1.2+k*.9;c.save();c.globalAlpha=min(1,(1-k)*2.2);
    for(let q=1;q<5;q++){const d=q*8*s*.8,w=R((7-q)*s*.8);caixa(c,x-cos(o.a)*d-w/2,y-sin(o.a)*d-w/2+sin(o.ms*.02+q)*2,w,w,q<3?'#9a5fd0':'#54308a')}
    c.imageSmoothingEnabled=false;c.drawImage(rosto(),R(x-5.5*s),R(y-6.5*s),R(11*s),R(13*s));c.restore();continue;
   }const k=o.ms/o.dur,r=18+(o.ate-18)*k,n=max(4,R(r*o.cone/4.4));c.save();c.globalAlpha=.9*(1-k*k);
   for(let i=-n;i<=n;i++){const a=o.a+i/n*o.cone*.96,dente=[0,3,6,3][(i+n)%4],q=r-dente,x=o.x+cos(a)*q,y=o.y+14+sin(a)*q*.8-14*(1-k);caixa(c,x-2,y-2,5,4,k<.3?'#fff':k<.65?'#e6c2ff':'#9a5fd0');if(!((i+n)&1))caixa(c,x-cos(a)*7-2,y-sin(a)*6-1,4,3,k<.5?'#a874d8':'#5d348c')}
   c.restore();
  }
 }
 function tick(dt){
  // Congelou com o raio aceso: o raio apaga e, quando o gelo solta, só resta o cansaço.
  for(const e of vivos())if(e._raio&&(e.frozen||e._gol!=='raio')){e._raio=null;if(e._gol==='raio')fase(e,'volta',CFG.argos.volta)}
  for(const l of [ondas,marcas]){for(const o of l)o.ms+=dt*1000;for(let i=l.length-1;i>=0;i--)if(l[i].ms>l[i].dur||l[i].dono?.dead)l.splice(i,1)}
 }
 g.MXGregos={TIPOS,CFG,step,bloqueia,semToque,tick,under,ents,over,tracar,naReta,feixe,mira,acordar,ondas,marcas,reset(){ondas.length=marcas.length=0}};
})(globalThis);
