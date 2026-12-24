/* Lobo Branco: mini-chefe da onda 14 e chefe do Modo Chefão, em duas formas.
   De quatro patas ele cerca o herói e ataca de fora; com metade da vida vira uma fera em pé,
   recupera parte dela e passa a caçar de perto. Todo golpe avisa no chão antes de machucar.
   Arte: scripts/lib/lobo.cjs · medidas: white-wolf-frames.js (gerado). */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,PI}=Math;
 const u01=k=>max(0,min(1,k)),suave=k=>k*k*(3-2*k),mist=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a);
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const CFG=Object.freeze({
  pe:18,vira:.5,cura:.25,sede:.35,saciado:.45,
  ronda:{raio:172,longe:290,troca:[2200,4200]},
  bote:{arma:620,voo:330,volta:480,min:120,max:290,raio:46,alto:52,dano:.8},
  corrida:{arma:820,vel:680,pausa:120,larg:24,volta:460,dano:.7},
  sacode:{arma:440,ondas:[440,800],volta:420,perto:66,danoPerto:.5,lascas:10,vel:220,dano:.42},
  matilha:{arma:640,volta:520,aviso:880,vel:720,larg:18,passo:94,dano:.55},
  muda:{treme:1500,cresce:2150,raio:156,empurra:84},
  cerca:{max:1500,perto:96},
  garras:{tempos:[520,880,1380],fim:1880,meio:.95,raio:108,dano:.62,frente:54,palmada:64,danoPalmada:.85},
  cacada:{arma:920,vel:980,min:150,max:390,alto:64,larg:26,pega:34,erra:1150,ritmo:330,cortes:5,dano:.1,final:.35,cura:.006,joga:92},
  crava:{arma:780,volta:760,abre:.4,passo:44,quantos:8,ritmo:58,raio:27,dano:.7},
  arremesso:{arma:660,solta:840,voo:640,volta:460,raio:54,lascas:7,dano:.8},
  uivo:{arma:760,solta:900,volta:620,vel:330,anel:340,dano:.4,lento:1500},
 });
 const NOMES={bote:'BOTE!',corrida:'ELE VAI CRUZAR!',sacode:'GELO NO PELO!',matilha:'A MATILHA!',garras:'GARRAS!',cacada:'CAÇADA!',crava:'RASGO GLACIAL!',arremesso:'CUIDADO COM O BLOCO!',uivo:'UIVO DO INVERNO!'};
 const NEVE=['#ffffff','#e2eaf6','#b7c5de'],GELO=['#ffffff','#93dcfa','#4fa2e2','#dffaff'],SANGUE=['#ff2b38','#c2182a','#7c0a18'];
 const lascas=[],vultos=[],espinhos=[],blocos=[],ondas=[],marcas=[],flocos=[];let adeus=null;
 const imagens={},tintas={};
 const img=n=>{if(typeof Image==='undefined')return null;const im=imagens[n]??=Object.assign(new Image(),{src:'assets/bosses/whitewolf/'+n+'.png'});return im.complete&&im.naturalWidth?im:null};
 for(const n of ['lobo','fera1','fera2','gelo'])img(n);
 const S=()=>g.MXSinais,D=()=>g.MXLoboFolhas;
 const mundo=()=>({w:g.MXWorld?.w||W,h:g.MXWorld?.h||H});
 const limites=()=>g.MXWorld?.bounds||{l:40,r:mundo().w-40,t:200,b:mundo().h-40};
 const dentro=(x,y,m=24)=>{const b=limites();return {x:max(b.l+m,min(b.r-m,x)),y:max(b.t+m*.8,min(b.b-m*.75,y))}};
 const herois=()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
 const som=n=>g.Audio?.reforged?.(n,'white_wolf');
 const fere=(b,p,k,continuo=false)=>danoChefe(b,p,b.damage*k,continuo);
 const empurra=(p,x,y,n)=>{if(n>=20&&g.MXDevorador)return void g.MXDevorador.lanca(p,x*n,y*n,220,false);p.x+=x*n;p.y+=y*n;if(typeof clampCampaignEntity==='function')clampCampaignEntity(p,p.radius)};
 const espalha=(x,y,n,forca,cores=NEVE,alto=1)=>{for(let i=0;i<n;i++)flocos.push({x,y,dx:rnd(-1,1)*forca,dy:rnd(-.5,.6)*forca,ms:-rnd(0,50),dur:rnd(300,620),s:2+F(rnd(0,3))*2,h:rnd(.4,1.1)*forca*alto,c:cores[i%cores.length]})};
 const quadroEm=(m,l)=>{for(let i=1;i<l.length;i++)if(m<l[i][0]){const [a,p]=l[i-1],[b,q]=l[i];return mist(p,q,u01((m-a)/(b-a||1)))}return l.at(-1)[1]};

 /* ── Desenho de um quadro ── */
 function quadro(c,forma,est,i,dir,vira,x,y,{esc=2,alfa=1,cor=null}={}){
  const d=D(),m=d?.mapa[forma]?.[est];if(!m)return false;const im=cor?tinta(m[0],cor):img(m[0]);if(!im)return false;
  const n=m[2],col=((F(i)%n)+n)%n,lin=m[1]+(dir==='side'?1:dir==='north'?2:0);
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alfa;c.translate(R(x/2)*2,R(y/2)*2);if(vira)c.scale(-1,1);
  c.drawImage(im,col*d.w,lin*d.h,d.w,d.h,-d.cx*esc,-d.pe*esc,d.w*esc,d.h*esc);c.restore();return true;
 }
 /* A folha inteira numa cor só, para os vultos da matilha e a sombra da entrada. */
 function tinta(nome,cor){
  const k=nome+cor;if(tintas[k])return tintas[k];const im=img(nome);if(!im||typeof document==='undefined')return null;
  const q=document.createElement('canvas');q.width=im.naturalWidth;q.height=im.naturalHeight;const c=q.getContext('2d');c.drawImage(im,0,0);c.globalCompositeOperation='source-atop';c.fillStyle=cor;c.fillRect(0,0,q.width,q.height);return tintas[k]=q;
 }
 const peca=(c,linha,i,x,y,esc=2)=>{const im=img('gelo');if(!im)return;const [w,h,sy]=linha?[32,32,72]:[48,72,0];c.save();c.imageSmoothingEnabled=false;c.drawImage(im,i*w,sy,w,h,R(x-w*esc/2),R(linha?y-h*esc/2:y-64*esc),w*esc,h*esc);c.restore()};
 function sombra(c,x,y,rx,ry,k=.36){c.globalAlpha=k;for(let j=-ry;j<=ry;j+=4){const l=rx*Math.sqrt(1-(j/(ry+2))**2);box(c,x-l,y+j,R(l*2),4,'#0a1430')}c.globalAlpha=1}

 class BossWhiteWolf{
  constructor(wave){
   const {w}=mundo();this.x=w/2;this.y=270;this.wave=wave;
   this.hp=this.maxHp=2600+wave*110;this.speed=78+wave*.6;this.damage=36+wave*2.4;
   this.radius=32;this.xpVal=140+wave*20;this.dead=false;this.type='boss_white_wolf';this.flashTimer=0;
   this.scale=2;this.phase=Math.random()*6;this.facing=-1;this.facingY=1;this.dir='down';this.moveDx=0;this.moveDy=1;
   this.fera=false;this.phase2=false;this.sede=false;this.est='chega';this.ms=0;this.t=0;this.z=0;this.vez=0;this.golpeTimer=900;this.golpeCd=1250;
   this.ang=0;this.lado=1;this.giroMs=2600;this.anda_=0;this.dor=0;this.dorCd=0;this.preso=null;this.olhos=[];
   // Deixa as folhas prontas antes da luta, para a transformação não engasgar no celular.
   for(const n in imagens)imagens[n].decode?.().catch(()=>{});
  }
  troca(e){this.est=e;this.ms=0;this.feito=0}
  get mudando(){return this.est==='muda'||this.est==='cresce'}
  get noAr(){return this.z>14}
  /* No ar, agarrado ou mudando de forma ele não empurra nem machuca por contato. */
  get semCorpo(){return this.noAr||this.est==='agarra'||this.mudando||this.est==='corrida'&&this.ms>CFG.corrida.arma}
  get diveState(){return 'ground'}
  /* Derrapada do bote e tontura da caçada perdida são as brechas para bater. */
  get aberto(){return this.est==='tonto'||this.est==='bote'&&this.ms>CFG.bote.arma+CFG.bote.voo}
  olha(dx,dy){this.moveDx=dx;this.moveDy=dy;this.facing=dx<0?-1:1;this.facingY=dy<0?-1:1;this.dir=A(dx)>A(dy)*.8?(dx<0?'left':'right'):dy<0?'up':'down'}
  vai(x,y,m=24){const o=dentro(x,y,m);this.x=o.x;this.y=o.y}
  update(dt,px,py){
   const ms=dt*1000;
   if(this.hp<=0){this.larga(false);pagarAmeacaDoChefe(this);this.dead=true;this._dropLoot();return}
   if(this.est==='agarra'&&this.frozen)this.larga(true);
   if(this.est==='agarra'||this.mudando){this.flashTimer=max(0,this.flashTimer-ms);this.frozen=this.slowed=false}
   else if(g.MXKraken?.efeitos(this,dt))return;
   this.farejar();
   const h=this.sede&&herois().filter(p=>p.hp<p.maxHp*CFG.saciado).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(h){px=h.x;py=h.y}
   const dx=px-this.x,dy=py-this.y,d=hypot(dx,dy)||1;
   this.t+=ms;this.ms+=ms;this.golpeTimer-=ms*(this.slowed?.6:1)*(this.sede?1.4:1);this.dor=max(0,this.dor-ms);this.dorCd=max(0,this.dorCd-ms);
   if(!this.fera&&!this.mudando&&this.hp<=this.maxHp*CFG.vira)return this.comecaMudar();
   this[this.est]?.(dt,px,py,dx,dy,d);
  }
  /* ── Sede de sangue: herói com pouca vida deixa o lobo mais rápido e insistente ── */
  farejar(){
   const l=herois(),k=l.length?min(...l.map(p=>p.hp/max(1,p.maxHp))):1;
   if(!this.sede&&k<CFG.sede){this.sede=true;if(!(this._avisoSede>this.t)){this._avisoSede=this.t+9000;const p=l.reduce((a,b)=>b.hp/b.maxHp<a.hp/a.maxHp?b:a);spawnLevelUpNotice(p.x,p.y-90,'ELE SENTIU CHEIRO DE SANGUE!',0);som('windup')}}
   else if(this.sede&&k>CFG.saciado)this.sede=false;
  }
  get ritmo(){return this.speed*(this.slowed?.62:1)*(this.sede?1.32:1)}
  poeira(dt,cada,x=this.x,y=this.y+CFG.pe){if(F(this.t/cada)!==F((this.t-dt*1000)/cada))espalha(x,y,3,20)}
  /* ── Entre os golpes ── */
  /* A fera é alta: com o herói acima dela, para antes para não escondê-lo com o corpo. */
  folga(dx,dy,n){return dy<0&&-dy>A(dx)*.7?max(n,142):n}
  chega(dt,px,py,dx,dy){this.olha(dx,dy);if(this.ms>700)this.troca('anda')}
  anda(dt,px,py,dx,dy,d){
   this.olha(dx,dy);
   if(this.fera){
    this.galopa=d>(this.sede?120:230);const v=this.ritmo*(this.galopa?2:1.05);
    if(d>this.folga(dx,dy,74)){this.x+=dx/d*v*dt;this.y+=dy/d*v*dt;this.anda_+=v*dt;if(this.galopa)this.poeira(dt,110)}else this.parado=true;
    if(this.golpeTimer<=0)this.escolheFera(dx,dy,d);return;
   }
   // De quatro patas ele cerca: corre em volta do herói e muda de lado sem aviso.
   const c=CFG.ronda;this.giroMs-=dt*1000;if(this.giroMs<=0){this.giroMs=rnd(...c.troca);this.lado*=-1}
   const a=atan2(-dy,-dx)+this.lado*.62,o=dentro(px+cos(a)*c.raio,py+sin(a)*c.raio*.86,40),ox=o.x-this.x,oy=o.y-this.y,r=hypot(ox,oy)||1;
   this.galopa=d>c.longe||this.sede;const v=this.ritmo*(this.galopa?1.85:1.15);
   if(r>6){this.x+=ox/r*min(r,v*dt);this.y+=oy/r*min(r,v*dt);this.anda_+=v*dt;this.olha(this.galopa?ox:dx*.6+ox*.4,this.galopa?oy:dy*.6+oy*.4);if(this.galopa)this.poeira(dt,120)}
   else this.lado*=-1;
   if(this.golpeTimer<=0){
    const seq=this.hp<this.maxHp*.75?['bote','corrida','matilha','bote','sacode']:['bote','sacode','corrida','bote','matilha'];let q=seq[this.vez++%seq.length];
    if(d<82&&q!=='sacode')q='sacode';this.comeca(q,dx,dy,d);
   }
  }
  escolheFera(dx,dy,d){
   const seq=this.sede?['cacada','garras','crava','cacada','garras','arremesso']:['garras','cacada','crava','garras','arremesso','uivo','cacada'];
   let q=seq[this.vez++%seq.length];if(q==='cacada'&&d<CFG.cacada.min*.6)q='garras';
   if(q==='garras'&&d>this.folga(dx,dy,CFG.cerca.perto)+8)this.troca('cerca');else this.comeca(q,dx,dy,d);
  }
  /* Corre até ficar a um braço de distância e só então abre as garras. */
  cerca(dt,px,py,dx,dy,d){
   this.olha(dx,dy);const v=this.ritmo*2.5;this.x+=dx/d*min(d,v*dt);this.y+=dy/d*min(d,v*dt);this.anda_+=v*dt;this.poeira(dt,80);
   if(d<this.folga(dx,dy,CFG.cerca.perto)||this.ms>CFG.cerca.max)this.comeca('garras',dx,dy,d);
  }
  comeca(q,dx,dy,d=hypot(dx,dy)){
   this.troca(q);this.ang=atan2(dy,dx);this.olha(dx,dy);som('windup');this.pegos=new Set();
   if(q==='corrida')this.rota=this.tracaRota(this.x+dx,this.y+dy);
   if(q==='bote')this.dobro=this.hp<this.maxHp*.75&&!this.dobro;
   if(NOMES[q])spawnLevelUpNotice(this.x,this.y-(this.fera?170:140),NOMES[q],0);
  }
  fim(k=1){this.z=0;this.preso=null;this.troca('anda');this.golpeTimer=(this.fera?this.golpeCd*.92:this.golpeCd)*k*rnd(.85,1.15)}
  /* ── Forma de lobo ── */
  bote(dt,px,py,dx,dy,d){
   const c=CFG.bote,m=this.ms;
   if(m<c.arma*.55){this.ang=atan2(dy,dx);this.olha(dx,dy);this.dist=max(c.min,min(c.max,d+34))}
   if(m<c.arma)return;
   if(!this.feito){this.feito=1;this.de={x:this.x,y:this.y};this.ate=dentro(this.x+cos(this.ang)*this.dist,this.y+sin(this.ang)*this.dist);this.olha(cos(this.ang),sin(this.ang));espalha(this.x,this.y+CFG.pe,12,56)}
   const k=(m-c.arma)/c.voo;
   if(k<1){this.x=mist(this.de.x,this.ate.x,k);this.y=mist(this.de.y,this.ate.y,k);this.z=sin(k*PI)*c.alto;return}
   if(this.feito===1){
    this.feito=2;this.z=0;this.x=this.ate.x;this.y=this.ate.y;triggerScreenShake(6,200);som('hit');espalha(this.x,this.y+CFG.pe,16,70);marcas.push({x:this.x,y:this.y+CFG.pe,a:this.ang,ms:0});
    for(const p of herois())if(S().noElipse(p,this.x,this.y+8,c.raio,c.raio*.72)){fere(this,p,c.dano);const a=atan2(p.y-this.y,p.x-this.x);empurra(p,cos(a),sin(a),30)}
   }
   const q=(m-c.arma-c.voo)/c.volta;this.vai(this.x+cos(this.ang)*120*(1-min(1,q*2))*dt,this.y+sin(this.ang)*120*(1-min(1,q*2))*dt);
   if(q>=1){if(this.dobro){this.comeca('bote',dx,dy,d);return}this.fim()}
  }
  /* Três retas que passam pelo herói: por ele, de volta por trás e atravessando de novo. */
  tracaRota(hx,hy){
   const a=atan2(hy-this.y,hx-this.x),l=this.lado,p=[{x:this.x,y:this.y},dentro(hx+cos(a)*120,hy+sin(a)*120)],b=a+PI+l*.85;
   p.push(dentro(hx+cos(b)*170,hy+sin(b)*150));const q=p[2],e=atan2(hy-q.y,hx-q.x);p.push(dentro(hx+cos(e)*170,hy+sin(e)*150));return p;
  }
  corrida(dt,px,py,dx,dy){
   const c=CFG.corrida,m=this.ms-c.arma;if(m<0){this.olha(this.rota[1].x-this.x,this.rota[1].y-this.y);return}
   const i=this.feito;if(i>2){if(this.ms-this.parou>c.volta)this.fim();return}
   const a=this.rota[i],b=this.rota[i+1],L=hypot(b.x-a.x,b.y-a.y)||1;
   if(this.trecho!==i||!this.inicio){this.trecho=i;this.inicio=this.ms;this.pegos.clear();som('hit');espalha(this.x,this.y+CFG.pe,10,50)}
   const k=(this.ms-this.inicio)/1000*c.vel/L;this.olha(b.x-a.x,b.y-a.y);
   if(k<1){
    this.x=mist(a.x,b.x,k);this.y=mist(a.y,b.y,k);this.anda_+=c.vel*dt;this.poeira(dt,34);
    for(const p of herois())if(!this.pegos.has(p)&&!p._dashActive&&hypot(p.x-this.x,(p.y-this.y)*1.15)<c.larg+20){this.pegos.add(p);fere(this,p,c.dano);const l=(p.x-this.x)*-(b.y-a.y)+(p.y-this.y)*(b.x-a.x)>0?1:-1;empurra(p,-(b.y-a.y)/L*l,(b.x-a.x)/L*l,44)}
   }else{this.x=b.x;this.y=b.y;if(this.ms-this.inicio>L/c.vel*1000+c.pausa){this.feito++;this.inicio=0;this.trecho=-1;this.parou=this.ms}}
  }
  sacode(){
   const c=CFG.sacode,m=this.ms;
   while(this.feito<c.ondas.length&&m>=c.ondas[this.feito]){
    const w=this.feito++,n=c.lascas+(this.hp<this.maxHp*.75?2:0);triggerScreenShake(4,160);som('hit');espalha(this.x,this.y-20,18,80,GELO);
    for(let i=0;i<n;i++){const a=(i+w*.5)/n*PI*2;lascas.push({x:this.x+cos(a)*30,y:this.y+sin(a)*22,a,v:c.vel,ms:0,dur:1500,dono:this,k:c.dano})}
    if(!w)for(const p of herois())if(S().noElipse(p,this.x,this.y+8,c.perto,c.perto*.74)){fere(this,p,c.danoPerto);const a=atan2(p.y-this.y,p.x-this.x);empurra(p,cos(a),sin(a),40)}
   }
   if(m>c.ondas.at(-1)+c.volta)this.fim();
  }
  matilha(dt,px,py){
   const c=CFG.matilha;if(!this.feito&&this.ms>=c.arma){this.feito=1;triggerScreenShake(5,420);som('rupture');chama(this,px,py,this.fera?4:3,2)}
   if(this.ms>c.arma+c.volta)this.fim(1.25);
  }
  /* ── Transformação ── */
  comecaMudar(){
   this.larga(false);this.z=0;this.hp=max(this.hp,1);this.troca('muda');this.frozen=this.slowed=false;lascas.length=0;
   spawnLevelUpNotice(this.x,this.y-140,'O LOBO ESTÁ MUDANDO...',0);som('windup');triggerScreenShake(5,1300);
  }
  muda(dt,px,py,dx,dy){
   const c=CFG.muda;this.dir='down';this.facingY=1;if(this.ms>c.treme*.5)this.poeira(dt,60);
   if(this.ms<c.treme)return;
   this.fera=true;this.troca('cresce');this.base=max(1,this.hp);triggerScreenShake(12,520);som('rupture');espalha(this.x,this.y,60,150,NEVE,1.2);spawnParts(this.x,this.y-20,'#dffaff',22,120);
   for(const p of herois()){const a=atan2(p.y-this.y,p.x-this.x);if(hypot(p.x-this.x,p.y-this.y)<c.raio&&!p._dashActive)empurra(p,cos(a),sin(a),c.empurra)}
  }
  cresce(){
   const c=CFG.muda,k=u01(this.ms/c.cresce);this.hp=min(this.maxHp,max(this.hp,mist(this.base,this.base+this.maxHp*CFG.cura,suave(k))));
   if(!this.feito&&this.ms>c.cresce*.66){this.feito=1;triggerScreenShake(14,700);som('rupture');spawnLevelUpNotice(this.x,this.y-170,'A FERA BRANCA ACORDOU!',0);espalha(this.x,this.y+CFG.pe,30,110)}
   if(k>=1){this.phase2=true;this.radius=38;this.speed*=.94;this.golpeCd=1080;this.vez=0;this.fim(.6)}
  }
  /* ── Forma de fera ── */
  garras(dt,px,py,dx,dy,d){
   const c=CFG.garras,m=this.ms,i=this.feito,alvo=c.tempos[i],ini=i?c.tempos[i-1]+60:0;
   if(alvo!==undefined&&m<mist(ini,alvo,.4)){this.ang=atan2(dy,dx);this.olha(dx,dy)}
   const ux=cos(this.ang),uy=sin(this.ang);
   if(alvo!==undefined&&m>alvo-90&&d>min(100,this.folga(dx,dy,52)))this.vai(this.x+ux*330*dt,this.y+uy*330*dt);
   if(alvo!==undefined&&m>=alvo){
    this.feito++;som('hit');triggerScreenShake(i===2?10:5,i===2?280:150);
    if(i<2){marcas.push({x:this.x+ux*62,y:this.y+CFG.pe+uy*44,a:this.ang+(i?-.7:.7),ms:0});for(const p of herois())if(S().noLeque(p,this.x,this.y+6,this.ang,c.meio,0,c.raio)){fere(this,p,c.dano);empurra(p,ux,uy,20);espalha(p.x,p.y,6,34,SANGUE)}}
    else{
     const x=this.x+ux*c.frente,y=this.y+uy*c.frente*.8+8;espalha(x,y,26,100,GELO);if(typeof BossModifierSystem!=='undefined')BossModifierSystem.golpeForte(this,x,y,this.damage);
     for(let n=0;n<5;n++){const a=this.ang+(n-2)*.5;espinhos.push({x:x+cos(a)*40,y:y+sin(a)*28,ms:-n%3*30,k:.62,dono:this,pegos:null})}
     for(const p of herois())if(S().noElipse(p,x,y,c.palmada,c.palmada*.72)){fere(this,p,c.danoPalmada);empurra(p,ux,uy,54)}
    }
   }
   if(m>c.fim)this.fim();
  }
  /* Caçada: mira, salta longe e, se pegar, segura o herói e rasga. A esquiva escapa do bote e também da garra. */
  cacada(dt,px,py,dx,dy,d){
   const c=CFG.cacada,m=this.ms;
   if(m<c.arma*.62){this.ang=atan2(dy,dx);this.olha(dx,dy);this.dist=max(c.min,min(c.max,d+46))}
   if(m<c.arma)return;
   if(!this.feito){this.feito=1;this.de={x:this.x,y:this.y};this.ate=dentro(this.x+cos(this.ang)*this.dist,this.y+sin(this.ang)*this.dist);this.voo=max(200,hypot(this.ate.x-this.x,this.ate.y-this.y)/c.vel*1000);som('hit');triggerScreenShake(6,220);espalha(this.x,this.y+CFG.pe,20,90)}
   const k=(m-c.arma)/this.voo;
   if(k<1){
    this.x=mist(this.de.x,this.ate.x,k);this.y=mist(this.de.y,this.ate.y,k);this.z=sin(k*PI)*c.alto;
    const p=k>.12&&herois().find(h=>!h._dashActive&&hypot(h.x-this.x,(h.y-this.y)*1.1)<c.pega+(h.radius||16)*.5);if(p)this.agarrou(p);return;
   }
   this.z=0;this.x=this.ate.x;this.y=this.ate.y;triggerScreenShake(8,260);som('hit');espalha(this.x,this.y+CFG.pe,24,90);marcas.push({x:this.x,y:this.y+CFG.pe,a:this.ang,ms:0});
   this.troca('tonto');spawnLevelUpNotice(this.x,this.y-160,'ERROU · BATA NELE!',0);
  }
  agarrou(p){
   const ux=cos(this.ang),uy=sin(this.ang);this.preso=p;this.troca('agarra');this.cortes=0;this.solto=false;this.z=0;
   const o=dentro(p.x+ux*14,p.y+uy*10,20);this.presoEm=o;
   // Pegou por baixo: vira de lado, senão as costas dele tapam o herói.
   if(uy<-.4){const l=ux<0?-1:1;this.x=o.x-l*32;this.y=o.y-6;this.olha(l,0)}else{this.x=o.x-ux*30;this.y=o.y-uy*22-4;this.olha(ux,uy)}
   triggerScreenShake(9,260);som('rupture');espalha(o.x,o.y+14,18,70);spawnLevelUpNotice(o.x,o.y-70,'PEGOU! ESQUIVE PARA ESCAPAR',0);
  }
  agarra(dt){
   const c=CFG.cacada,p=this.preso;if(!p||p.dead){this.larga(false);return this.fim()}
   if(p._dashActive){this.solto=true;p._dashActive=false;p._dashTimer=0;p.inv=false;p.invT=0}
   p.x=this.presoEm.x+sin(this.ms*.09)*2;p.y=this.presoEm.y;p.isMoving=false;
   while(this.cortes<c.cortes&&this.ms>=c.ritmo*(this.cortes+.62)){
    this.cortes++;fere(this,p,c.dano,true);som('hit');triggerScreenShake(5,120);espalha(p.x,p.y-4,9,46,SANGUE);this.hp=min(this.maxHp,this.hp+this.maxHp*c.cura*(this.sede?2:1));
    if(p.dead){this.larga(false);return this.fim()}
    if(this.solto&&this.cortes>=2){this.larga(true);return}
   }
   if(this.ms>=c.ritmo*c.cortes+180){
    const ux=cos(this.ang),uy=sin(this.ang);fere(this,p,c.final);som('rupture');triggerScreenShake(10,280);espalha(p.x,p.y,14,70,SANGUE);empurra(p,ux,uy,c.joga);this.preso=null;this.fim(1.1);
   }
  }
  /* Solta quem está preso. `escapou` deixa o lobo tonto e dá um instante de folga ao herói. */
  larga(escapou){
   const p=this.preso;this.preso=null;if(!p)return;
   if(escapou&&!p.dead){const a=this.ang;empurra(p,cos(a),sin(a),70);p.inv=true;p.invT=max(p.invT||0,650);spawnLevelUpNotice(p.x,p.y-60,'ESCAPOU!',0);espalha(p.x,p.y,16,80,GELO);this.troca('tonto')}
  }
  tonto(){if(this.ms>CFG.cacada.erra)this.fim(.7)}
  crava(dt,px,py,dx,dy){
   const c=CFG.crava,m=this.ms;if(m<c.arma*.55){this.ang=atan2(dy,dx);this.olha(dx,dy)}
   if(!this.feito&&m>=c.arma){
    this.feito=1;som('rupture');triggerScreenShake(9,360);const n=this.raios(),grupo=new Set();
    for(const a of n)for(let i=0;i<c.quantos;i++){const r=48+i*c.passo,x=this.x+cos(a)*r,y=this.y+CFG.pe+sin(a)*r*.9,b=limites();if(x<b.l||x>b.r||y<b.t||y>b.b)break;espinhos.push({x,y,ms:-i*c.ritmo,k:.52+.07*(i%3),dono:this,pegos:grupo})}
    espalha(this.x+cos(this.ang)*44,this.y+CFG.pe+sin(this.ang)*30,20,80,GELO);
   }
   if(m>c.arma+c.volta)this.fim();
  }
  raios(){const a=this.ang,q=CFG.crava.abre;return this.sede?[a,a-q,a+q,a-q*2,a+q*2]:[a,a-q,a+q]}
  arremesso(dt,px,py,dx,dy){
   const c=CFG.arremesso,m=this.ms;if(m<c.solta)this.olha(dx,dy);
   if(!this.feito&&m>=c.arma){this.feito=1;som('windup')}
   if(this.feito===1&&m>=c.solta){
    this.feito=2;som('hit');const l=herois(),n=this.sede?3:2;
    for(let i=0;i<n;i++){const p=l[i%max(1,l.length)]||{x:px,y:py},vx=(p._moveDx||0)*(p.speed||0),vy=(p._moveDy||0)*(p.speed||0),a=i*2.3+this.t,r=i?70:0,o=dentro(p.x+vx*.3+cos(a)*r,p.y+vy*.3+sin(a)*r*.7,20);blocos.push({ox:this.x,oy:this.y-120,x:o.x,y:o.y,ms:-i*220,dur:c.voo,dono:this,i})}
   }
   if(m>c.solta+c.volta)this.fim();
  }
  uivo(dt,px,py){
   const c=CFG.uivo,m=this.ms;
   if(!this.feito&&m>=c.solta){this.feito=1;som('rupture');triggerScreenShake(10,700);ondas.push({x:this.x,y:this.y+CFG.pe,ms:0,dono:this,pegos:new Set()});chama(this,px,py,this.sede?3:2,1)}
   if(m>c.solta+c.volta)this.fim(1.1);
  }
  takeDmg(a){
   if(this.mudando){if(!(this._avisou>performance.now())){this._avisou=performance.now()+260;spawnParts(this.x,this.y-20,'#dffaff',4,40)}return 0}
   if(typeof BossModifierSystem!=='undefined')a=BossModifierSystem.levouDano(this,a);
   if(this.aberto)a*=1.2;
   // Nenhum golpe pula a segunda forma: o lobo para na metade e se transforma.
   if(!this.fera)a=min(a,max(0,this.hp-this.maxHp*CFG.vira));
   this.hp-=a;this.flashTimer=110;spawnParts(this.x,this.y-20,'#dfe9ff',4,38);
   if(a>this.maxHp*.02&&this.dorCd<=0){this.dorCd=1400;this.dor=200}
   if(this.hp<=0&&typeof BossModifierSystem!=='undefined')BossModifierSystem.pagarBonus(this.xpVal,this.x,this.y);
   return a;
  }
  _dropLoot(){
   lascas.length=vultos.length=blocos.length=ondas.length=0;adeus={x:this.x,y:this.y+CFG.pe,ms:0,fera:this.fera,...this.lado_()};
   espalha(this.x,this.y,40,120);g.MXKraken?.espolio(this,'white_wolf','Lobo Branco','#dff3ff',9);
  }
  /* ── Desenho ── */
  lado_(){const l=this.dir==='left'||this.dir==='right';return {dir:l?'side':this.dir==='up'?'north':'south',vira:l&&this.facing>0}}
  /* Forma, estado e quadro de agora. */
  pose(){
   const m=this.ms,t=this.t,f=this.fera?'fera':'lobo',p=(e,l)=>[f,e,quadroEm(m,l)];
   if(this.frozen)return [f,'idle',0];
   switch(this.est){
    case 'chega':return [f,'idle',t/150];
    case 'bote':{const c=CFG.bote,a=c.arma,b=a+c.voo;return p('salto',[[0,0],[a*.45,2],[a-1,3.9],[a,4],[b,7.4],[b+160,8.9],[b+c.volta,11.9]])}
    case 'corrida':{const c=CFG.corrida;if(m<c.arma)return p('salto',[[0,0],[c.arma*.5,2],[c.arma,3.9]]);return this.feito>2?p('salto',[[this.parou,8],[this.parou+c.volta,11.9]]):[f,'corre',this.anda_/26]}
    case 'sacode':{const c=CFG.sacode,b=c.ondas.at(-1)+160;return m<c.arma?p('sacode',[[0,0],[c.arma,1.9]]):m<b?[f,'sacode',2+F((m-c.arma)/70)%6]:p('sacode',[[b,8],[b+260,9.9]])}
    case 'matilha':{const c=CFG.matilha;return p('uivo',[[0,0],[c.arma-120,3.9],[c.arma,5],[c.arma+c.volta*.7,8],[c.arma+c.volta,9.9]])}
    case 'muda':return ['lobo','vira',m<900?m/300:3+F(m/70)%3];
    case 'cresce':{const T=CFG.muda.cresce;return ['fera','cresce',m>T*.72?10+F(m/90)%4:quadroEm(m,[[0,0],[T*.72,9.9]])]}
    case 'cerca':return [f,'corre',this.anda_/24];
    case 'garras':return p('garras',[[0,0],[420,2.9],[520,3],[640,4.9],[760,5],[880,6],[1000,7.9],[1120,8],[1290,9.9],[1380,10],[1450,11],[1700,12.9],[1880,13.9]]);
    case 'cacada':{const a=CFG.cacada.arma;return m<a?p('salto',[[0,0],[a*.4,2],[a-1,3.9]]):p('salto',[[a,4],[a+(this.voo||300),7.2]])}
    case 'agarra':return [f,'agarra',m/CFG.cacada.ritmo*4];
    case 'tonto':return m<170?['fera','salto',8+m/90]:[f,'tonto',m/130];
    case 'crava':{const a=CFG.crava.arma;return p('crava',[[0,0],[a*.45,3],[a-90,5.9],[a-60,6],[a,7],[a+480,9.9],[a+760,11.9]])}
    case 'arremesso':{const c=CFG.arremesso;return p('arremesso',[[0,0],[240,2],[420,3.9],[c.arma,5],[c.solta-60,6.9],[c.solta,7],[c.solta+300,9.9],[c.solta+c.volta,11.9]])}
    case 'uivo':{const c=CFG.uivo;return p('uivo',[[0,0],[c.arma*.6,3],[c.arma,4.4],[c.solta,5],[c.solta+420,9.9],[c.solta+c.volta,11.9]])}
   }
   if(this.fera&&this.parado){this.parado=false;return [f,'idle',t/140]}
   return this.galopa?[f,'corre',this.anda_/(this.fera?25:27)]:[f,'walk',this.anda_/(this.fera?15:12)];
  }
  pinta(c){
   const [f,e,i]=this._pose,{dir,vira}=this.lado_();let dx=0;
   if(this.dor>0)dx=sin(this.dor*.12)*4;if(this.est==='cacada'&&this.ms<CFG.cacada.arma&&this.ms>300)dx=sin(this.ms*.11)*1.6;
   return quadro(c,f,e,i,dir,vira,this.x+dx,this.y+CFG.pe-this.z);
  }
  /* Onde estão os olhos no mundo, para o brilho e o rastro vermelho. */
  olhosAgora(){
   const [f,e,i]=this._pose,{dir,vira}=this.lado_(),n=D()?.mapa[f]?.[e]?.[2]||1,l=D()?.olhos[f]?.[dir]?.[e+(F(i)%n)],r=[];
   if(l)for(let k=0;k<l.length;k+=2)r.push([R(this.x/2)*2+(vira?-1:1)*l[k]*2,R((this.y+CFG.pe-this.z)/2)*2+l[k+1]*2]);return r;
  }
  draw(t){
   const c=ctx;this._pose=this.pose();
   const f=q=>this.pinta(q);if(g.MXBodyFx)g.MXBodyFx.paint(this,c,t,f,{lado:140,cima:250,baixo:60,pe:CFG.pe});else f(c);
   const olhos=this.olhosAgora(),vivo=this.sede||this.est==='cacada'||this.est==='agarra'||this.mudando;
   if(vivo){ // rastro de luz dos olhos, que fica para trás quando ele se move
    this.olhos.push([t,olhos]);while(this.olhos.length&&t-this.olhos[0][0]>190||this.olhos.length>16)this.olhos.shift();
    for(const [q,l] of this.olhos){const k=1-(t-q)/190;c.globalAlpha=.7*k;for(const [x,y] of l)box(c,x-2,y,k>.5?6:4,2,'#ff2b38')}
    c.globalAlpha=1;for(const [x,y] of olhos){box(c,x-2,y,6,2,'#ff2b38');box(c,x,y,2,2,'#ffe1d8')}
   }else{
    this.olhos.length=0;const q=(t+this.phase*300)%1900; // bafo no frio
    if(q<620&&olhos.length&&['anda','chega'].includes(this.est)){const k=q/620,s=this.facing,l=this.lado_().dir==='side',[x,y]=olhos[0];c.globalAlpha=.6*(1-k);for(let i=0;i<5;i++)box(c,x+(l?s*(24+k*20+i*4):4+(i-2)*5),y+12-k*10-(i%3)*4,6-F(k*4),4,i%2?'#ffffff':'#dbe8f8');c.globalAlpha=1}
   }
   if(this.est==='tonto')for(let i=0;i<5;i++){const a=t*.005+i*PI*.4;g.MXPixelFx?.star(c,this.x+cos(a)*40,this.y-126+sin(a)*11,9,.3,'#ffe27a','#fffbe0')}
   // Risco das garras em cima de quem está preso.
   if(this.est==='agarra'&&this.preso){const k=(this.ms/CFG.cacada.ritmo)%1,p=this.preso,s=this.cortes%2?1:-1;if(k>.5)for(let n=-1;n<=1;n++)for(let i=0;i<9;i++){const u=i/8;if(u>(k-.5)*4)break;const w=(1-A(u-.5)*1.7)*4;box(c,p.x+s*(-20+u*40)+n*9,p.y-30+u*38+n*4,3+w,3,i%2?'#ff5a5f':'#ffd9d2')}}
   this.topo=mist(this.topo??118,this.fera?166:128,.08);const y=this.y-this.topo;
   drawHPBar(this.x,y,this.hp/this.maxHp,100);if(typeof BossHUD!=='undefined')BossHUD.ancorar(this,this.x,y-8);
   if(typeof bossHudCobrindo==='undefined'||!bossHudCobrindo){c.save();c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#dff3ff';c.fillText('LOBO BRANCO',this.x,y-10);c.restore()}
  }
 }

 /* Matilha de neve: vultos que cruzam a arena em faixas marcadas, sempre com vão entre elas. */
 function chama(dono,px,py,n,levas){
  const c=CFG.matilha,b=limites();let s=px>dono.x?1:-1;
  for(let l=0;l<levas;l++){
   for(let i=0;i<n;i++){const y=py+8+(i-(n-1)/2)*c.passo+(l?c.passo/2:0);if(y<b.t+4||y>b.b)continue;const x0=s>0?max(b.l-20,px-520):min(b.r+20,px+520),x1=s>0?min(b.r+20,px+520):max(b.l-20,px-520);vultos.push({x0,x1,x:x0,y,s,ms:-l*760-i*70,dono,pegos:new Set(),i})}
   s*=-1;
  }
 }
 const tira=(l,f)=>{for(let i=l.length-1;i>=0;i--)if(f(l[i]))l.splice(i,1)};
 function tick(dt){
  const ms=dt*1000;for(const l of [lascas,vultos,espinhos,blocos,ondas,marcas,flocos])for(const q of l)q.ms+=ms;
  const b=limites();
  for(const q of lascas){
   q.x+=cos(q.a)*q.v*dt;q.y+=sin(q.a)*q.v*.86*dt;
   for(const p of herois())if(!q.fim&&!p._dashActive&&hypot(p.x-q.x,p.y-q.y)<(p.radius||16)*.75+8){q.fim=true;fere(q.dono,p,q.k);p.slowed=true;p.slowTimer=max(p.slowTimer||0,500);espalha(q.x,q.y,6,34,GELO)}
   if(q.x<b.l-10||q.x>b.r+10||q.y<b.t-10||q.y>b.b+10)q.fim=true;
  }
  tira(lascas,q=>q.fim||q.ms>q.dur);
  for(const q of vultos)if(q.ms>CFG.matilha.aviso){
   q.x=q.x0+q.s*CFG.matilha.vel*(q.ms-CFG.matilha.aviso)/1000;if(F(q.ms/60)!==F((q.ms-ms)/60))espalha(q.x,q.y+12,2,18,['#dffaff','#93dcfa']);
   for(const p of herois())if(!q.pegos.has(p)&&!p._dashActive&&A(p.x-q.x)<44&&A(p.y-q.y)<CFG.matilha.larg+(p.radius||16)*.5){q.pegos.add(p);fere(q.dono,p,CFG.matilha.dano);empurra(p,q.s,0,30)}
  }
  tira(vultos,q=>(q.x-q.x1)*q.s>0);
  for(const q of espinhos)if(!q.furou&&q.ms>=0){
   q.furou=true;const c=CFG.crava;espalha(q.x,q.y,4,36,GELO);
   if(q.pegos)for(const p of herois())if(!q.pegos.has(p)&&S().noElipse({x:p.x,y:p.y+10,radius:p.radius},q.x,q.y,c.raio,c.raio*.72)){q.pegos.add(p);fere(q.dono,p,c.dano);p.slowed=true;p.slowTimer=max(p.slowTimer||0,700)}
  }
  tira(espinhos,q=>q.ms>1050);
  for(const q of blocos)if(!q.fim&&q.ms>=q.dur){
   q.fim=true;const c=CFG.arremesso;triggerScreenShake(9,260);som('rupture');espalha(q.x,q.y,26,100,GELO);
   for(let i=0;i<c.lascas;i++){const a=(i+.5*q.i)/c.lascas*PI*2;lascas.push({x:q.x+cos(a)*20,y:q.y+sin(a)*14,a,v:190,ms:0,dur:760,dono:q.dono,k:.32})}
   espinhos.push({x:q.x-22,y:q.y+4,ms:0,k:.55,dono:q.dono},{x:q.x+20,y:q.y+8,ms:-30,k:.6,dono:q.dono},{x:q.x,y:q.y-6,ms:-15,k:.7,dono:q.dono});
   for(const p of herois())if(S().noElipse(p,q.x,q.y,c.raio,c.raio*.72))fere(q.dono,p,c.dano);
  }
  tira(blocos,q=>q.fim);
  for(const o of ondas){const c=CFG.uivo,r=40+o.ms*.001*c.vel;for(const p of herois())if(!o.pegos.has(p)&&!p._dashActive&&S().noAnel(p,o.x,o.y,r,13)){o.pegos.add(p);fere(o.dono,p,c.dano);p.slowed=true;p.slowTimer=max(p.slowTimer||0,c.lento)}}
  tira(ondas,o=>40+o.ms*.001*CFG.uivo.vel>CFG.uivo.anel);
  tira(marcas,q=>q.ms>1700);tira(flocos,q=>q.ms>q.dur);if(flocos.length>280)flocos.splice(0,flocos.length-280);
  if(adeus){adeus.ms+=ms;if(!adeus.caiu&&adeus.ms>1150){adeus.caiu=true;triggerScreenShake(9,320);som('hit');espalha(adeus.x,adeus.y,30,90)}if(adeus.ms>2300&&F(adeus.ms/70)!==F((adeus.ms-ms)/70))espalha(adeus.x+rnd(-50,50),adeus.y-rnd(0,24),5,36,NEVE,1.6);if(adeus.ms>3300)adeus=null}
 }
 const chefeVivo=()=>typeof bossMajor!=='undefined'&&bossMajor?.type==='boss_white_wolf'&&!bossMajor.dead?bossMajor:null;
 function under(c,t){
  const K=S(),b=chefeVivo();if(!K)return;
  for(const q of marcas){const k=min(1,(1700-q.ms)/600),ca=cos(q.a),sa=sin(q.a);c.globalAlpha=.8*k;for(let n=-1;n<=1;n++)for(let i=-6;i<=6;i++){const w=6-A(i)*.7;box(c,q.x+ca*i*5-sa*n*11-w/2,q.y+sa*i*4+ca*n*8-1,R(w)+2,4,'#1d3f78');box(c,q.x+ca*i*5-sa*n*11-w/2,q.y+sa*i*4+ca*n*8+3,R(w)+2,2,'#ffffff')}c.globalAlpha=1}
  for(const q of vultos)if(q.ms>0&&q.ms<CFG.matilha.aviso+60)K.faixa(c,q.x0,q.y+8,q.s>0?0:PI,A(q.x1-q.x0),CFG.matilha.larg,u01(q.ms/CFG.matilha.aviso));
  for(const q of blocos)if(q.ms>0){const r=CFG.arremesso.raio,k=q.ms/q.dur;K.elipse(c,q.x,q.y,r,r*.72,k);sombra(c,q.x,q.y,10+20*k,4+8*k,.2+.25*k)}
  for(const o of ondas){const r=40+o.ms*.001*CFG.uivo.vel,k=1-r/CFG.uivo.anel,n=R(r*.15)+8,l=Array.from({length:n},(_,i)=>i/n*PI*2-PI/2).sort((p,q)=>sin(p)-sin(q));c.globalAlpha=min(1,k*3);for(const w of l)peca(c,0,F(o.ms/70+w*3)&1,o.x+cos(w)*r,o.y+6+sin(w)*r*.72,1);c.globalAlpha=1}
  if(adeus)sombra(c,adeus.x,adeus.y,46,12,.3*u01((3300-adeus.ms)/900));
  if(!b)return;const m=b.ms,y=b.y+CFG.pe;
  sombra(c,b.x,y,(b.fera?40:44)*(1-b.z/190),(b.fera?13:11)*(1-b.z/190),.36);
  switch(b.est){
   case 'bote':{const q=CFG.bote;if(m<q.arma)K.faixa(c,b.x,b.y+10,b.ang,b.dist||q.max,17,m/q.arma);if(m<q.arma+q.voo){const e=b.ate&&b.feito?b.ate:dentro(b.x+cos(b.ang)*(b.dist||q.max),b.y+sin(b.ang)*(b.dist||q.max));K.elipse(c,e.x,e.y+8,q.raio,q.raio*.72,u01(m/(q.arma+q.voo)))}break}
   case 'corrida':{const q=CFG.corrida;for(let i=max(0,b.feito);i<3;i++){const p=b.rota[i],e=b.rota[i+1],k=m<q.arma?u01(m/q.arma*1.5-i*.25):1;if(k>0)K.faixa(c,p.x,p.y+10,atan2(e.y-p.y,e.x-p.x),hypot(e.x-p.x,e.y-p.y),q.larg-4,k)}break}
   case 'sacode':{const q=CFG.sacode;if(m<q.arma)K.elipse(c,b.x,b.y+8,q.perto,q.perto*.74,m/q.arma);break}
   case 'muda':{const q=CFG.muda,k=m/q.treme;K.elipse(c,b.x,y,q.raio,q.raio*.72,k);for(let i=0;i<34;i++){const a=i*2.4+t*.004,r=(1-((t*.0009+i*.137)%1))*q.raio*(.5+.5*k);c.globalAlpha=.8;box(c,b.x+cos(a)*r-3,y+sin(a)*r*.7-2,6,4,i%3?'#ffffff':'#93dcfa')}c.globalAlpha=1;break}
   case 'garras':{const q=CFG.garras,i=b.feito,a=q.tempos[i];if(a===undefined)break;const ini=i?q.tempos[i-1]+60:0,k=u01((m-ini)/(a-ini));if(k<=0)break;if(i<2)K.leque(c,b.x,b.y+6,b.ang,q.meio,20,q.raio,k);else K.elipse(c,b.x+cos(b.ang)*q.frente,b.y+sin(b.ang)*q.frente*.8+8,q.palmada,q.palmada*.72,k);break}
   case 'cacada':{const q=CFG.cacada;if(m<q.arma){K.faixa(c,b.x,b.y+10,b.ang,b.dist||q.max,q.larg,m/q.arma);const e=dentro(b.x+cos(b.ang)*(b.dist||q.max),b.y+sin(b.ang)*(b.dist||q.max));K.elipse(c,e.x,e.y+8,44,31,m/q.arma)}else if(b.ate)K.elipse(c,b.ate.x,b.ate.y+8,44,31,1);break}
   case 'crava':{const q=CFG.crava;if(m<q.arma)for(const a of b.raios())K.faixa(c,b.x+cos(a)*30,y+sin(a)*24,atan2(sin(a)*.9,cos(a)),q.quantos*q.passo-10,17,m/q.arma);break}
   case 'uivo':{const q=CFG.uivo;if(m<q.solta)K.elipse(c,b.x,y,40,29,m/q.solta);break}
  }
 }
 function ents(c,t){
  const l=[];
  for(const q of espinhos)if(q.ms>=0)l.push({y:q.y,fn(){const i=q.ms<130?F(q.ms/44):q.ms<760?3+F(q.ms/160)%3:6+F((q.ms-760)/97);peca(c,0,min(8,i),q.x,q.y+4,1.5*q.k+.35)}});
  for(const q of vultos)if(q.ms>CFG.matilha.aviso)l.push({y:q.y+14,fn(){
   const u=(q.x-q.x0)*q.s,f=min(1,u/90,A(q.x1-q.x)/90),i=q.ms/62+q.i*3;for(let n=2;n>=0;n--)quadro(c,'lobo','corre',i-n,'side',q.s>0,q.x-q.s*n*26,q.y+14,{esc:1.5,alfa:max(0,f*(n?.22:.88)),cor:'rgba(84,176,255,.62)'})}});
  if(adeus)l.push({y:adeus.y-CFG.pe,fn(){const o=adeus,m=o.ms,k=1-u01((m-2400)/850);if(o.fera)quadro(c,'fera','morte',min(11,m/118),o.dir,o.vira,o.x+(m<260?sin(m*.12)*4:0),o.y,{alfa:k});else quadro(c,'lobo','tonto',m/130,o.dir,o.vira,o.x,o.y,{alfa:k})}});
  return l;
 }
 function over(c,t){
  for(const q of lascas){const ca=cos(q.a),sa=sin(q.a)*.86;for(const [d,w,k] of [[-11,3,'#2467b0'],[-7,5,'#4fa2e2'],[-2,7,'#93dcfa'],[3,6,'#dffaff'],[8,4,'#ffffff'],[11,2,'#ffffff']])box(c,q.x+ca*d-w/2,q.y+sa*d-w/2-6,w,w,k)}
  for(const q of blocos)if(q.ms>0){const p=k=>[mist(q.ox,q.x,k),mist(q.oy,q.y,k)-sin(k*PI)*92],k=u01(q.ms/q.dur);for(let i=5;i>0;i--){const [x,y]=p(max(0,k-i*.04));c.globalAlpha=.5-i*.07;box(c,x-6+i/2,y-6+i/2,12-i,12-i,i%2?'#dffaff':'#4fa2e2')}c.globalAlpha=1;const [x,y]=p(k);peca(c,1,F(q.ms/62)%8,x,y,1.6)}
  for(const q of flocos)if(q.ms>0){const k=q.ms/q.dur,s=max(2,R(q.s*(1-k*.5)/2)*2);box(c,q.x+q.dx*k-s/2,q.y+q.dy*k-sin(k*PI)*q.h-s/2,s,s,q.c)}
  const b=chefeVivo(); // fio de cheiro que sai do herói ferido e chega ao focinho
  if(b?.sede&&b.est!=='agarra')for(const p of herois())if(p.hp<p.maxHp*CFG.saciado)for(let i=0;i<26;i++){const k=(t*.00045+i/26)%1,x=mist(p.x,b.x,k)+sin(k*9+t*.003)*9,y=mist(p.y-10,b.y-40,k)-sin(k*PI)*26+cos(k*7+t*.002)*5;c.globalAlpha=.8*sin(k*PI);box(c,x-3,y-2,i%3?6:8,i%4?4:2,i%2?'#ff2b38':'#a01226')}
  c.globalAlpha=1;
 }
 function reset(){for(const l of [lascas,vultos,espinhos,blocos,ondas,marcas,flocos])l.length=0;adeus=null}
 /* Conversa de entrada: o lobo parado e, quando avança, a sombra da fera atrás dele. */
 function retrato(c,x,y,t,{golpe=0}={}){
  if(!img('lobo')||!D())return false;const k=sin(PI*u01(golpe));
  if(k>.02){
   const i=5+F(t*9)%4,X=x+22,Y=y-14;quadro(c,'fera','uivo',i,'south',false,X,Y,{esc:2,alfa:.6*k,cor:'#4d86dd'});
   const o=D().olhos.fera.south['uivo'+i]||[];c.globalAlpha=k;for(let n=0;n<o.length;n+=2)box(c,R(X/2)*2+o[n]*2-2,R(Y/2)*2+o[n+1]*2,6,4,'#ff2b38');c.globalAlpha=1;
  }
  return quadro(c,'lobo',golpe>0?'uivo':'idle',golpe>0?mist(0,9.9,golpe):t*6,'side',false,x,y,{esc:2});
 }
 g.BossWhiteWolf=BossWhiteWolf;
 g.MXLobo={CFG,tick,under,ents,over,reset,retrato,quadro,lascas,vultos,espinhos,blocos,ondas};
})(globalThis);
