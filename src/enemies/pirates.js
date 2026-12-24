/* Piratas do Navio dos Afogados: grumete, pistoleiro, bucaneiro e caranguejo.
   Enemy.update chama MXPirates.step; o resto (barris rolando, linha de mira e
   poeira da explosão) vive aqui e é desenhado pelo laço principal. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,PI}=Math;
 const TIPOS=Object.freeze(['grumete','pistoleiro','bucaneiro','caranguejo']);
 const CFG=Object.freeze({
  // O grumete arma o sabre, trava a direção e dá um bote curto.
  grumete:Object.freeze({alcance:92,arma:290,bote:230,volta:260,recarga:1500,impulso:330,sabre:25}),
  // O pistoleiro aponta: a linha no chão segue o herói e trava antes do tiro.
  pistoleiro:Object.freeze({perto:190,longe:300,mira:1050,trava:380,volta:420,recarga:2300,tiro:470,vida:1500}),
  bucaneiro:Object.freeze({perto:150,longe:270,arma:620,volta:480,pega:600,recarga:4300,limite:6}),
  barril:Object.freeze({vel:178,pavio:2100,raio:12,explode:66,heroi:1.3,pirata:.62,chefe:.03,vida:1}),
  // O caranguejo vira devagar; a pinça segura 70% do que vem pela frente.
  caranguejo:Object.freeze({giro:1.55,arco:1.12,bloqueio:.3,alcance:64,arma:640,golpe:240,volta:520,recarga:1900,cone:.95,pinca:78}),
 });
 const barris=[],estouros=[],VIDA=560;
 const herois=()=>typeof campaignSharedPlayers==='function'?campaignSharedPlayers():[];
 const virar=a=>{while(a>PI)a-=PI*2;while(a<-PI)a+=PI*2;return a};
 const perto=e=>herois().reduce((m,p)=>!m||hypot(p.x-e.x,p.y-e.y)<hypot(m.x-e.x,m.y-e.y)?p:m,null);
 const duracao=e=>g.InimigosNormais?.duracaoGolpe(e.type)||600;
 // O caranguejo escolhe o quadro na mão: 0 e 1 armam, 2 e 3 acertam, 4 e 5 voltam.
 const quadro=(e,q)=>{e.golpeAnim=duracao(e)*(1-(q+.5)/6)};
 // Os outros passam por todos os quadros entre "de" e "ate" enquanto a fase corre.
 const anima=(e,de,ate,n,k=1-e._pirT/e._pirM)=>{e.golpeAnim=duracao(e)*(1-(de+min(ate-de,F(max(0,k)*(ate-de+1)))+.5)/n)};
 const olhar=(e,a)=>{const x=cos(a),y=sin(a);e.dir=A(x)>A(y)?(x>0?'right':'left'):(y>0?'down':'up')};
 function andar(e,x,y,vel,dt,mult){
  const dx=x-e.x,dy=y-e.y,d=hypot(dx,dy);if(d<1)return;
  e.x+=dx/d*vel*mult*dt;e.y+=dy/d*vel*mult*dt;
 }
 function fase(e,nome,ms){e._pir=nome;e._pirT=ms;e._pirM=ms}

 function grumete(e,dt,px,py,alvo,mult){
  const c=CFG.grumete,d=hypot(alvo.x-e.x,alvo.y-e.y);
  if(e._pir==='arma'){
   anima(e,0,3,12);
   if(e._pirT<=0){fase(e,'bote',c.bote);e._feridos=new Set();g.MXPixelFx&&spawnParts(e.x,e.y+e.radius,'#cfe8e4',4,30)}
   return;
  }
  if(e._pir==='bote'){
   anima(e,4,7,12);
   const k=e._pirT/c.bote;e.x+=cos(e._ang)*c.impulso*k*mult*dt;e.y+=sin(e._ang)*c.impulso*k*mult*dt;
   for(const p of herois()){
    if(e._feridos?.has(p))continue;
    const q=hypot(p.x-e.x,p.y-e.y);
    if(q<e.radius+p.radius+c.sabre&&A(virar(atan2(p.y-e.y,p.x-e.x)-e._ang))<.9){(e._feridos||=new Set()).add(p);p.takeDmg(e.damage)}
   }
   if(e._pirT<=0)fase(e,'volta',c.volta);
   return;
  }
  if(e._pir==='volta'){anima(e,8,11,12);if(e._pirT<=0){e._pir=null;e.golpeAnim=0}return}
  if(d<c.alcance&&e._cd<=0){
   e._ang=atan2(alvo.y-e.y,alvo.x-e.x);olhar(e,e._ang);fase(e,'arma',c.arma);e._cd=c.recarga*(.8+.4*e._sorte);return;
  }
  // Sem golpe pronto, ele ronda em vez de grudar no herói.
  if(e._cd>0&&d<e.radius+alvo.radius+20){const a=atan2(alvo.y-e.y,alvo.x-e.x)+PI/2*e._lado;olhar(e,a-PI/2*e._lado);andar(e,e.x+cos(a)*30,e.y+sin(a)*30,e.speed*.45,dt,mult);return}
  // O bando se abre em leque em vez de vir em fila.
  let a=atan2(py-e.y,px-e.x);if(d>120)a+=(e._sorte-.5)*1.15*min(1,(d-120)/140);
  andar(e,e.x+cos(a)*60,e.y+sin(a)*60,e.speed,dt,mult);
 }

 function pistoleiro(e,dt,px,py,alvo,mult){
  const c=CFG.pistoleiro,d=hypot(alvo.x-e.x,alvo.y-e.y);
  if(e._pir==='mira'){
   if(e._pirT>c.trava)e._ang=atan2(alvo.y-e.y,alvo.x-e.x);
   olhar(e,e._ang);
   // Levanta a arma em quatro quadros; na trava, a pederneira faísca.
   if(e._pirT>c.trava)anima(e,0,3,14,(c.mira-e._pirT)/420);else anima(e,4,5,14,1-e._pirT/c.trava);
   if(e._pirT<=0){
    const x=e.x+cos(e._ang)*24,y=e.y-6+sin(e._ang)*14,b=new EnemyProj(x,y,e._ang,e.damage*.85,'#8cf5e0','bala');
    projs.push(b);spawnParts(x,y,'#d5fff0',5,42);spawnParts(x,y,'#7a8796',5,24);
    e.x-=cos(e._ang)*5;e.y-=sin(e._ang)*5;g.Audio?.reforged?.('hit');fase(e,'volta',c.volta);
   }
   return;
  }
  if(e._pir==='volta'){anima(e,6,13,14);if(e._pirT<=0){e._pir=null;e.golpeAnim=0}return}
  if(e._cd<=0&&d<c.longe+70&&(!g.MXCamera||MXCamera.visible(e,-8))){fase(e,'mira',c.mira);e._cd=c.recarga*(.85+.5*e._sorte);return}
  if(d>c.longe)andar(e,px,py,e.speed,dt,mult);
  else if(d<c.perto)andar(e,2*e.x-alvo.x,2*e.y-alvo.y,e.speed*.8,dt,mult);
  else{const a=atan2(alvo.y-e.y,alvo.x-e.x)+PI/2;andar(e,e.x+cos(a)*30*e._lado,e.y+sin(a)*30*e._lado,e.speed*.5,dt,mult)}
 }

 function bucaneiro(e,dt,px,py,alvo,mult){
  const c=CFG.bucaneiro,d=hypot(alvo.x-e.x,alvo.y-e.y);
  if(e._pir==='arma'){
   anima(e,0,6,14);
   if(e._pirT<=0){rolar(e);e._semBarril=true;fase(e,'volta',c.volta)}
   return;
  }
  if(e._pir==='volta'){anima(e,7,13,14);if(e._pirT<=0){e._pir=null;e.golpeAnim=0}return}
  // Pouco antes de poder arremessar de novo, ele puxa outro barril das costas.
  if(e._pir==='pega'){e.emergindo=true;anima(e,0,7,8);if(e._pirT<=0){e._pir=null;e.golpeAnim=0;e.emergindo=false;e._semBarril=false}return}
  if(e._semBarril&&e._cd<=c.pega){olhar(e,atan2(alvo.y-e.y,alvo.x-e.x));fase(e,'pega',c.pega);return}
  if(!e._semBarril&&e._cd<=0&&d<c.longe+60&&barris.length<c.limite&&(!g.MXCamera||MXCamera.visible(e,-4))){
   e._ang=atan2(alvo.y-e.y,alvo.x-e.x);olhar(e,e._ang);fase(e,'arma',c.arma);e._cd=c.recarga*(.85+.4*e._sorte);return;
  }
  if(d>c.longe)andar(e,px,py,e.speed,dt,mult);
  else if(d<c.perto)andar(e,2*e.x-alvo.x,2*e.y-alvo.y,e.speed*.9,dt,mult);
  else andar(e,px,py,e.speed*.35,dt,mult);
 }

 function caranguejo(e,dt,px,py,alvo,mult){
  const c=CFG.caranguejo,d=hypot(alvo.x-e.x,alvo.y-e.y),mira=atan2(alvo.y-e.y,alvo.x-e.x);
  e._ang??=mira;
  if(e._pir==='arma'){
   quadro(e,e._pirT>c.arma*.5?0:1);olhar(e,e._ang);
   if(e._pirT<=0){
    fase(e,'golpe',c.golpe);triggerScreenShake(2,110);spawnParts(e.x+cos(e._ang)*34,e.y+sin(e._ang)*26,'#ff8a5c',7,50);
    for(const p of herois())if(hypot(p.x-e.x,p.y-e.y)<c.pinca+p.radius*.5&&A(virar(atan2(p.y-e.y,p.x-e.x)-e._ang))<c.cone)p.takeDmg(e.damage*1.15);
   }
   return;
  }
  if(e._pir==='golpe'){quadro(e,e._pirT>c.golpe*.5?2:3);if(e._pirT<=0)fase(e,'volta',c.volta);return}
  if(e._pir==='volta'){quadro(e,e._pirT>c.volta*.5?4:5);if(e._pirT<=0){e._pir=null;e.golpeAnim=0}return}
  const falta=virar(mira-e._ang),passo=c.giro*mult*dt;
  e._ang=virar(e._ang+max(-passo,min(passo,falta)));olhar(e,e._ang);
  if(d<c.alcance+alvo.radius&&A(falta)<.5&&e._cd<=0){fase(e,'arma',c.arma);e._cd=c.recarga;return}
  // Enquanto ainda está virando ele quase não sai do lugar: é a hora de dar a volta.
  if(d>c.alcance*.7)andar(e,px,py,e.speed*(A(falta)>.8?.35:1),dt,mult);
 }
 const PASSOS={grumete,pistoleiro,bucaneiro,caranguejo};

 /* Devolve true quando o pirata cuidou do próprio movimento neste quadro. */
 function step(e,dt,px,py){
  const f=PASSOS[e.type];if(!f)return false;
  if(e._sorte===undefined){e._sorte=Math.random();e._lado=Math.random()<.5?-1:1;e._cd=500+Math.random()*1100;e._pir=null;e._pirT=0}
  const alvo=perto(e);if(!alvo)return true;
  const mult=campaignStatusEffects.updateEnemy(e,dt),ms=dt*1000;
  if(e.dead)return true;
  e._cd-=ms;if(e._pir)e._pirT-=ms;
  if(e._aviso>0)e._aviso-=ms;
  f(e,dt,px,py,alvo,mult);
  const w=g.MXWorld;e.x=max(14,min(w.w-14,e.x));e.y=max(205,min(w.h-16,e.y));
  return true;
 }

 /* A pinça do caranguejo: dano de frente cai para 30%. */
 function bloqueia(e,dano){
  if(e.type!=='caranguejo'||e._ang===undefined||e.frozen||e._lastDamageSource==='summon'||e._lastDamageSource==='pet'||e._explodindo)return dano;
  const dono=e._lastDamageOwner;if(!dono||!Number.isFinite(dono.x))return dano;
  if(A(virar(atan2(dono.y-e.y,dono.x-e.x)-e._ang))>CFG.caranguejo.arco)return dano;
  if(!(e._aviso>0)){e._aviso=900;spawnLevelUpNotice(e.x,e.y-34,'PINÇA!',0);spawnParts(e.x+cos(e._ang)*20,e.y+sin(e._ang)*14,'#ffd9a8',5,46)}
  return dano*CFG.caranguejo.bloqueio;
 }

 function rolar(e){
  const c=CFG.barril,x=e.x+cos(e._ang)*22,y=e.y+6+sin(e._ang)*14;
  barris.push({x,y,vx:cos(e._ang)*c.vel,vy:sin(e._ang)*c.vel,ms:0,giro:0,radius:c.raio,dano:e.damage,dono:e,
   hp:c.vida,maxHp:c.vida,dead:false,objectiveTarget:true,noNecroRewards:true,kind:'barril',type:'barril',damageable:true,
   takeDmg(){explodir(this);return 0}});
 }
 function explodir(b){
  if(b.dead)return;b.dead=true;b.hp=0;
  const c=CFG.barril;
  estouros.push({x:b.x,y:b.y,ms:0});spawnParts(b.x,b.y,'#ff9a3c',14,96);spawnParts(b.x,b.y,'#7a5039',9,82);
  triggerScreenShake(5,210);g.Audio?.reforged?.('rupture');
  for(const p of herois())if(hypot(p.x-b.x,p.y-b.y)<c.explode+p.radius*.5)p.takeDmg(b.dano*c.heroi);
  const lista=typeof enemies!=='undefined'?enemies:[];
  for(const e of lista){
   if(e.dead||hypot(e.x-b.x,e.y-b.y)>c.explode+e.radius*.5)continue;
   // A pólvora não escolhe lado: também fere quem veio no mesmo bote.
   e._explodindo=true;e._lastDamageSource='direct';e.takeDmg(e.maxHp*c.pirata);e._explodindo=false;
  }
  for(const o of barris)if(!o.dead&&o!==b&&hypot(o.x-b.x,o.y-b.y)<c.explode)o.ms=max(o.ms,c.pavio-120);
 }
 function tick(dt){
  const c=CFG.barril,ms=dt*1000,w=g.MXWorld;
  for(const b of barris){
   if(b.dead)continue;
   b.ms+=ms;b.x+=b.vx*dt;b.y+=b.vy*dt;b.giro+=hypot(b.vx,b.vy)*dt;
   const q=w.bounds,bateu=b.x<q.l+8||b.x>q.r-8||b.y<q.t+4||b.y>q.b-4||
    w.props.some(o=>!o.dead&&o.type!=='rune'&&hypot(o.x-b.x,o.y-b.y)<o.radius+b.radius*.6);
   if(bateu||b.ms>=c.pavio||herois().some(p=>hypot(p.x-b.x,p.y-b.y)<p.radius+b.radius))explodir(b);
  }
  for(let i=barris.length-1;i>=0;i--)if(barris[i].dead)barris.splice(i,1);
  for(const o of estouros)o.ms+=ms;
  while(estouros.length&&estouros[0].ms>VIDA)estouros.shift();
 }
 const caixa=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),w,h)};
 /* Marcas no chão, embaixo de todo mundo. */
 function under(c,t){
  if(typeof enemies==='undefined')return;
  for(const e of enemies){
   if(e.dead||!e._pir)continue;
   if(e.type==='pistoleiro'&&e._pir==='mira'){
    // Tracejado de pixels do cano até o fim do alcance; fica cheio quando trava.
    const trava=e._pirT<=CFG.pistoleiro.trava,x=e.x+cos(e._ang)*18,y=e.y+4+sin(e._ang)*14,n=30;
    c.save();c.globalAlpha=trava?.9:.5;
    for(let i=0;i<n;i++){
     const d=i*13+(trava?0:F(t/60)%13),k=trava?3:2;
     if(!trava&&i%2)continue;
     caixa(c,x+cos(e._ang)*d,y+sin(e._ang)*d,k*2,k,trava?(F(t/70)%2?'#fff3d8':'#ff6a55'):'#ff9d7a');
    }
    c.restore();
   }else if(e.type==='caranguejo'&&e._pir==='arma'){
    const k=1-e._pirT/e._pirM,al=CFG.caranguejo.pinca,cone=CFG.caranguejo.cone;
    c.save();c.globalAlpha=.28+.4*k;
    for(let q=0;q<3;q++){const r=al*(q===2?1:(q+1)/3*k+.12);for(let i=-9;i<=9;i++){const a=e._ang+i/9*cone;caixa(c,e.x+cos(a)*r,e.y+8+sin(a)*r*.8,q===2?5:4,q===2?3:2,q===2?'#ffd08a':'#ff7a52')}}
    c.restore();
   }else if(e.type==='bucaneiro'&&e._pir==='arma'){
    c.save();c.globalAlpha=.55;for(let i=1;i<9;i++){const d=i*22+F(t/40)%22;caixa(c,e.x+cos(e._ang)*d-2,e.y+8+sin(e._ang)*d-1,6,3,'#ffb35c')}c.restore();
   }
  }
 }
 /* Barris e explosões entram na mesma ordem de profundidade dos corpos. */
 function ents(c,t){
  const S=g.MXShipGround,lista=[];
  for(const b of barris)lista.push({y:b.y+6,fn(){
   const deita=A(b.vx)>A(b.vy),q=F(b.giro/(deita?8:9)*(b.vx<0&&deita?-1:1))&3,im=S?.imagem((deita?'tampa_':'barril_')+q);
   caixa(c,b.x-14,b.y+8,28,5,'#0508108c');
   c.save();c.imageSmoothingEnabled=false;c.translate(R(b.x),R(b.y));
   if(im?.naturalWidth)c.drawImage(im,-20,deita?-22:-16,39,deita?36:30);else caixa(c,-14,-9,28,18,'#7a5039');
   c.restore();
   // O pavio acelera quando está perto de estourar.
   const falta=CFG.barril.pavio-b.ms,pisca=F(b.ms/(falta<600?55:110))%2;
   caixa(c,b.x+(deita?-1:15),b.y-(deita?27:5),3,6,'#d8c39a');caixa(c,b.x+(deita?-3:13)+pisca,b.y-(deita?31:9),6,5,pisca?'#fff3b0':'#ff8a35');
  }});
  for(const o of estouros)lista.push({y:o.y-4,fn(){
   const k=o.ms/VIDA,r=CFG.barril.explode,im=S?.imagem('estouro_'+min(6,F(k*7))),l=o.lado||112;
   if(k<.6){c.globalAlpha=1-k/.6;g.MXPixelFx?.ring(c,o.x,o.y+6,r*(.4+k),r*(.4+k)*.62,'#ffd08a',3,.45,.9);c.globalAlpha=1}
   if(im?.naturalWidth){c.save();c.imageSmoothingEnabled=false;c.drawImage(im,R(o.x-l/2),R(o.y-l*.62),l,l);c.restore()}
  }});
  return lista;
 }
 g.MXPirates={TIPOS,CFG,util:{virar,olhar,andar},step,bloqueia,tick,under,ents,explodir,rolar,barris,estouros,
  alvos:()=>barris.filter(b=>!b.dead),reset(){barris.length=0;estouros.length=0}};
})(globalThis);
