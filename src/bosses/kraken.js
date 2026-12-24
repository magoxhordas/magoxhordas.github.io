/* Kraken do Porão: mini-chefe da onda 28 e chefe do Modo Chefão.
   O corpo é uma folha de quadros; os oito braços são tentáculos vivos, com os pés no convés:
   ele anda pisando, e o braço que bate é um dos oito, que sai de baixo do corpo até o alvo.
   Todo golpe avisa no chão antes de machucar. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,exp,PI}=Math;
 const u01=k=>max(0,min(1,k)),suave=k=>k*k*(3-2*k),mist=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a);
 const volta=a=>{while(a>PI)a-=PI*2;while(a<-PI)a+=PI*2;return a};
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const CFG=Object.freeze({
  // Medidas da folha assets/bosses/kraken/corpo.png, repetidas de scripts/lib/kraken.cjs.
  folha:{w:104,h:112,pe:100,cx:52},braco:{len:134,grosso:15,px:92,py:62,passo:210,sobeCorpo:14},
  faixa:{arma:860,arma2:420,bate:150,preso:600,entre:230,volta:360,compr:300,larg:21,dano:1},
  varre:{arma:640,gira:420,volta:260,raio:140,meio:1.75,dano:.72},
  tinta:{arma:880,jato:460,raio:262,meio:.44,dano:.6,poca:5200,lento:1500},
  mergulho:{desce:620,aviso:820,raio:46,dano:.95,volta:900,saida:78,urro:760},
  puxao:{arma:780,vai:170,erra:520,puxa:460,morde:220,volta:380,compr:430,larg:16,dano:.35,mordida:.75},
  barris:{arma:760,voo:900,fim:420,raio:48,dano:.75},
  giro:{arma:820,roda:2300,tonto:1250,raio:152,vel:104,cada:420,dano:.45},
 });
 const NOMES={faixa:'TENTÁCULO!',puxao:'ELE VAI TE PUXAR!',barris:'BARRIS NO AR!',giro:'REDEMOINHO!',tinta0:'TINTA!'};
 const pocas=[],lancas=[],gotas=[],barris=[],marcas=[];let adeus=null;
 const imagens={};
 const img=n=>{const im=imagens[n]??=Object.assign(new Image(),{src:'assets/bosses/kraken/'+n+'.png'});return im.complete&&im.naturalWidth?im:null};
 img('corpo');
 const M=()=>g.MXTentaculo;
 const mundo=()=>({w:g.MXWorld?.w||W,h:g.MXWorld?.h||H});
 const herois=()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
 const escotilhas=()=>g.MXWorld?.arena==='ship'&&g.MXShipGround?g.MXShipGround.escotilhas(g.MXWorld):[[.25,.55],[.5,.42],[.75,.55]].map(([a,b])=>({x:mundo().w*a,y:mundo().h*b}));
 const som=n=>g.Audio?.reforged?.(n,'kraken');
 const espirra=(x,y,n,forca,cores=['#a37248','#5d4030','#e2b070'])=>{for(let i=0;i<n;i++)gotas.push({x,y,dx:rnd(-1,1)*forca,dy:rnd(-.5,.6)*forca,ms:-rnd(0,60),dur:rnd(280,540),s:2+F(rnd(0,4)),h:rnd(.4,1.1)*forca,c:cores[i%cores.length]})};
 const empurra=(p,x,y,n)=>{if(n>=20&&g.MXDevorador)return void g.MXDevorador.lanca(p,x*n,y*n,220,false);p.x+=x*n;p.y+=y*n;if(typeof clampCampaignEntity==='function')clampCampaignEntity(p,p.radius)};

 /* Gelo e marca de quebra: param o chefe por um instante, nunca para sempre. */
 function efeitos(b,dt){
  const ms=dt*1000;b._degelo=max(0,(b._degelo||0)-ms);
  if(b.slowed&&(b.slowTimer-=ms)<=0)b.slowed=false;
  if(b.flashTimer>0)b.flashTimer-=ms;
  if(b.frozen){
   if(b._degelo>0){b.frozen=false;b.frozenTimer=0}
   else{b.frozenTimer=min(540,b.frozenTimer||540);campaignStatusEffects.updateFrozen(b,dt);if(!b.frozen)b._degelo=2400;return true}
  }
  return false;
 }
 function espolio(b,id,nome,cor,mortes,artefato,fim='derrotado'){
  if(typeof CombatJuiceSystem!=='undefined')CombatJuiceSystem.morteDeChefe({alvo:b,x:b.x,y:b.y});
  if(typeof RunStats!=='undefined')RunStats.recordBossEnd({id,name:nome,victory:true,playerIndex:b._lastDamageOwner?.idx||0});
  kills+=mortes;if(artefato)CampProgressionSystem.awardCampaignArtifact(artefato,b);
  const {w,h}=mundo(),lx=v=>max(60,min(w-60,v)),ly=v=>max(212,min(h-56,v));
  for(let i=0;i<16;i++)spawnCoin(lx(b.x+rnd(-55,55)),ly(b.y+rnd(-10,62)),F(b.xpVal/16));
  const l=['semente_erva','pedra','madeira','semente_tomate','semente_trigo'];
  for(let i=0;i<8;i++){const it=l[F(Math.random()*l.length)];globalInventory[it]=(globalInventory[it]||0)+1;spawnLootFlyAnim(b.x+rnd(-30,30),b.y,it)}
  showInvNotif(`${nome} ${fim}! +8 itens!`);savePersistentData();
  spawnParts(b.x,b.y,cor,34,120);triggerScreenShake(24,700);
 }

 /* ── Oito braços com os pés no convés ── */
 class Bracos{
  constructor(x,y){
   const c=CFG.braco;this.rot=0;this.vx=this.vy=0;this.x=x;this.y=y;
   this.l=Array.from({length:8},(_,i)=>{
    const a=PI/8+i*PI/4,b=M()?new (M().Tentaculo)({x,y,z:8,len:c.len,grosso:c.grosso,a}):{len:c.len,fora:1,ponta:()=>({x,y,z:0}),passo(){return this}};
    b.conta=150;b.i=i;b.ang=a;b.curto=c.len*(.62+.3*A(cos(a)));b.len=b.curto;b.quer=c.len;b.curva=(i%2?1:-1)*.7;return b;
   });
   this.pisa();
  }
  ideal(b,k=1){const c=CFG.braco;return {x:this.x+cos(b.ang)*c.px*k,y:this.y+sin(b.ang)*c.py*k}}
  pisa(){for(const b of this.l){b.pe=this.ideal(b);b.sobe=0;b.passoMs=-1}}
  /* O braço mais virado para o ângulo `a`, fora os que já estão em `fora`. */
  perto(a,fora=[]){return this.l.filter(b=>!fora.includes(b.i)).reduce((m,b)=>!m||A(volta(b.ang+this.rot-a))<A(volta(m.ang+this.rot-a))?b:m,null).i}
  /* `papel(b)` devolve a pose de quem está ocupado; os outros andam. */
  passo(dt,x,y,t,papel){
   const c=CFG.braco,ms=dt*1000;if(dt>0){const f=1-exp(-9*dt);this.vx+=((x-this.x)/dt-this.vx)*f;this.vy+=((y-this.y)/dt-this.vy)*f}
   this.x=x;this.y=y;let andando=this.l.filter(b=>b.passoMs>=0).length;
   for(const b of this.l){
    const q=papel?.(b);b.x=x+cos(b.ang+this.rot)*24;b.y=y+10+sin(b.ang+this.rot)*10;b.z=q?.z??9;
    b.len+=max(-1500*dt,min(2600*dt,(q?.len??b.curto)-b.len));b.fora=q?.fora??1;
    if(q){b.solto=0;b.passoMs=-1;b.sobe=0;b.pe=this.ideal(b);b.passo(dt,q.pose,q.mola);continue}
    // Pisa de novo quando o corpo se afasta; vizinhos nunca saem do chão juntos.
    const o=this.ideal(b),d=hypot(o.x-b.pe.x,(o.y-b.pe.y)*1.4);
    if(b.passoMs<0&&d>30&&andando<3&&this.l[(b.i+1)&7].passoMs<0&&this.l[(b.i+7)&7].passoMs<0||d>120&&b.passoMs<0){b.passoMs=0;b.de={...b.pe};andando++}
    if(b.passoMs>=0){
     b.passoMs+=ms;const k=u01(b.passoMs/c.passo),e=suave(k);b.pe={x:mist(b.de.x,o.x+this.vx*.13,e),y:mist(b.de.y,o.y+this.vy*.13,e)};b.sobe=sin(k*PI)*.62;
     if(k>=1){b.passoMs=-1;b.sobe=0;espirra(b.pe.x,b.pe.y+2,2,14,['#8a7a66','#c9b896'])}
    }
    b.solto=min(1,(b.solto??1)+dt*3);
    if(M())b.passo(dt,M().pisada(b.x,b.y,b.len,b.pe.x,b.pe.y,{alto:b.sobe,curva:b.curva+.16*sin(t*.0021+b.i*1.9),t:t*.001,s:b.i*1.7}),{rigidez:mist(70,190,b.solto),frouxo:.45,freio:.8});
   }
  }
  /* Braços de trás e da frente, na ordem de pintura. */
  ordem(){const y=b=>sin(b.frente??(b.ang+this.rot));return {tras:this.l.filter(b=>y(b)<-.02).sort((a,b)=>y(a)-y(b)),frente:this.l.filter(b=>y(b)>=-.02).sort((a,b)=>y(a)-y(b))}}
 }

 class BossKraken{
  constructor(wave){
   const {w}=mundo();this.x=w/2;this.y=270;this.wave=wave;
   this.hp=this.maxHp=2600+wave*130;this.speed=40+wave*.55;this.damage=38+wave*3.2;
   this.radius=44;this.xpVal=170+wave*22;this.dead=false;this.type='boss_kraken';this.flashTimer=0;
   this.scale=2.5;this.phase=Math.random()*6;this.facing=1;this.facingY=1;this.dir='down';
   this.est='nasce';this.ms=0;this.golpeCd=1450;this.golpeTimer=900;this.vez=0;this.angs=[0];this.golpe=[];this.acertou=false;this.phase2=false;this.moveDx=0;this.moveDy=1;this.t=0;this.dor=0;this.dorCd=0;this.salta=0;
  }
  troca(e){this.est=e;this.ms=0;this.acertou=false}
  get diveState(){return ['desce','fundo'].includes(this.est)||this.est==='nasce'&&this.ms<CFG.mergulho.volta?'diving':'ground'}
  get embaixo(){return this.est==='fundo'||this.est==='nasce'&&this.ms<CFG.mergulho.volta}
  /* Braço cravado, puxão que errou e tontura são as brechas para bater. */
  get aberto(){const c=CFG.faixa,p=CFG.puxao;return this.est==='tonto'||this.est==='faixa'&&this.ms>this.arma+c.bate||this.est==='puxao'&&!this.preso&&this.ms>p.arma+p.vai}
  nascer(){
   this.nasceu=true;const l=herois()[0]||player,e=escotilhas();
   const o=e.filter(q=>hypot(q.x-l.x,q.y-l.y)>130).sort((a,b)=>hypot(a.x-l.x,a.y-l.y)-hypot(b.x-l.x,b.y-l.y))[0]||e[0];
   this.x=o.x;this.y=o.y;this.br=new Bracos(this.x,this.y);this.troca('nasce');
  }
  update(dt,px,py){
   if(this.hp<=0){pagarAmeacaDoChefe(this);this.dead=true;this._dropLoot();return}
   if(!this.nasceu)this.nascer();
   if(this.est!=='fundo'&&this.est!=='nasce'&&efeitos(this,dt))return;
   const ms=dt*1000,dx=px-this.x,dy=py-this.y,d=hypot(dx,dy)||1;this.t+=ms;this.ms+=ms;this.golpeTimer-=ms*(this.slowed?.6:1);this.dor=max(0,this.dor-ms);this.dorCd=max(0,this.dorCd-ms);
   if(!this.phase2&&this.hp<this.maxHp*.5&&this.est==='anda'){
    this.phase2=true;this.speed*=1.3;this.golpeCd=1050;this._furia=true;triggerScreenShake(10,420);
    spawnLevelUpNotice(this.x,this.y-120,'KRAKEN ENFURECIDO',0);this.troca('mergulha0');
   }
   const olha=()=>{this.moveDx=dx;this.moveDy=dy;this.facing=dx<0?-1:1;this.facingY=dy<0?-1:1;this.dir=A(dx)>A(dy)*.85?(dx<0?'left':'right'):dy<0?'up':'down'};
   const passo=this[this.est];if(passo)passo.call(this,dt,px,py,dx,dy,d,olha);
   if(!this.dead)this.br.passo(dt,this.x,this.y,this.t,this.embaixo?()=>({pose:()=>[0,PI/2],fora:.03,z:-30}):b=>this.papel(b));
  }
  /* ── O que cada braço faz agora ── */
  papel(b){
   const T=M();if(!T)return null;
   const P=T.poses,m=this.ms,s=b.i*1.7,seg=this.t*.001,n=this.golpe.indexOf(b.i),a=this.angs[0];b.frente=null;
   // No mergulho os braços da frente vão para os lados e deixam o rosto aparecer.
   const beira=cos(b.ang)>=0?0:PI,aba=beira+atan2(sin(b.ang-beira),cos(b.ang-beira))*.42;
   if(this.est==='desce'){const k=u01(m/CFG.mergulho.desce);return {pose:P.coroa(aba,seg,s,1-k*.6),fora:1-suave(k)*.97,z:mist(8,-26,k),mola:{rigidez:130}}}
   if(this.est==='nasce'){const q=m-CFG.mergulho.volta;if(q<250)return {pose:P.coroa(aba,seg,s,.45),fora:.1+.9*suave(u01(q/210)),len:150,mola:{rigidez:160}};return null}
   if(this.est==='mergulha0')return {pose:P.coroa(aba,seg,s,1),mola:{rigidez:90}};
   if(this.est==='giro'){
    const c=CFG.giro,k=m<c.arma?suave(u01(m/c.arma)):1,an=b.ang+this.br.rot;
    return {len:mist(CFG.braco.len,c.raio+8,k),pose:m<c.arma?u=>[an+u*1.5*k,u<.2?.5*cos(u/.2*PI):.06+.5*k*u]:u=>[an-u*1.25,u<.18?.42*cos(u/.18*PI):.05+.05*sin(seg*20+s+u*6)],mola:{rigidez:m<c.arma?110:520,frouxo:.4,freio:.85}};
   }
   if(this.est==='tonto')return {pose:P.murcho(b.ang+.12*sin(seg*2+s)),len:118,mola:{rigidez:60,freio:.6}};
   if(n<0)return null;
   if(this.est==='faixa'){
    const c=CFG.faixa;b.frente=a;
    if(m<this.arma)return {pose:P.armado(a,seg,suave(u01(m/(this.arma*.5)))*(m>this.arma-110?1.2:1)),len:c.compr*.72,mola:{rigidez:130,freio:.8}};
    if(m<this.arma+c.bate)return {pose:P.chao(a,seg,s,0),len:c.compr,mola:{rigidez:900,frouxo:.5,freio:.62}};
    if(m<this.arma+c.bate+this.preso_)return {pose:P.chao(a,seg,s,1),len:c.compr,mola:{rigidez:420,frouxo:.5,freio:.6}};
    return null;
   }
   if(this.est==='varre'){
    const c=CFG.varre,k=u01((m-c.arma)/c.gira),L=this.lado,q=a+L*c.meio*(suave(k)*2-1)-L*n*.55;b.frente=m<c.arma?a-L*1.3:q;
    if(m<c.arma)return {pose:T.entre(P.armado(a-L*c.meio,seg,.8),P.rente(a-L*(c.meio+.2)-L*n*.4,L*.9),suave(u01((m/c.arma-.35)/.5))),len:c.raio+20-n*22,mola:{rigidez:120,freio:.85}};
    if(m<c.arma+c.gira+90)return {pose:P.rente(q+L*.28,L*1.05),len:c.raio+24-n*22,mola:{rigidez:680,frouxo:.6,freio:.8}};
    return null;
   }
   if(this.est==='puxao'){
    const c=CFG.puxao,q=m-c.arma;b.frente=a;
    if(q<0)return {pose:P.lanca(a,suave(u01(m/(c.arma*.55)))),len:176,mola:{rigidez:130,freio:.8}};
    if(this.preso){const k=u01((this.ms-this.pegouEm)/c.puxa);return {pose:P.rente(a),len:max(74,mist(this.alcance,74,suave(k))),mola:{rigidez:700,frouxo:.3,freio:.9}}}
    if(q<c.vai+c.erra)return {pose:q<c.vai?P.rente(a):P.chao(a,seg,s,.5),len:c.compr,mola:{rigidez:900,frouxo:.25,freio:.9}};
    return null;
   }
   if(this.est==='barris'){
    const c=CFG.barris,L=n%2?1:-1,q=a+L*1.35,k=suave(u01(m/(c.arma*.6)));b.frente=q;
    // Braços abertos para os lados, com o barril na ponta; na hora do arremesso eles chicoteiam para a frente.
    if(m<c.arma)return {pose:u=>[q+L*.3*k*u,.9+.45*k+.12*sin(seg*9+n)*u-max(0,u-.7)*4.6],len:164,mola:{rigidez:110,freio:.85}};
    if(m<c.arma+220)return {pose:u=>[a+L*.5*(1-u),1.05-u*1.3],len:176,mola:{rigidez:560,frouxo:.4,freio:.7}};
   }
   return null;
  }
  /* ── Estados ── */
  nasce(){
   const c=CFG.mergulho;
   if(!this.acertou&&this.ms>=c.volta){this.acertou=true;this.irrompe()}
   if(this.ms>=c.volta+c.urro){this.troca('anda');this.golpeTimer=450}
  }
  irrompe(){
   const c=CFG.mergulho;triggerScreenShake(12,520);som('rupture');g.MXNavio?.jato(this.x,this.y+10,{alto:150});espirra(this.x,this.y+8,26,120);espirra(this.x,this.y+8,18,96,['#bdf5e2','#5fc7ae','#eafff8']);
   spawnParts(this.x,this.y,'#a37248',12,110);spawnParts(this.x,this.y,'#bdf5e2',12,96);this.br.pisa();
   for(const p of herois())if(g.MXSinais.noElipse(p,this.x,this.y+8,c.saida,c.saida*.72))danoChefe(this,p,this.damage*c.dano);
  }
  anda(dt,px,py,dx,dy,d,olha){
   olha();const v=this.speed*(this.slowed?.62:1);
   if(d>92){this.x+=dx/d*v*dt;this.y+=dy/d*v*dt}
   if(this.golpeTimer>0)return;
   if(d<128&&this.vez%3!==2){this.vez++;return this.comeca('varre',dx,dy)}
   const seq=this.phase2?['faixa','giro','barris','puxao','tinta0','mergulha0','faixa']:['faixa','barris','tinta0','puxao','mergulha0','giro'];
   let q=seq[this.vez++%seq.length];
   if(q==='faixa'&&d>330||q==='tinta0'&&d>300)q=d<CFG.puxao.compr?'puxao':'barris';
   this.comeca(q,dx,dy);
  }
  /* Escolhe os braços que vão bater e avisa quem está jogando. */
  comeca(q,dx,dy){
   const a=atan2(dy,dx);this.angs=[a];this.lado=this.vez%2?1:-1;this.preso=null;this.mordeu=false;this.troca(q);
   if(q==='faixa'){this.serie=this.phase2?3:1;this.arma=CFG.faixa.arma;this.preso_=this.serie>1?CFG.faixa.entre:CFG.faixa.preso;this.golpe=[this.br.perto(a)]}
   else if(q==='varre'){const i=this.br.perto(a);this.golpe=[i,this.br.perto(a,[i])]}
   else if(q==='puxao')this.golpe=[this.br.perto(a)];
   else if(q==='barris'){const i=this.br.perto(a-1.35),j=this.br.perto(a+1.35,[i]);this.golpe=[i,j]}
   else this.golpe=[];
   if(q!=='mergulha0')som('windup');
   if(NOMES[q])spawnLevelUpNotice(this.x,this.y-150,q==='faixa'&&this.phase2?'TRÊS TENTÁCULOS!':NOMES[q],0);
  }
  fim(k=1){this.golpe=[];this.troca('anda');this.golpeTimer=this.golpeCd*k*rnd(.85,1.15)}
  /* ── Martelada: um braço sobe, treme e desce como chicote. Na fúria são três seguidas ── */
  faixa(dt,px,py,dx,dy,d,olha){
   const c=CFG.faixa,t=this.ms;
   if(t<this.arma*.42){olha();this.angs=[atan2(dy,dx)]}
   if(!this.acertou&&t>=this.arma+c.bate){
    this.acertou=true;triggerScreenShake(9,260);som('hit');this.salta=1;const a=this.angs[0];
    if(typeof BossModifierSystem!=='undefined')BossModifierSystem.golpeForte(this,this.x,this.y,this.damage);
    for(let i=2;i<8;i++){const x=this.x+cos(a)*c.compr*i/7,y=this.y+14+sin(a)*c.compr*i/7;spawnParts(x,y,i%2?'#a37248':'#bdf5e2',3,54);espirra(x,y,5,40+i*5);marcas.push({x,y:y+3,a,i,ms:0})}
    for(const p of herois())if(g.MXSinais.naFaixa(p,this.x,this.y+14,a,c.compr,c.larg))danoChefe(this,p,this.damage*c.dano);
   }
   if(t>this.arma+c.bate+this.preso_){
    if(this.serie>1){const u=this.golpe[0];this.serie--;this.troca('faixa');this.angs=[atan2(dy,dx)];this.arma=c.arma2;this.preso_=this.serie>1?c.entre:c.preso;this.golpe=[this.br.perto(this.angs[0],[u])];return}
    if(t>this.arma+c.bate+this.preso_+c.volta)this.fim();
   }
  }
  varre(dt,px,py,dx,dy,d,olha){
   const c=CFG.varre,t=this.ms,a=this.angs[0];if(t<c.arma*.4){olha();this.angs=[atan2(dy,dx)]}
   if(t>=c.arma&&t<c.arma+c.gira){
    if(!this.acertou){this.acertou=true;this.pegos=new Set();triggerScreenShake(6,c.gira);som('hit')}
    const q=a+this.lado*c.meio*(suave((t-c.arma)/c.gira)*2-1);
    if(F(t/32)!==F((t-dt*1000)/32))espirra(this.x+cos(q)*c.raio*rnd(.5,1),this.y+14+sin(q)*c.raio*rnd(.5,1)*.8,3,40);
    for(const p of herois())if(!this.pegos.has(p)&&g.MXSinais.noLeque(p,this.x,this.y+12,q-this.lado*.2,.42,0,c.raio)){this.pegos.add(p);danoChefe(this,p,this.damage*c.dano);const b=atan2(p.y-this.y,p.x-this.x);empurra(p,cos(b)-sin(q)*this.lado*.7,sin(b)+cos(q)*this.lado*.7,34)}
   }
   if(t>c.arma+c.gira+c.volta)this.fim(.8);
  }
  /* ── Puxão: o braço dispara longe, agarra e traz para a mordida ── */
  puxao(dt,px,py,dx,dy,d,olha){
   const c=CFG.puxao,t=this.ms;if(t<c.arma*.45){olha();this.angs=[atan2(dy,dx)]}
   const a=this.angs[0],b=this.br.l[this.golpe[0]],q=t-c.arma;
   if(q<0)return;
   if(!this.acertou){this.acertou=true;som('hit');triggerScreenShake(5,200)}
   if(!this.preso&&q<c.vai+90){
    const alc=c.compr*u01(q/c.vai);
    // Quem está no meio da esquiva escapa do agarrão.
    const p=herois().find(h=>!h._dashActive&&g.MXSinais.naFaixa(h,this.x,this.y+14,a,alc,c.larg));
    if(p){this.preso=p;this.pegouEm=t;this.alcance=max(90,min(c.compr,hypot(p.x-b.x,p.y-b.y)));danoChefe(this,p,this.damage*c.dano);triggerScreenShake(6,200);espirra(p.x,p.y,8,40,['#94346b','#f3c7ba','#5a1c52']);spawnLevelUpNotice(p.x,p.y-50,'PEGOU!',0)}
   }
   if(this.preso){
    const p=this.preso,k=u01((t-this.pegouEm)/c.puxa),f=t-this.pegouEm-c.puxa;if(p.dead){this.preso=null;return this.fim()}
    if(k<1){const L=max(74,mist(this.alcance,74,suave(k)));p.x=b.x+cos(a)*L;p.y=b.y+sin(a)*L;if(typeof clampCampaignEntity==='function')clampCampaignEntity(p,p.radius);if(F(t/50)!==F((t-dt*1000)/50))espirra(p.x,p.y+14,2,20)}
    else if(!this.mordeu){this.mordeu=true;danoChefe(this,p,this.damage*c.mordida);triggerScreenShake(9,240);som('rupture');espirra(p.x,p.y,12,60,['#7d1424','#c23b45','#f3c7ba']);empurra(p,cos(a),sin(a),64)}
    if(f>c.morde+c.volta){this.preso=null;this.mordeu=false;this.fim()}
    return;
   }
   if(q>c.vai+c.erra+c.volta)this.fim(.8);
  }
  /* ── Barris: dois braços erguem a carga do porão e arremessam ── */
  barris(dt,px,py,dx,dy,d,olha){
   const c=CFG.barris,t=this.ms;if(t<c.arma*.6){olha();this.angs=[atan2(dy,dx)]}
   if(!this.acertou&&t>=c.arma){
    this.acertou=true;som('hit');const l=herois(),n=this.phase2?5:3;
    for(let i=0;i<n;i++){const h=l[i%max(1,l.length)]||{x:px,y:py},an=i*2.4+this.t,r=i<l.length?0:64+i*18,o=this.dentro(h.x+cos(an)*r,h.y+sin(an)*r*.75),b=this.br.l[this.golpe[i%2]].ponta();barris.push({ox:b.x,oy:b.y-b.z,x:o.x,y:o.y,ms:-i*110,dur:c.voo,dono:this,i})}
   }
   if(t>c.arma+c.fim)this.fim();
  }
  /* ── Redemoinho: braços abertos, girando atrás do herói; no fim ele fica tonto ── */
  giro(dt,px,py,dx,dy,d,olha){
   const c=CFG.giro,t=this.ms,k=u01((t-c.arma)/c.roda);if(t<c.arma){olha();return}
   this.br.rot=PI*2*4*(k<.12?k*k/.24:k-.06)/.94*this.lado;
   if(!this.acertou){this.acertou=true;this.tique=new Map();som('rupture');triggerScreenShake(5,c.roda)}
   if(d>16){const v=c.vel*(this.phase2?1.18:1)*(this.slowed?.62:1)*min(1,k*8);const o=this.dentro(this.x+dx/d*v*dt,this.y+dy/d*v*dt,60);this.x=o.x;this.y=o.y}
   if(F(t/38)!==F((t-dt*1000)/38)){const a=rnd(0,PI*2);espirra(this.x+cos(a)*c.raio,this.y+14+sin(a)*c.raio*.72,3,34)}
   for(const p of herois())if(!((this.tique.get(p)||0)>t)&&g.MXSinais.noElipse(p,this.x,this.y+12,c.raio,c.raio*.74)){this.tique.set(p,t+c.cada);danoChefe(this,p,this.damage*c.dano);const a=atan2(p.y-this.y,p.x-this.x);empurra(p,cos(a),sin(a),58)}
   if(k>=1){this.br.rot=0;this.troca('tonto');spawnLevelUpNotice(this.x,this.y-150,'ELE FICOU TONTO · BATA!',0)}
  }
  tonto(){if(this.ms>CFG.giro.tonto)this.fim(.5)}
  tinta0(dt,px,py,dx,dy,d,olha){
   const c=CFG.tinta,t=this.ms;if(t<c.arma*.5){olha();this.angs=[atan2(dy,dx)]}
   if(!this.acertou&&t>=c.arma){
    this.acertou=true;const a=this.angs[0],n=this.phase2?7:5;som('rupture');triggerScreenShake(5,200);this.salta=1;
    for(const p of herois())if(g.MXSinais.noLeque(p,this.x,this.y+6,a,c.meio,0,c.raio)){danoChefe(this,p,this.damage*c.dano);p.slowed=true;p.slowTimer=max(p.slowTimer||0,c.lento)}
    for(let i=0;i<n;i++){const b=a+(i/(n-1)-.5)*c.meio*1.7,r=c.raio*(.42+.5*((i*3+1)%n)/n),q=this.dentro(this.x+cos(b)*r,this.y+6+sin(b)*r*.8);pocas.push({x:q.x,y:q.y,ms:-300-i*25,dur:c.poca,r:30+i%3*5,s:i*1.7})}
    for(let i=0;i<120;i++){const b=a+rnd(-1,1)*c.meio,r=c.raio*rnd(.3,1);gotas.push({x:this.x+cos(a)*24,y:this.y-34,dx:cos(b)*r,dy:sin(b)*r*.8+40,ms:-i*3.2,dur:rnd(300,500),s:rnd(5,15),h:rnd(8,46),c:TINTAS[i%7?i%3:3]})}
   }
   if(t>c.arma+c.jato)this.fim();
  }
  dentro(x,y,m=16){const b=g.MXWorld?.bounds||{l:40,r:mundo().w-40,t:200,b:mundo().h-40};return {x:max(b.l+m,min(b.r-m,x)),y:max(b.t+m*.8,min(b.b-m*.75,y))}}
  mergulha0(){
   if(!this.acertou){this.acertou=true;spawnLevelUpNotice(this.x,this.y-150,'SUMIU NO PORÃO!',0);som('windup')}
   if(this.ms>380)this.troca('desce');
  }
  desce(){
   if(!this.acertou){this.acertou=true;g.MXNavio?.jato(this.x,this.y+14,{alto:90});spawnParts(this.x,this.y+10,'#bdf5e2',14,80);espirra(this.x,this.y+12,18,80)}
   if(this.ms>=CFG.mergulho.desce){this.troca('fundo');this.falta=this.phase2?5:3;this.prox=160}
  }
  fundo(dt,px,py){
   this.prox-=dt*1000;
   if(this.falta>0&&this.prox<=0){
    this.falta--;this.prox=this.phase2?430:560;
    const l=herois(),p=l[this.falta%max(1,l.length)]||{x:px,y:py},vx=(p.x-(p._kx??p.x)),vy=(p.y-(p._ky??p.y));p._kx=p.x;p._ky=p.y;
    const q=this.dentro(p.x+max(-70,min(70,vx*.55)),p.y+max(-60,min(60,vy*.55)));lancas.push({x:q.x,y:q.y,ms:0,s:this.falta*1.7,dono:this});
   }
   if(this.falta<=0&&this.prox<=-520){
    const e=escotilhas().sort((a,b)=>hypot(a.x-px,a.y-py)-hypot(b.x-px,b.y-py))[0];this.x=e.x;this.y=e.y;this.troca('nasce');
   }
  }
  takeDmg(a){
   if(this.embaixo){if(!(this._avisou>performance.now())){this._avisou=performance.now()+700;spawnParts(this.x,this.y,'#bdf5e2',3,30)}return 0}
   if(typeof BossModifierSystem!=='undefined')a=BossModifierSystem.levouDano(this,a);
   if(this.aberto)a*=1.2;
   this.hp-=a;this.flashTimer=110;spawnParts(this.x,this.y-20,'#d8657f',4,38);
   if(a>this.maxHp*.02&&this.dorCd<=0){this.dorCd=1400;this.dor=230}
   if(this.hp<=0&&typeof BossModifierSystem!=='undefined')BossModifierSystem.pagarBonus(this.xpVal,this.x,this.y);
   return a;
  }
  _dropLoot(){
   pocas.length=lancas.length=barris.length=0;this.preso=null;adeus={x:this.x,y:this.y,ms:0,br:this.br,linha:this.linha(),t:this.t};
   g.MXNavio?.jato(this.x,this.y+12,{alto:160,tinta:true});espirra(this.x,this.y-40,40,130,TINTAS);espolio(this,'kraken','Kraken','#c2557c',14);
  }
  /* ── Desenho ── */
  linha(){return {down:0,left:1,right:2,up:3}[this.dir]??0}
  coluna(){
   const m=this.ms,resp=[0,1,2,3,4,5][F(this.t/(this.est==='anda'?150:190)+this.phase)%6];
   if(this.dor>0||this.frozen)return 17;
   switch(this.est){
    case 'faixa':{const c=CFG.faixa;return m<this.arma*.35?7:m<this.arma?8:m<this.arma+c.bate+140?9:m<this.arma+c.bate+this.preso_?10:resp}
    case 'varre':{const c=CFG.varre;return m<c.arma*.4?7:m<c.arma?8:m<c.arma+c.gira?9:resp}
    case 'tinta0':{const c=CFG.tinta;return m<c.arma*.4?13:m<c.arma?14:m<c.arma+220?15:16}
    case 'puxao':{const c=CFG.puxao;return m<c.arma?(m<c.arma*.5?7:8):this.preso?(m-this.pegouEm<c.puxa?11+(F(m/80)&1):this.mordeu&&m-this.pegouEm<c.puxa+160?9:10):m<c.arma+c.vai?9:10}
    case 'barris':{const c=CFG.barris;return m<c.arma*.5?7:m<c.arma?8:m<c.arma+220?9:10}
    case 'giro':return m<CFG.giro.arma?13:8;
    case 'tonto':return 18;
    case 'nasce':return m<CFG.mergulho.volta+170?9:11+(F(m/70)&1);
    case 'mergulha0':case 'desce':return 8;
   }
   return F(this.t/2600+this.phase)%2===0&&this.t%2600<130?6:resp;
  }
  corpo(c,x,y,linha,col,cai=0){
   const im=img('corpo');if(!im)return false;const f=CFG.folha,X=R(x/2)*2-f.cx*2,Y=R(y/2)*2-f.pe*2;
   c.save();c.imageSmoothingEnabled=false;
   if(cai>0){c.beginPath();c.rect(X-20,Y-60,f.w*2+40,f.pe*2+60+6);c.clip()}
   c.drawImage(im,col*f.w,linha*f.h,f.w,f.h,X,Y+R(cai/2)*2,f.w*2,f.h*2);c.restore();return true;
  }
  pinta(c){
   const T=M(),t=this.t,m=this.ms;let cai=0,dx=0,dz=0;
   if(this.est==='desce')cai=suave(u01((m-90)/(CFG.mergulho.desce-120)))*220;
   if(this.est==='nasce'){const q=u01((m-CFG.mergulho.volta)/260);cai=(1-suave(q))*220-sin(q*PI)*22}
   if(this.est==='giro'&&m>CFG.giro.arma)dx=sin(m*.011)*5;
   if(this.est==='tonto'){dx=sin(m*.006)*7;dz=-A(cos(m*.006))*3}
   if(this.dor>0)dx+=sin(this.dor*.12)*4;
   if((this.est==='faixa'&&m<this.arma||this.est==='puxao'&&m<CFG.puxao.arma||this.est==='tinta0'&&m<CFG.tinta.arma)&&m>260)dx+=sin(m*.1)*1.4;
   // O corpo sobe e desce no ritmo das pisadas.
   dz+=-this.br.l.reduce((s,b)=>s+b.sobe,0)*2.2;
   const {tras,frente}=this.br.ordem(),fundo=this.est==='desce'||this.est==='nasce'?{x:this.x,y:this.y+18,rx:62,ry:22}:null;
   for(const b of this.br.l){b.corte=fundo;b.pele=tras.includes(b)&&!this.golpe.includes(b.i)?T?.FUNDO:T?.PELE}
   if(T)T.desenhar(c,tras);
   // Girando, o corpo troca de lado: frente, esquerda, costas e direita.
   const linha=this.est==='giro'&&m>CFG.giro.arma?[0,1,3,2][((F(this.br.rot/(PI/2))%4)+4)%4]:this.linha();
   const ok=this.corpo(c,this.x+dx,this.y+22-CFG.braco.sobeCorpo+dz,linha,this.coluna(),cai);
   if(T)T.desenhar(c,frente);
   if(this.est==='barris'&&m<CFG.barris.arma)for(const i of this.golpe){const b=this.br.l[i],q=b.ponta(),k=u01(m/220);if(k>=1)pintaBarril(c,q.x,q.y-q.z,0)}
   return ok;
  }
  draw(t){
   if(this.embaixo||!this.br)return;
   const c=ctx,f=q=>this.pinta(q),longe=this.est==='puxao'?500:this.est==='faixa'?400:290;
   if(g.MXBodyFx)g.MXBodyFx.paint(this,c,t,f,{lado:longe,cima:340,baixo:longe*.95,pe:22});else f(c);
   const pe=this.y+22;
   // Água em volta de quem sobe ou desce pelo convés.
   if(this.est==='desce'||this.est==='nasce')for(let i=0;i<22;i++){const a=i*.286,q=(t*.002+i*.21)%1;box(c,this.x+cos(a)*(56+q*20)-3,pe+sin(a)*(19+q*8)-2-sin(q*PI)*8,8-q*4,3,i%2?'#d8fff0':'#7fc7ae')}
   const topo=pe-CFG.braco.sobeCorpo-CFG.folha.pe*2+10;
   if(this.est==='tonto')for(let i=0;i<5;i++){const a=t*.005+i*PI*.4;g.MXPixelFx?.star(c,this.x+cos(a)*52,topo+22+sin(a)*13,10,.3,'#ffe27a','#fffbe0')}
   drawHPBar(this.x,topo-6,this.hp/this.maxHp,112);
   if(typeof BossHUD!=='undefined')BossHUD.ancorar(this,this.x,topo-14);
   if(typeof bossHudCobrindo==='undefined'||!bossHudCobrindo){c.save();c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#f3a4b4';c.fillText('KRAKEN DO PORÃO',this.x,topo-16);c.restore()}
  }
 }

 /* ── Chão, lanças, barris e tinta: o navio chama a cada quadro ── */
 const tira=(l,f)=>{for(let i=l.length-1;i>=0;i--)if(f(l[i]))l.splice(i,1)};
 function tick(dt){
  const ms=dt*1000,c=CFG.mergulho;
  for(const p of pocas)p.ms+=ms;tira(pocas,p=>p.ms>p.dur);
  for(const h of herois())if(pocas.some(p=>p.ms>0&&g.MXSinais.noElipse({x:h.x,y:h.y+12,radius:0},p.x,p.y,p.r,p.r*.62))){h.slowed=true;h.slowTimer=max(h.slowTimer||0,180)}
  for(const l of lancas){
   l.ms+=ms;
   if(!l.fura&&l.ms>=c.aviso){
    l.fura=true;triggerScreenShake(6,190);som('hit');spawnParts(l.x,l.y,'#a37248',8,86);spawnParts(l.x,l.y,'#bdf5e2',5,70);espirra(l.x,l.y,14,84);
    if(M())l.corpo=new (M().Tentaculo)({x:l.x,y:l.y,z:-20,len:176,grosso:17,fora:.05,a:l.s});
    for(const h of herois())if(g.MXSinais.noElipse(h,l.x,l.y,c.raio,c.raio*.7))danoChefe(l.dono,h,l.dono.damage*c.dano);
   }
   if(l.corpo){const m=l.ms-c.aviso;l.corpo.fora=m<130?.05+.95*suave(m/130):m<600?1:1-.97*suave(u01((m-600)/290));l.corpo.passo(dt,M().poses.espeta(l.s,l.ms*.001,l.s,suave(u01((m-140)/420))),{rigidez:m<200?420:110,frouxo:.6,freio:.55})}
  }
  tira(lancas,l=>l.ms>c.aviso+900);
  for(const b of barris){
   b.ms+=ms;
   if(!b.fim&&b.ms>=b.dur){
    b.fim=true;const r=CFG.barris.raio;triggerScreenShake(8,240);som('rupture');if(g.MXPirates)g.MXPirates.estouros.push({x:b.x,y:b.y,ms:0,lado:130});spawnParts(b.x,b.y,'#ff9a3c',12,92);espirra(b.x,b.y,14,92);marcas.push({x:b.x,y:b.y,a:b.i,i:b.i,ms:0},{x:b.x+10,y:b.y+8,a:b.i+1.4,i:b.i+2,ms:0});
    for(const h of herois())if(g.MXSinais.noElipse(h,b.x,b.y,r,r*.7))danoChefe(b.dono,h,b.dono.damage*CFG.barris.dano);
   }
  }
  tira(barris,b=>b.fim);
  for(const m of marcas)m.ms+=ms;tira(marcas,m=>m.ms>1900);
  for(const q of gotas)q.ms+=ms;tira(gotas,q=>q.ms>q.dur);if(gotas.length>260)gotas.splice(0,gotas.length-260);
  if(adeus){
   adeus.ms+=ms;const T=M(),k=u01((adeus.ms-620)/900);
   if(T)for(const b of adeus.br.l){b.fora=1-suave(k)*.97;b.z=mist(9,-26,k);b.corte={x:adeus.x,y:adeus.y+18,rx:62,ry:22};b.passo(dt,T.poses.murcho(b.ang),{rigidez:50,freio:.55})}
   if(adeus.ms>1560)adeus=null;
  }
 }
 const chefeVivo=()=>typeof bossMajor!=='undefined'&&bossMajor?.type==='boss_kraken'&&!bossMajor.dead?bossMajor:null;
 function pintaBarril(c,x,y,f){const im=g.MXShipGround?.imagem('barril_'+(f&3));if(im?.naturalWidth){c.save();c.imageSmoothingEnabled=false;c.drawImage(im,R(x-26),R(y-20),52,40);c.restore()}}
 function chao(c,t){
  const S=g.MXSinais,b=chefeVivo();
  for(const m of marcas){
   const k=min(1,(1900-m.ms)/600),ca=cos(m.a),sa=sin(m.a);c.save();c.globalAlpha=.85*k;
   for(let i=-2;i<=2;i++)box(c,m.x+ca*i*8-sa*((i*7+m.i*5)%7-3)-7,m.y+sa*i*8+ca*((i*7+m.i*5)%7-3)-2,14,5,'#0a0708');
   for(let i=0;i<4;i++){const o=(i%2?1:-1)*(9+(i*5+m.i*3)%6),d=(i-1.5)*10;box(c,m.x+ca*d-sa*o-6,m.y+sa*d+ca*o*.8-2,12,5,'#2c1b14');box(c,m.x+ca*d-sa*o-6,m.y+sa*d+ca*o*.8-3,10,3,i%2?'#8a5a38':'#b07c4d')}
   c.restore();
  }
  for(const p of pocas)if(p.ms>0){
   const k=min(1,p.ms/220,(p.dur-p.ms)/700);c.globalAlpha=.88*k;
   for(let j=-5;j<=5;j++){const w=p.r*(.4+.6*k)*Math.sqrt(1-(j/5.6)**2)+sin(j*1.9+p.s)*4;box(c,p.x-w,p.y+j*3.4,R(w*2),4,A(j)>4?'#2a0f3a':'#150820')}
   for(let i=0;i<4;i++){const q=(t*.0005+i*.27+p.s)%1;c.globalAlpha=.7*k*sin(q*PI);box(c,p.x-p.r*.6+(i*23%(p.r*1.2)),p.y-6+(i*7%12),7,2,'#94346b')}
   c.globalAlpha=1;
  }
  for(const l of lancas){
   const k=l.ms/CFG.mergulho.aviso;
   if(k<1){S.elipse(c,l.x,l.y,CFG.mergulho.raio,CFG.mergulho.raio*.7,k);const tr=sin(l.ms*.09)*2*k;for(let i=0;i<6;i++){const a=i*1.05+l.s;box(c,l.x+cos(a)*18*k-6+tr,l.y+sin(a)*10*k,R(12*k)+2,2,'#120a10')}}
   else{const im=g.MXShipGround?.imagem('rombo_1'),q=u01((900-(l.ms-CFG.mergulho.aviso))/260);if(im?.naturalWidth){c.save();c.globalAlpha=q;c.imageSmoothingEnabled=false;c.drawImage(im,R(l.x-42),R(l.y-30),84,61);c.restore()}}
  }
  for(const q of barris)if(q.ms>0){const r=CFG.barris.raio,k=q.ms/q.dur;S.elipse(c,q.x,q.y,r,r*.7,k);c.globalAlpha=.2+.4*k;for(let j=-3;j<=3;j++){const l=r*.46*k*(1-(j/4)**2);box(c,q.x-l,q.y+j*3,l*2,3,'#05080f')}c.globalAlpha=1}
  const vivos=adeus?adeus:b&&b.br&&!b.embaixo?b:null;
  if(vivos&&M()){M().sombra(c,vivos.br.l,.4);const k=adeus?1-u01((adeus.ms-620)/700):1;if(k>.05)for(let j=-4;j<=4;j++){const l=54*k*Math.sqrt(1-(j/4.6)**2);c.globalAlpha=.42;box(c,vivos.x-l,vivos.y+20+j*4,R(l*2),4,'#04070d');c.globalAlpha=1}}
  if(!b)return;
  const m=b.ms,a=b.angs[0];
  if(b.est==='faixa'&&m<b.arma)S.faixa(c,b.x,b.y+14,a,CFG.faixa.compr,CFG.faixa.larg+3,m/b.arma);
  if(b.est==='puxao'&&m<CFG.puxao.arma)S.faixa(c,b.x,b.y+14,a,CFG.puxao.compr,CFG.puxao.larg+3,m/CFG.puxao.arma);
  if(b.est==='varre'&&m<CFG.varre.arma)S.leque(c,b.x,b.y+12,a,CFG.varre.meio,0,CFG.varre.raio,m/CFG.varre.arma);
  if(b.est==='tinta0'&&m<CFG.tinta.arma)S.leque(c,b.x,b.y+6,a,CFG.tinta.meio,26,CFG.tinta.raio,m/CFG.tinta.arma);
  if(b.est==='giro'){const r=CFG.giro.raio;if(m<CFG.giro.arma)S.elipse(c,b.x,b.y+12,r,r*.74,m/CFG.giro.arma);else{c.save();for(let i=0;i<54;i++){const an=i*.349-t*.012*b.lado,d=r*(.62+.4*((i*37%19)/19));c.globalAlpha=.5;const x=b.x+cos(an)*d,y=b.y+14+sin(an)*d*.74;for(let j=0;j<4;j++)box(c,x+sin(an)*j*5*b.lado,y-cos(an)*j*4*b.lado,5,2,i%3?'#8fe0d0':'#eafff8')}c.restore()}}
  if(b.est==='nasce'&&m<CFG.mergulho.volta)S.elipse(c,b.x,b.y+8,CFG.mergulho.saida,CFG.mergulho.saida*.72,m/CFG.mergulho.volta);
 }
 function ents(c,t){
  const l=lancas.filter(q=>q.corpo).map(q=>({y:q.y+2,fn(){q.corpo.corte={x:q.x,y:q.y+2,rx:24,ry:9};M().desenhar(c,[q.corpo])}}));
  if(adeus)l.push({y:adeus.y+20,fn(){
   const T=M(),o=adeus,k=u01((o.ms-620)/900),{tras,frente}=o.br.ordem();if(T)T.desenhar(c,tras);
   BossKraken.prototype.corpo.call(null,c,o.x+sin(o.ms*.05)*4*(1-k),o.y+22-CFG.braco.sobeCorpo+min(1,o.ms/300)*14,o.linha,o.ms<220?17:18,.01+k*k*230);if(T)T.desenhar(c,frente);
   for(let i=0;i<16;i++){const a=i*.393,q=(t*.002+i*.21)%1;box(c,o.x+cos(a)*(56+q*16)-3,o.y+22+sin(a)*(19+q*6)-2,7-q*4,3,i%2?'#d8fff0':'#94346b')}
  }});
  return l;
 }
 const TINTAS=['#150820','#2a0f3a','#4a1a52','#94346b'];
 function sobre(c){
  for(const q of gotas)if(q.ms>0){const k=q.ms/q.dur,s=max(2,R(q.s*(1-k*.4)));box(c,q.x+q.dx*k-s/2,q.y+q.dy*k-sin(k*PI)*q.h-s/2,s,s,q.c)}
  for(const q of barris){const k=u01(q.ms/q.dur),x=mist(q.ox,q.x,k),y=mist(q.oy,q.y,k)-sin(k*PI)*130;for(let i=1;i<6;i++){const j=max(0,k-i*.03);c.globalAlpha=.5-i*.08;box(c,mist(q.ox,q.x,j)-4,mist(q.oy,q.y,j)-sin(j*PI)*130-4,8-i,8-i,i<3?'#ffc36b':'#8a97a5')}c.globalAlpha=1;pintaBarril(c,x,y,F(q.ms/70)+q.i)}
 }
 function reset(){for(const l of [pocas,lancas,gotas,barris,marcas])l.length=0;adeus=null}
 /* Corpo parado para a conversa, virado para o herói à esquerda. */
 let pose=null;
 function retrato(c,x,y,t,{golpe=0}={}){
  if(!M()||!img('corpo'))return false;
  const ms=t*1000,T=M();
  if(!pose||A(ms-pose.t)>400)pose={t:ms,br:new Bracos(0,0)};
  const br=pose.br,k=sin(PI*u01(golpe)),P=T.poses,dt=max(0,min(.05,(ms-pose.t)/1000));pose.t=ms;
  br.passo(dt,0,0,ms,b=>b.i===2||b.i===5?{pose:T.entre(P.solto(b.ang,t,b.i),b.i===5?P.armado(PI,t,1):P.solto(b.ang,t*2,b.i),k),len:176,mola:{rigidez:60}}:null);
  for(const b of br.l)b.frente=b.i===2?-1:null;
  c.save();c.translate(x,y-8);c.scale(.75,.75);
  const {tras,frente}=br.ordem();for(const b of br.l)b.pele=tras.includes(b)?T.FUNDO:T.PELE;
  T.desenhar(c,tras);BossKraken.prototype.corpo.call(null,c,0,22-CFG.braco.sobeCorpo+sin(t*2.4)*1.6,1,golpe>.12&&golpe<.85?11+(F(t*14)&1):F(t*5.5)%6);T.desenhar(c,frente);
  c.restore();return true;
 }
 g.BossKraken=BossKraken;
 g.MXKraken={CFG,tick,chao,ents,sobre,reset,pocas,lancas,barris,efeitos,espolio,img,retrato};
 g.KrakenSprites={img};
})(globalThis);
