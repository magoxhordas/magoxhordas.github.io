/* Borralho: mini-chefe da onda 23 e chefe do Modo Chefão. Um bruto de lava que derrete quando quer,
   vira um slime de fogo, e só queria um abraço. Quando gasta o fogo todo, apaga e vira pedra: é a hora
   de bater. Com metade da vida ele ferve e passa a queimar azul.
   Arte: scripts/lib/borralho.cjs · medidas: borralho-frames.js (gerado). */
(function(g){
 'use strict';
 const {round:R,floor:F,ceil:C,abs:A,min,max,sin,cos,hypot,atan2,sqrt,PI}=Math;
 const u01=k=>max(0,min(1,k)),mist=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a);
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const CFG=Object.freeze({
  // esc: quantas unidades do mapa vale cada pixel da arte. Corpo, mão esticada, boca e barra seguem esta medida.
  esc:1.5,pe:20,vira:.5,perto:90,reforma:640,acende:420,
  gosma:{derrete:700,mira:600,trava:.6,voa:520,cai:280,alto:128,raio:56,dano:.55,saltos:3,saltosF:4,max:380,estouro:104,danoEstouro:.5,apaga:1500,gotas:3,raioGota:34,danoGota:.3},
  chicote:{arma:660,arma2:440,trava:.6,vai:150,preso:900,entre:260,volta:280,min:210,max:430,larg:19,dano:.6,joga:70},
  sopro:{arma:780,dura:1500,volta:420,meio:.34,varre:1,alc:250,dano:.2,cada:300},
  chuva:{arma:620,careca:900,volta:420,n:7,nF:11,cada:130,cai:900,raio:44,dano:.42},
  cospe:{arma:580,volta:460,n:2,nF:3,pulos:5,pulo:640,pega:30,longe:128,estouro:54,dano:.34},
  palma:{arma:940,fecha:820,volta:520,longe:250,alto:196,vao:48,desvio:[72,116],dano:.55,segunda:760},
  tapa:{arma:450,volta:500,raio:106,meio:.9,dano:.5,joga:92,descanso:3600},
  rola:{derrete:620,mira:820,trava:.55,vel:700,trechos:3,trechosF:4,total:1500,totalF:2100,larg:27,dano:.6,joga:88,apaga:1700},
  abraco:{derrete:560,mira:760,trava:.62,vel:560,min:170,max:420,alto:96,pega:43,ritmo:290,apertos:5,dano:.11,final:.34,joga:150,apaga:1700},
  urro:{solta:640,volta:720,raio:170,empurra:90},
  poca:{abre:260,dura:4300,rx:62,ry:36,max:9},chama:{dura:1500,max:46},brasa:{dano:.06,cada:420},
 });
 const NOMES={gosma:'VIROU SLIME!',chicote:'BRAÇO ELÁSTICO!',sopro:'BAFO DE FORNALHA!',chuva:'ARRANCOU O CABELO!',cospe:'VÃO, MENINOS!',palma:'PAREDES DE FOGO · ACHE O VÃO!',tapa:'TAPÃO!',rola:'RICOCHETE!',abraco:'ABRAÇO QUENTINHO! FUJA!'};
 const LAVA=['#fd9322','#ffce45','#d0211c','#fff5b8','#97131f'],AZUL=['#3d9df2','#79d6fb','#2364d6','#ffffff','#1a3a9c'],FUMO=['#6d6470','#958a94','#4a4350'];
 const RAMPA=['#2b0616','#5e0b1d','#97131f','#d0211c','#f2541a','#fd9322','#ffce45','#fff5b8'],RAMPA_AZUL=['#0a0c34','#131f63','#1a3a9c','#2364d6','#3d9df2','#79d6fb','#bdf4ff','#ffffff'];
 const pocas=[],chamas=[],brasas=[],gotas=[],crias=[],paredes=[],colunas=[],marcas=[],graos=[];let adeus=null,calor=0;const queimado=new WeakMap();
 const imagens={};
 const img=n=>{if(typeof Image==='undefined')return null;const im=imagens[n]??=Object.assign(new Image(),{src:'assets/bosses/borralho/'+n+'.png'});return im.complete&&im.naturalWidth?im:null};
 for(const n of ['corpo','pecas'])img(n);
 const S=()=>g.MXSinais,D=()=>g.MXBorralhoFolhas;
 const mundo=()=>({w:g.MXWorld?.w||W,h:g.MXWorld?.h||H});
 const limites=()=>g.MXWorld?.bounds||{l:40,r:mundo().w-40,t:200,b:mundo().h-40};
 const dentro=(x,y,m=26)=>{const b=limites();return {x:max(b.l+m,min(b.r-m,x)),y:max(b.t+m*.8,min(b.b-m*.75,y))}};
 const herois=()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
 const som=n=>g.Audio?.reforged?.(n,'borralho');
 const fere=(b,p,k,continuo=false)=>danoChefe(b,p,b.damage*k,continuo);
 const empurra=(p,x,y,n)=>{if(n>=20&&g.MXDevorador)return void g.MXDevorador.lanca(p,x*n,y*n,220,false);p.x+=x*n;p.y+=y*n;if(typeof clampCampaignEntity==='function')clampCampaignEntity(p,p.radius)};
 const cores=b=>b?.azul?AZUL:LAVA;
 const espalha=(x,y,n,forca,cor=LAVA,alto=1)=>{for(let i=0;i<n;i++)graos.push({x,y,dx:rnd(-1,1)*forca,dy:rnd(-.5,.6)*forca,ms:-rnd(0,50),dur:rnd(300,660),s:2+F(rnd(0,3))*2,h:rnd(.4,1.1)*forca*alto,c:cor[i%cor.length]})};
 const quadroEm=(m,l)=>{for(let i=1;i<l.length;i++)if(m<l[i][0]){const [a,p]=l[i-1],[b,q]=l[i];return mist(p,q,u01((m-a)/(b-a||1)))}return l.at(-1)[1]};
 const ateBorda=(x,y,a,n,m=50)=>{const b=limites(),ca=cos(a),sa=sin(a);let d=n;if(ca>.01)d=min(d,(b.r-m-x)/ca);if(ca<-.01)d=min(d,(b.l+m-x)/ca);if(sa>.01)d=min(d,(b.b-m*.75-y)/sa);if(sa<-.01)d=min(d,(b.t+m*.8-y)/sa);return max(0,d)};
 /* Caminho do ricochete: bate na borda e volta espelhado, até acabar os trechos ou a distância. */
 function rota(x,y,a,n,total,m=50){
  const b=limites(),l=[{x,y,a}];let ca=cos(a),sa=sin(a),resta=total;
  for(let i=0;i<n&&resta>1;i++){
   const dx=ca>.001?(b.r-m-x)/ca:ca<-.001?(b.l+m-x)/ca:1e9,dy=sa>.001?(b.b-m*.75-y)/sa:sa<-.001?(b.t+m*.8-y)/sa:1e9,d=max(0,min(dx,dy,resta));
   x+=ca*d;y+=sa*d;resta-=d;l.at(-1).d=d;
   if(A(dx-dy)<24){ // no canto ele voltaria por onde veio: sai pelo lado mais comprido
    const v=atan2(-sa,-ca),q=ateBorda(x,y,v+.55,1e9)>ateBorda(x,y,v-.55,1e9)?v+.55:v-.55;ca=cos(q);sa=sin(q);l.push({x,y,a:q});continue;
   }
   if(dx<=dy)ca=-ca;else sa=-sa;
   // Batida de frente voltaria pela mesma linha: abre o ângulo para o lado em que há mais chão.
   const reto=dx<=dy?A(sa):A(ca);if(reto<.3){const v=dx<=dy?(b.t+b.b)/2-y:(b.l+b.r)/2-x,s=(reto>.05?(dx<=dy?sa:ca):v)<0?-1:1;if(dx<=dy){sa=.42*s;ca=Math.sign(ca)*sqrt(1-sa*sa)}else{ca=.42*s;sa=Math.sign(sa)*sqrt(1-ca*ca)}}
   l.push({x,y,a:atan2(sa,ca)});
  }
  l.at(-1).d=0;return l.filter((q,i)=>i===0||i===l.length-1||q.d>8);
 }
 const poca=(b,x,y,k=1)=>{const o=dentro(x,y,30);if(pocas.length>=CFG.poca.max)pocas.shift();pocas.push({x:o.x,y:o.y,ms:0,k,dono:b,azul:b.azul})};
 const chama=(b,x,y,dura=CFG.chama.dura,k=1)=>{if(chamas.length>=CFG.chama.max)chamas.shift();chamas.push({x,y,ms:0,dura,k,dono:b,azul:b.azul,i:F(rnd(0,8))})};
 /* Tudo o que cai no chão de uma vez: dano na marca, fogo para o alto e a marca de queimado. */
 function pancada(b,x,y,raio,k,forca=50){
  triggerScreenShake(9,260);som('rupture');espalha(x,y,22,raio*1.4,cores(b),1.2);marcas.push({x,y,ms:0,r:raio*.6,s:F(rnd(0,99))});
  if(typeof BossModifierSystem!=='undefined')BossModifierSystem.golpeForte(b,x,y,b.damage);
  for(const p of herois())if(!p._dashActive&&S().noElipse(p,x,y,raio,raio*.72)){fere(b,p,k);const a=atan2(p.y-y,p.x-x);empurra(p,cos(a),sin(a),forca)}
 }

 /* ── Desenho de um quadro do atlas ── */
 function quadro(c,est,i,dir,vira,x,y,{esc=CFG.esc,alfa=1,azul=false}={}){
  const l=D()?.mapa[est]?.[dir==='side'?1:dir==='north'?2:0],im=azul&&img('corpo_azul')||img('corpo');if(!l||!im)return false;
  const n=l.length,[sx,sy,w,h,ox,oy]=l[((F(i)%n)+n)%n];
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alfa;c.translate(R(x/2)*2,R(y/2)*2);if(vira)c.scale(-1,1);c.drawImage(im,sx,sy,w,h,ox*esc,oy*esc,w*esc,h*esc);c.restore();return true;
 }
 /* Peças soltas: 0 fogo · 1 poça · 2 cria · 3 tufo de cabelo · 4 mão · 5 coluna. */
 const peca=(c,l,i,x,y,{esc=2,pe=null,azul=false,vira=false}={})=>{const im=azul&&img('pecas_azul')||img('pecas'),q=D()?.pecas[l];if(!im||!q)return;const [w,h,sy,n]=q;c.save();c.imageSmoothingEnabled=false;c.translate(R(x/2)*2,R(y/2)*2);if(vira)c.scale(-1,1);c.drawImage(im,(((F(i)%n)+n)%n)*w,sy,w,h,R(-w*esc/2),R(-(pe??h/2)*esc),R(w*esc),R(h*esc));c.restore()};
 function sombra(c,x,y,rx,ry,k=.34){c.globalAlpha=k;for(let j=-ry;j<=ry;j+=4){const l=rx*sqrt(max(0,1-(j/(ry+2))**2));box(c,x-l,y+j,R(l*2),4,'#1a0508')}c.globalAlpha=1}
 /* Tela pequena, de 2 em 2 unidades, para o que é pintado ponto a ponto: braço esticado e labareda. */
 const cor32=h=>{const v=parseInt(h.slice(1),16);return (255<<24|(v&255)<<16|(v&0xff00)|v>>16)>>>0},TONS=[RAMPA,RAMPA_AZUL].map(l=>l.map(cor32)),TINTA=cor32('#130f1c');
 let tela=null,lapis=null,dados=null,buf=null,TL=0,TA=0;
 function folhaLimpa(w,h){
  if(typeof document==='undefined'||!(w>0&&h>0))return false;
  if(w>TL||h>TA){TL=max(TL,C(w/32)*32);TA=max(TA,C(h/32)*32);tela??=document.createElement('canvas');tela.width=TL;tela.height=TA;lapis=tela.getContext('2d');dados=lapis.createImageData(TL,TA);buf=new Uint32Array(dados.data.buffer)}
  for(let y=0;y<h;y++)buf.fill(0,y*TL,y*TL+w);return true;
 }
 const despeja=(c,x0,y0,w,h)=>{lapis.putImageData(dados,0,0,0,0,w,h);c.save();c.imageSmoothingEnabled=false;c.drawImage(tela,0,0,w,h,x0*2,y0*2,w*2,h*2);c.restore()};
 /* Braço esticado: um cano de lava com o brilho correndo do ombro para a mão. */
 function braco(c,P,t,azul){
  let a=1e9,b=1e9,d=-1e9,e=-1e9;for(const [x,y,r] of P){a=min(a,x-r);d=max(d,x+r);b=min(b,y-r);e=max(e,y+r)}
  const x0=F(a/2)-2,y0=F(b/2)-2,w=C(d/2)-x0+3,h=C(e/2)-y0+3,q=TONS[azul?1:0];if(!folhaLimpa(w,h))return;let s=0;
  for(let i=1;i<P.length;i++){
   const [ax,ay,ar]=P[i-1],[bx,by,br]=P[i],l=hypot(bx-ax,by-ay)/2;if(l<.01)continue;const tx=(bx-ax)/2/l,ty=(by-ay)/2/l,n=C(l/.5);
   for(let j=0;j<n;j++){const k=j/n,X=mist(ax,bx,k)/2-x0,Y=mist(ay,by,k)/2-y0,r=mist(ar,br,k)/2,z=s+l*k;
    for(let o=-r;o<=r;o+=.6){const x=R(X-ty*o),y=R(Y+tx*o);if(x<1||y<1||x>=w-1||y>=h-1)continue;const v=o/(r+.3),lu=ty*v*.5-tx*v*.7+sqrt(1-v*v)*.5,veio=sin(z*.3-t*.016+sin(v*2.4+z*.11)*1.5)>.82;
     buf[y*TL+x]=q[max(1,min(6,F(2.7+lu*3.1+(veio?1.5:0))))]}}
   s+=l;
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*TL+x;if(buf[k])continue;const v=n=>n&&n!==TINTA;if(x>0&&v(buf[k-1])||x<w-1&&v(buf[k+1])||y>0&&v(buf[k-TL])||y<h-1&&v(buf[k+TL]))buf[k]=TINTA}
  despeja(c,x0,y0,w,h);
 }
 /* Labareda: um leque de fogo que sai da boca, com as pontas lambendo o ar. */
 const RUIDO=new Float32Array(4096).map((_,i)=>{const n=sin(i*127.1+74.7)*43758.5453;return n-F(n)});
 const grao=(x,y)=>{const X=F(x),Y=F(y),u=x-X,v=y-Y,s=u*u*(3-2*u),z=v*v*(3-2*v),q=(i,j)=>RUIDO[((Y+j)&63)*64+((X+i)&63)];return mist(mist(q(0,0),q(1,0),s),mist(q(0,1),q(1,1),s),z)};
 function labareda(c,x,y,ang,meio,alc,t,azul,forca){
  const n=alc*forca,ca=cos(ang),sa=sin(ang),lar=sin(min(1.4,meio*1.2))*n,pts=[[x,y],[x+ca*n-sa*lar,y+sa*n+ca*lar],[x+ca*n+sa*lar,y+sa*n-ca*lar],[x+ca*n*1.05,y+sa*n*1.05]];
  const a=min(...pts.map(p=>p[0]))-16,b=min(...pts.map(p=>p[1]))-26,d=max(...pts.map(p=>p[0]))+16,e=max(...pts.map(p=>p[1]))+16,x0=F(a/2),y0=F(b/2),w=C(d/2)-x0+1,h=C(e/2)-y0+1,q=TONS[azul?1:0];
  if(!folhaLimpa(w,h))return;
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){
   const dx=(X+x0)*2-x,dy=(Y+y0)*2-y,p=dx*ca+dy*sa;if(p<-4||p>n*1.08)continue;const o=dy*ca-dx*sa,k=p/n,abre=8+p*meio*1.06,l=A(o)/abre;if(l>1.25)continue;
   const r=grao(p*.034-t*.021,o*.05+9)*.62+grao(p*.08-t*.036,o*.11+31)*.38,f=1.02-k*k*.72-l*l*.62+(r-.5)*1.15;if(f<.2)continue;
   buf[Y*TL+X]=q[f<.3?1:min(7,F(1.6+f*5.6))];
  }
  despeja(c,x0,y0,w,h);
 }

 class BossBorralho{
  constructor(wave){
   const {w}=mundo();this.x=w/2;this.y=280;this.wave=wave;
   this.hp=this.maxHp=2900+wave*122;this.speed=58+wave*.6;this.damage=40+wave*2.6;
   this.radius=31;this.xpVal=160+wave*22;this.dead=false;this.type='boss_borralho';this.flashTimer=0;
   this.scale=CFG.esc;this.phase=Math.random()*6;this.facing=-1;this.facingY=1;this.dir='down';this.moveDx=0;this.moveDy=1;
   this.phase2=false;this.est='chega';this.ms=0;this.t=0;this.vez=0;this.golpeTimer=1000;this.golpeCd=1300;this.sub='';this.subMs=0;
   this.ang=0;this.z=0;this.anda_=0;this.dor=0;this.dorCd=0;this.tapaCd=2600;this.preso=null;
   img('corpo_azul');img('pecas_azul');for(const n in imagens)imagens[n].decode?.().catch(()=>{});
  }
  troca(e){this.est=e;this.ms=0;this.feito=0;this.z=0;this.parte('')}
  parte(s){this.sub=s;this.subMs=0}
  /* Derretido: o corpo é um slime no chão. */
  get gosmento(){return ['gosma','rola','abraco'].includes(this.est)&&this.sub!=='derrete'&&this.sub!=='reforma'}
  get azul(){return this.phase2&&!(this.est==='urro'&&this.ms<CFG.urro.solta)}
  get semCorpo(){return this.gosmento}
  /* As brechas: apagado feito pedra, com a mão presa no chão ou careca, esperando o fogo nascer. */
  get aberto(){return this.est==='apagado'&&this.ms<this.apagaAte-CFG.acende||this.est==='chicote'&&this.sub==='preso'||this.est==='chuva'&&this.ms>CFG.chuva.arma&&this.ms<CFG.chuva.arma+CFG.chuva.careca}
  olha(dx,dy){this.moveDx=dx;this.moveDy=dy;this.facing=dx<0?-1:1;this.facingY=dy<0?-1:1;this.dir=A(dx)>A(dy)*.75?(dx<0?'left':'right'):dy<0?'up':'down'}
  pinga(dt,cada,n=2){if(F(this.t/cada)!==F((this.t-dt*1000)/cada))espalha(this.x,this.y+CFG.pe,n,26,cores(this))}
  /* Ele é alto: com o herói acima, para antes para não escondê-lo com o corpo. */
  folga(dx,dy,n){return dy<0&&-dy>A(dx)*.7?max(n,120):n}
  update(dt,px,py){
   const ms=dt*1000;
   if(this.hp<=0){pagarAmeacaDoChefe(this);this.dead=true;this._dropLoot();return}
   if(this.est==='urro'||this.preso){this.frozen=this.slowed=false;this.flashTimer=max(0,this.flashTimer-ms)}
   else if(g.MXKraken?.efeitos(this,dt))return;
   const dx=px-this.x,dy=py-this.y,d=hypot(dx,dy)||1;
   this.t+=ms;this.ms+=ms;this.subMs+=ms;this.golpeTimer-=ms*(this.slowed?.6:1);this.tapaCd-=ms;this.dor=max(0,this.dor-ms);this.dorCd=max(0,this.dorCd-ms);
   if(!this.phase2&&this.hp<=this.maxHp*CFG.vira&&['anda','apagado'].includes(this.est)){this.phase2=true;this.troca('urro');som('windup');spawnLevelUpNotice(this.x,this.y-158,'ELE FERVEU! AGORA É FOGO AZUL!',0)}
   this[this.est]?.(dt,px,py,dx,dy,d);
  }
  get ritmo(){return this.speed*(this.slowed?.62:1)*(this.phase2?1.18:1)}
  /* ── Entre os golpes ── */
  chega(dt,px,py,dx,dy){this.olha(dx,dy);if(this.ms>820)this.troca('anda')}
  anda(dt,px,py,dx,dy,d){
   this.olha(dx,dy);const v=this.ritmo;this.parado=d<=this.folga(dx,dy,72);
   if(!this.parado){this.x+=dx/d*v*dt;this.y+=dy/d*v*dt;this.anda_+=v*dt;const p=F(this.anda_/35);if(p!==this.pisada){this.pisada=p;espalha(this.x,this.y+CFG.pe,3,22,cores(this));if(this.phase2&&p%2===0)chama(this,this.x,this.y+CFG.pe,900,.8)}}
   if(this.golpeTimer>0)return;
   if(d<this.folga(dx,dy,CFG.perto)+14&&this.tapaCd<=0)return this.comeca('tapa',dx,dy,d);
   const seq=this.phase2?['abraco','gosma','palma','chicote','rola','chuva','sopro','gosma','cospe']:['gosma','chicote','sopro','cospe','rola','chuva','palma','abraco','chicote'];
   this.comeca(seq[this.vez++%seq.length],dx,dy,d);
  }
  comeca(q,dx,dy,d=hypot(dx,dy)){
   this.troca(q);this.ang=atan2(dy,dx);this.olha(dx,dy);som('windup');this.pegos=new Set();
   if(CFG[q].derrete)this.parte('derrete');
   if(q==='gosma'){this.saltos=0;this.alvo=dentro(this.x+dx,this.y+dy)}
   if(q==='chicote'){this.vezes=this.phase2?2:1;this.parte('mira');this.comp=CFG.chicote.min;this.arma=CFG.chicote.arma}
   if(q==='sopro'){this.giro=Math.random()<.5?-1:1;this.boca=this.ang}
   if(q==='tapa')this.tapaCd=CFG.tapa.descanso;
   if(q==='palma')this.ergueParedes(this.x+dx,this.y+dy,0,CFG.palma.arma);
   if(NOMES[q])spawnLevelUpNotice(this.x,this.y-158,NOMES[q],0);
  }
  fim(k=1){this.troca('anda');this.golpeTimer=this.golpeCd*(this.phase2?.8:1)*k*rnd(.85,1.15)}
  /* Gastou o fogo: esfria, vira pedra e fica exposto até acender de novo. */
  apaga(ms,aviso='APAGOU! BATA NELE!'){this.troca('apagado');this.apagaAte=ms;espalha(this.x,this.y-30,20,60,FUMO,1.6);som('hit');if(aviso)spawnLevelUpNotice(this.x,this.y-150,aviso,0)}
  apagado(dt){
   if(this.ms<this.apagaAte-CFG.acende){if(F(this.t/160)!==F((this.t-dt*1000)/160))graos.push({x:this.x+rnd(-20,20),y:this.y-84,dx:rnd(-10,10),dy:-36,ms:0,dur:620,s:6,h:8,c:FUMO[F(rnd(0,3))]})}
   else if(!this.feito){this.feito=1;som('windup');espalha(this.x,this.y-10,16,70,cores(this),1.4)}
   if(this.ms>=this.apagaAte)this.fim(.6);
  }
  /* Do slime de volta ao corpo. `raio` faz ele brotar com uma explosão em volta. */
  refaz(raio,depois){
   const m=this.subMs;
   if(!this.brotou&&m>=CFG.reforma*.52){this.brotou=true;if(raio){this.explode(raio,CFG.gosma.danoEstouro);for(let i=0;i<8;i++){const a=i/8*PI*2+.2;colunas.push({x:this.x+cos(a)*raio*.82,y:this.y+CFG.pe+sin(a)*raio*.58,ms:-i%2*50,dura:560,k:1,azul:this.azul})}}else espalha(this.x,this.y,14,60,cores(this))}
   if(m>=CFG.reforma){this.brotou=false;depois()}
  }
  explode(raio,k){pancada(this,this.x,this.y+CFG.pe,raio,k,74);triggerScreenShake(12,340)}
  /* ── Pulos de slime: cada queda deixa uma poça, e no fim ele brota explodindo ── */
  gosma(dt,px,py,dx,dy){
   const c=CFG.gosma,m=this.subMs,n=this.phase2?c.saltosF:c.saltos;
   if(this.sub==='derrete'){this.pinga(dt,60,3);if(m>=c.derrete)this.parte('mira');return}
   if(this.sub==='mira'){
    if(m<c.mira*c.trava){this.olha(dx,dy);const d=hypot(dx,dy)||1,k=min(d,c.max);this.alvo=dentro(this.x+dx/d*k,this.y+dy/d*k,34)}
    if(m>=c.mira){this.de={x:this.x,y:this.y};this.parte('voa');som('hit');espalha(this.x,this.y+CFG.pe,12,70,cores(this))}
    return;
   }
   if(this.sub==='voa'){
    const k=u01(m/c.voa);this.x=mist(this.de.x,this.alvo.x,k);this.y=mist(this.de.y,this.alvo.y,k);this.z=sin(k*PI)*c.alto;
    if(k<1)return;
    this.z=0;this.saltos++;this.parte('cai');pancada(this,this.x,this.y+CFG.pe*.6,c.raio,c.dano);poca(this,this.x,this.y+CFG.pe*.6);
    // Fervendo, cada queda espirra gotas que também marcam o chão.
    if(this.phase2){const a0=rnd(0,PI*2);for(let i=0;i<c.gotas;i++){const a=a0+i*PI*2/c.gotas,o=dentro(this.x+cos(a)*132,this.y+sin(a)*96,24);gotas.push({ox:this.x,oy:this.y,x:o.x,y:o.y,ms:0,dur:640,dono:this,azul:this.azul})}}
    return;
   }
   if(this.sub==='cai'){if(m>=c.cai)this.parte(this.saltos<n?'mira':'reforma');return}
   this.refaz(c.estouro,()=>this.apaga(c.apaga));
  }
  /* ── Braço elástico: a mão voa numa linha e fica presa no chão ── */
  chicote(dt,px,py,dx,dy,d){
   const c=CFG.chicote,m=this.subMs;
   if(this.sub==='mira'){
    if(m<this.arma*c.trava){this.ang=atan2(dy,dx);this.olha(dx,dy);this.comp=max(80,ateBorda(this.x,this.y,this.ang,max(c.min,min(c.max,d+70)),20))}
    if(m>=this.arma){this.parte('vai');this.pegos.clear();som('hit')}
    return;
   }
   if(this.sub==='vai'){
    const k=u01(m/c.vai);for(const p of herois())if(!this.pegos.has(p)&&!p._dashActive&&S().naFaixa(p,this.x,this.y+12,this.ang,this.comp*k,c.larg)){this.pegos.add(p);fere(this,p,c.dano);empurra(p,cos(this.ang),sin(this.ang),c.joga)}
    if(k<1)return;
    const o=this.palmo(1);this.vezes--;this.parte(this.vezes>0?'entre':'preso');triggerScreenShake(9,240);som('rupture');espalha(o.x,o.y,18,80,cores(this));marcas.push({x:o.x,y:o.y,ms:0,r:30,s:F(rnd(0,99))});
    if(this.phase2)for(let r=70;r<this.comp-20;r+=54)chama(this,this.x+cos(this.ang)*r,this.y+14+sin(this.ang)*r,1300,.9);
    if(this.sub==='preso')spawnLevelUpNotice(this.x,this.y-150,'A MÃO PRENDEU · BATA NELE!',0);
    return;
   }
   if(this.sub==='entre'||this.sub==='preso'){if(m>=(this.sub==='preso'?c.preso:c.entre))this.parte('volta');return}
   if(m>=c.volta){if(this.vezes>0){this.parte('mira');this.arma=c.arma2;som('windup')}else this.fim(.8)}
  }
  /* Onde a mão está no chão quando o braço se esticou `k` (0 a 1). */
  palmo(k){return {x:this.x+cos(this.ang)*this.comp*k,y:this.y+12+sin(this.ang)*this.comp*k}}
  /* ── Bafo de fornalha: um leque de fogo que varre para um lado ── */
  sopro(dt,px,py,dx,dy){
   const c=CFG.sopro,m=this.ms-c.arma,dura=c.dura*(this.phase2?1.7:1);
   if(m<-c.arma*.4){this.ang=atan2(dy,dx);this.olha(dx,dy)}
   const k=u01(m/dura),v=this.phase2?1-A(k*2-1):k;this.boca=this.ang+this.giro*c.varre*(v-.5);
   if(m<0)return;
   if(!this.feito){this.feito=1;som('rupture');triggerScreenShake(6,300)}
   if(m<dura){
    if(F(m/110)!==F((m-dt*1000)/110)){const r=rnd(90,c.alc),a=this.boca+rnd(-c.meio,c.meio);espalha(this.x+cos(a)*r,this.y+sin(a)*r*.78,2,30,cores(this),1.6);triggerScreenShake(2,90)}
    const alc=c.alc*u01(m/240);
    for(const p of herois())if(!p._dashActive&&S().noLeque(p,this.x,this.y+6,this.boca,c.meio,18,alc)){if((this.tique??=new Map()).get(p)>m)continue;this.tique.set(p,m+c.cada);fere(this,p,c.dano,true);empurra(p,cos(this.boca),sin(this.boca),7)}
    return;
   }
   this.tique=null;if(m>=dura+c.volta)this.fim();
  }
  /* ── Chuva de cabelo: arranca o fogo da cabeça e joga para o alto. Fica careca até nascer outro ── */
  chuva(dt,px,py,dx,dy){
   const c=CFG.chuva,m=this.ms;if(m<c.arma)this.olha(dx,dy);
   if(!this.feito&&m>=c.arma){
    this.feito=1;som('hit');espalha(this.x,this.y-170,20,80,cores(this),1.4);const l=herois(),n=this.phase2?c.nF:c.n,a0=rnd(0,PI*2);
    for(let i=0;i<n;i++){const p=l[i%max(1,l.length)]||{x:px,y:py},r=i%4===0?0:rnd(70,190),a=a0+i*2.4,o=dentro(p.x+(p._moveDx||0)*(p.speed||0)*.4*(i%4===0)+cos(a)*r,p.y+(p._moveDy||0)*(p.speed||0)*.4*(i%4===0)+sin(a)*r*.75,24);brasas.push({ox:this.x,oy:this.y-150,x:o.x,y:o.y,ms:-i*c.cada,dono:this,azul:this.azul,i})}
    spawnLevelUpNotice(this.x,this.y-150,'CARECA! BATA NELE!',0);
   }
   if(m>c.arma+c.careca+c.volta)this.fim(.9);
  }
  /* ── Cospe crias: pingos que pulam atrás do herói e estouram ── */
  cospe(dt,px,py,dx,dy){
   const c=CFG.cospe,m=this.ms;if(m<c.arma)this.olha(dx,dy);
   if(!this.feito&&m>=c.arma){this.feito=1;som('hit');const n=this.phase2?c.nF:c.n,a=atan2(dy,dx),b=this.bocaEm();
    for(let i=0;i<n;i++){const q=a+(i-(n-1)/2)*.8,o=dentro(this.x+cos(q)*120,this.y+CFG.pe+sin(q)*84,24);crias.push({x:b.x,y:b.y,de:{x:this.x,y:this.y+CFG.pe},z0:this.y+CFG.pe-b.y,ate:o,ms:-i*110,pulo:0,i,dono:this,azul:this.azul,l:cos(q)<0?-1:1})}
    espalha(b.x,b.y,10,50,cores(this))}
   if(m>c.arma+c.volta)this.fim();
  }
  /* ── Palma: duas paredes de fogo se fecham sobre o herói, com um vão para passar ── */
  ergueParedes(x,y,eixo,arma){
   const c=CFG.palma,b=limites(),o=dentro(x,y,60),lado=Math.random()<.5?-1:1;let v=lado*rnd(...c.desvio);
   const p=eixo?o.x+v:o.y+v,[a,z]=eixo?[b.l+50,b.r-50]:[b.t+44,b.b-44];if(p<a||p>z)v=-v;
   paredes.push({x:o.x,y:o.y,vao:v,eixo,ms:-arma,arma,dono:this,azul:this.azul,pegos:new Set()});
  }
  palma(dt,px,py,dx,dy){
   const c=CFG.palma,m=this.ms;
   if(!this.feito&&m>=c.arma){this.feito=1;som('rupture');triggerScreenShake(8,240);const f=cos(atan2(this.moveDy,this.moveDx))*40;espalha(this.x+f,this.y-40,18,80,cores(this),1.2);if(this.phase2)this.ergueParedes(px,py,1,c.segunda)}
   if(m>c.arma+c.volta+(this.phase2?500:0))this.fim();
  }
  tapa(dt,px,py,dx,dy){
   const c=CFG.tapa,m=this.ms;if(m<c.arma*.6){this.ang=atan2(dy,dx);this.olha(dx,dy)}
   if(!this.feito&&m>=c.arma){this.feito=1;som('hit');triggerScreenShake(7,200);espalha(this.x+cos(this.ang)*60,this.y+sin(this.ang)*40,16,90,cores(this));for(const p of herois())if(!p._dashActive&&S().noLeque(p,this.x,this.y+6,this.ang,c.meio,0,c.raio)){fere(this,p,c.dano);empurra(p,cos(this.ang),sin(this.ang),c.joga)}}
   if(m>c.arma+c.volta)this.fim(.8);
  }
  /* ── Ricochete: escorrega pela arena batendo nas bordas e deixa um rastro de fogo ── */
  rola(dt,px,py,dx,dy){
   const c=CFG.rola,m=this.subMs;
   if(this.sub==='derrete'){this.pinga(dt,60,3);if(m<c.derrete)return;this.parte('mira');return this.rola(0,px,py,dx,dy)}  // já nasce mirando: o aviso é desenhado neste mesmo quadro
   if(this.sub==='mira'){
    if(m<c.mira*c.trava||!this.rota){this.ang=atan2(dy,dx);this.olha(dx,dy);this.rota=rota(this.x,this.y,this.ang,this.phase2?c.trechosF:c.trechos,this.phase2?c.totalF:c.total)}
    if(m>=c.mira){this.parte('corre');this.trecho=0;this.andou=0;this.rastro=0;this.pegos.clear();som('hit');triggerScreenShake(6,200)}
    return;
   }
   if(this.sub==='corre'){
    let passo=c.vel*dt;
    while(passo>0&&this.trecho<this.rota.length-1){
     const q=this.rota[this.trecho],p=min(passo,q.d-this.andou);this.andou+=p;passo-=p;this.x=q.x+cos(q.a)*this.andou;this.y=q.y+sin(q.a)*this.andou;this.rastro+=p;
     if(this.rastro>56){this.rastro=0;chama(this,this.x,this.y+CFG.pe,1600)}
     if(this.andou>=q.d-.01){this.trecho++;this.andou=0;const s=this.rota[this.trecho];if(this.trecho<this.rota.length-1){this.olha(cos(s.a),sin(s.a));this.pegos.clear();triggerScreenShake(7,180);som('hit');espalha(this.x,this.y,16,80,cores(this))}}
    }
    for(const p of herois())if(!this.pegos.has(p)&&!p._dashActive&&hypot(p.x-this.x,(p.y-this.y)*1.1)<c.larg+(p.radius||16)*.6){this.pegos.add(p);fere(this,p,c.dano);const a=atan2(p.y-this.y,p.x-this.x);empurra(p,cos(a),sin(a),c.joga)}
    if(this.trecho>=this.rota.length-1){this.rota=null;this.parte('reforma')}
    return;
   }
   this.refaz(0,()=>this.apaga(c.apaga));
  }
  /* ── Abraço: pula de boca aberta; quem ele pega fica dentro do slime até esquivar ── */
  abraco(dt,px,py,dx,dy,d){
   const c=CFG.abraco,m=this.subMs;
   if(this.sub==='derrete'){this.pinga(dt,60,3);if(m<c.derrete)return;this.parte('mira');return this.abraco(0,px,py,dx,dy,d)}  // já nasce mirando: o aviso é desenhado neste mesmo quadro
   if(this.sub==='mira'){
    if(m<c.mira*c.trava){this.ang=atan2(dy,dx);this.olha(dx,dy);const k=max(c.min,min(c.max,d+30));this.alvo=dentro(this.x+cos(this.ang)*k,this.y+sin(this.ang)*k,34)}
    if(m>=c.mira){this.de={x:this.x,y:this.y};this.voo=max(260,hypot(this.alvo.x-this.x,this.alvo.y-this.y)/c.vel*1000);this.parte('voa');som('hit');espalha(this.x,this.y+CFG.pe,14,80,cores(this))}
    return;
   }
   if(this.sub==='voa'){
    const k=u01(m/this.voo);this.x=mist(this.de.x,this.alvo.x,k);this.y=mist(this.de.y,this.alvo.y,k);this.z=sin(k*PI)*c.alto;
    const p=k>.15&&herois().find(h=>!h._dashActive&&hypot(h.x-this.x,(h.y-this.y)*1.1)<c.pega+(h.radius||16)*.4);if(p)return this.engole(p);
    if(k>=1){this.z=0;triggerScreenShake(8,240);som('hit');espalha(this.x,this.y+CFG.pe,20,90,cores(this));poca(this,this.x,this.y+CFG.pe*.6);this.parte('reforma');this.errou=true}
    return;
   }
   if(this.sub==='aperta')return this.aperta();
   this.refaz(0,()=>this.errou?this.apaga(c.apaga,'NINGUÉM ABRAÇOU · BATA NELE!'):this.fim(1.1));
  }
  engole(p){
   this.preso=p;this.z=0;this.apertos=0;this.solto=false;this.errou=false;const o=dentro(p.x,p.y+4,30);this.x=o.x;this.y=o.y;this.dir='down';this.moveDx=0;this.moveDy=1;this.parte('aperta');
   triggerScreenShake(8,240);som('rupture');espalha(o.x,o.y,18,70,cores(this));spawnLevelUpNotice(o.x,o.y-120,'ENGOLIU! ESQUIVE PARA ESCAPAR',0);
  }
  aperta(){
   const c=CFG.abraco,p=this.preso;if(!p||p.dead){this.preso=null;this.errou=false;return this.parte('reforma')}
   if(p._dashActive){this.solto=true;p._dashActive=false;p._dashTimer=0;p.inv=false;p.invT=0}
   p.x=this.x+sin(this.subMs*.02)*5;p.y=this.y-4;p.isMoving=false;
   while(this.apertos<c.apertos&&this.subMs>=c.ritmo*(this.apertos+.7)){
    this.apertos++;fere(this,p,c.dano,true);som('hit');triggerScreenShake(3,100);espalha(p.x,p.y-20,6,40,cores(this),1.4);
    if(p.dead)return;if(this.solto&&this.apertos>=2)return this.larga(true);
   }
   if(this.subMs>=c.ritmo*c.apertos+240)this.larga(false);
  }
  /* Solta quem está dentro. `escapou` apaga o Borralho; senão ele cospe o herói longe. */
  larga(escapou){
   const c=CFG.abraco,p=this.preso;this.preso=null;if(!p)return;const b=limites(),a=atan2((b.t+b.b)/2-this.y,(b.l+b.r)/2-this.x);
   if(!p.dead){if(!escapou){fere(this,p,c.final);som('rupture');triggerScreenShake(9,260)}empurra(p,cos(a),sin(a),escapou?96:c.joga);p.inv=true;p.invT=max(p.invT||0,650);espalha(p.x,p.y,16,80,cores(this))}
   if(escapou){spawnLevelUpNotice(p.x,p.y-60,'ESCAPOU!',0);this.errou=true}
   this.parte('reforma');
  }
  urro(){
   const c=CFG.urro,m=this.ms;
   if(!this.feito&&m>=c.solta){this.feito=1;som('rupture');triggerScreenShake(13,700);espalha(this.x,this.y,46,170,AZUL,1.4);for(const p of herois()){const a=atan2(p.y-this.y,p.x-this.x);if(hypot(p.x-this.x,p.y-this.y)<c.raio)empurra(p,cos(a),sin(a),c.empurra)}for(let i=0;i<10;i++){const a=i/10*PI*2;colunas.push({x:this.x+cos(a)*120,y:this.y+CFG.pe+sin(a)*84,ms:-i%3*60,dura:760,k:1.2,azul:true})}}
   if(m>c.solta+c.volta){this.vez=0;this.fim(.5)}
  }
  takeDmg(a){
   if(this.est==='urro'){if(!(this._avisou>performance.now())){this._avisou=performance.now()+260;espalha(this.x,this.y+10,5,40,cores(this))}return 0}
   if(typeof BossModifierSystem!=='undefined')a=BossModifierSystem.levouDano(this,a);
   if(this.aberto)a*=1.25;
   this.hp-=a;this.flashTimer=110;spawnParts(this.x,this.y-20-this.z,this.est==='apagado'?'#a89693':this.azul?'#83dcf9':'#ffd051',4,38);
   if(a>this.maxHp*.02&&this.dorCd<=0){this.dorCd=1400;this.dor=200;espalha(this.x,this.y-30-this.z,6,44,this.est==='apagado'?FUMO:cores(this))}
   if(this.hp<=0&&typeof BossModifierSystem!=='undefined')BossModifierSystem.pagarBonus(this.xpVal,this.x,this.y);
   return a;
  }
  _dropLoot(){
   this.preso=null;for(const l of [pocas,chamas,brasas,gotas,crias,paredes])l.length=0;adeus={x:this.x,y:this.y+CFG.pe,ms:0,azul:this.azul,...this.lado_()};
   espalha(this.x,this.y,40,120,cores(this));g.MXKraken?.espolio(this,'borralho','Borralho','#ffd051',10);
  }
  /* ── Desenho ── */
  lado_(){const l=this.dir==='left'||this.dir==='right';return {dir:l?'side':this.dir==='up'?'north':'south',vira:l&&this.facing>0}}
  pose(){
   const m=this.ms,s=this.subMs,t=this.t;if(this.frozen)return this.gosmento?['gelada',0]:['apagado',0];
   if(this.sub==='derrete')return ['derrete',quadroEm(s,[[0,0],[CFG[this.est].derrete,9.9]])];
   if(this.sub==='reforma')return ['reforma',quadroEm(s,[[0,0],[CFG.reforma,9.9]])];
   switch(this.est){
    case 'chega':return ['reforma',quadroEm(m,[[0,0],[820,9.9]])];
    case 'gosma':{const c=CFG.gosma;if(this.sub==='mira')return ['pula',quadroEm(s,[[0,0],[c.mira*.5,1],[c.mira,1.9]])];if(this.sub==='voa')return ['pula',quadroEm(s,[[0,2],[c.voa*.5,4],[c.voa,5.9]])];return ['pula',quadroEm(s,[[0,6],[170,7],[c.cai,7.9]])]}
    case 'rola':return this.sub==='mira'?['pula',s<200?0:1]:['rola',t/64];
    case 'abraco':return this.sub==='mira'?['abraca',F(s/130)%2]:this.sub==='voa'?['abraca',2+u01(s/this.voo)*1.9]:['abraca',4+F(s/120)%4];
    case 'chicote':{const c=CFG.chicote,a=this.arma;
     if(this.sub==='mira')return ['chicote',quadroEm(s,a===c.arma?[[0,0],[a*.55,2.4],[a-50,3.9]]:[[0,2],[a-50,3.9]])];
     if(this.sub==='volta')return ['chicote',quadroEm(s,[[0,8],[c.volta,8.9]])];return ['chicote',this.sub==='vai'?4:5+F(s/110)%3]}
    case 'sopro':{const c=CFG.sopro,a=c.arma,f=a+c.dura*(this.phase2?1.7:1);return ['sopro',m<a?quadroEm(m,[[0,0],[a*.6,3],[a-60,3.9]]):m<f?4+F(m/90)%5:quadroEm(m,[[f,9],[f+c.volta,9.9]])]}
    case 'chuva':{const c=CFG.chuva,a=c.arma;return ['chuva',quadroEm(m,[[0,0],[a*.45,2],[a-60,3.9],[a,4],[a+260,5.4],[a+c.careca-120,6.9],[a+c.careca,8],[a+c.careca+c.volta,9.9]])]}
    case 'cospe':{const a=CFG.cospe.arma;return ['cospe',quadroEm(m,[[0,0],[a*.5,2],[a-50,3.9],[a,4],[a+200,5.9],[a+CFG.cospe.volta,7.9]])]}
    case 'palma':case 'tapa':{const c=CFG[this.est],a=c.arma;return ['palma',quadroEm(m,[[0,0],[a*.5,3],[a-80,4.8],[a,5],[a+220,6.9],[a+c.volta,8.9]])]}
    case 'urro':{const c=CFG.urro,f=c.solta+c.volta;return ['urro',m>c.solta-60&&m<f-160?4+F(m/70)%4:quadroEm(m,[[0,0],[c.solta-60,3.9],[f-160,8],[f,9.9]])]}
    case 'apagado':{const f=this.apagaAte,a=f-CFG.acende;return ['apagado',m<200?quadroEm(m,[[0,7.9],[200,6]]):m<a?F(t/120)%6:quadroEm(m,[[a,6],[f,9.9]])]}
   }
   return this.parado?['idle',t/140]:['walk',this.anda_/8.4];
  }
  /* Ponto da arte (mão ou boca) no mundo, no quadro que está na tela. */
  ponto(est){
   const {dir,vira}=this.lado_(),q=D()?.pontos?.[dir]?.[est]||{},i=F((this._pose||this.pose())[1]),p=q[i]||Object.values(q)[0]||[0,-46];
   return {x:R(this.x/2)*2+(vira?-1:1)*p[0]*CFG.esc,y:R((this.y+CFG.pe)/2)*2+p[1]*CFG.esc};
  }
  bocaEm(){return this.ponto('cospe')}
  pinta(c){
   if(!this._pose)return;const [e,i]=this._pose,{dir,vira}=this.lado_();let dx=0;
   if(this.dor>0)dx=sin(this.dor*.12)*4;if(this.sub==='mira'&&this.gosmento&&this.subMs>240)dx=sin(this.ms*.11)*2;
   return quadro(c,e,i,dir,vira,this.x+dx,this.y+CFG.pe-this.z,{azul:this.azul,alfa:this.preso?.76:1});
  }
  draw(t){
   const c=ctx;this._pose=this.pose();
   const f=q=>this.pinta(q);if(g.MXBodyFx&&!this.preso)g.MXBodyFx.paint(this,c,t,f,{lado:160,cima:226,baixo:80,pe:CFG.pe});else f(c);
   if(this.preso&&!this.preso.dead){ // borbulhas: o herói aparece boiando dentro da lava
    for(let i=0;i<5;i++){const k=(this.t*.0014+i*.21)%1;box(c,x0(this.x,-26+i*13),this.y-6-k*52,4,4,cores(this)[k<.5?1:3])}
   }
   const alto=this.gosmento?100+this.z:this.est==='apagado'?this.dir==='up'?156:138:this.dir==='up'?190:180;this.topo=mist(this.topo??180,alto,this.z?.4:.12);const y=this.y-this.topo;
   drawHPBar(this.x,y,this.hp/this.maxHp,100);if(typeof BossHUD!=='undefined')BossHUD.ancorar(this,this.x,y-8);
   if(typeof bossHudCobrindo==='undefined'||!bossHudCobrindo){c.save();c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#ffe59a';c.fillText('BORRALHO',this.x,y-10);c.restore()}
  }
 }
 const x0=(x,d)=>R((x+d)/2)*2;

 const tira=(l,f)=>{for(let i=l.length-1;i>=0;i--)if(f(l[i]))l.splice(i,1)};
 /* Fogo no chão queima aos poucos, com o mesmo intervalo para todas as chamas e poças. */
 function queima(b,p,agora){if(!b||b.dead||(queimado.get(p)||0)>agora)return;queimado.set(p,agora+CFG.brasa.cada);fere(b,p,CFG.brasa.dano,true)}
 /* Onde as duas paredes estão: `d` é a distância de cada uma até o meio. */
 const vaoDe=q=>({d:CFG.palma.longe*(1-u01(q.ms/CFG.palma.fecha)**1.35)});
 let relogio=0;
 function tick(dt){
  const ms=dt*1000;relogio+=ms;for(const l of [pocas,chamas,brasas,gotas,crias,paredes,colunas,marcas,graos])for(const q of l)q.ms+=ms;
  const vivo=chefeVivo();calor=vivo?.azul?min(1,calor+dt*.8):max(0,calor-dt*.7);
  for(const q of pocas){const c=CFG.poca;if(q.ms<c.abre||q.ms>c.abre+c.dura)continue;for(const p of herois())if(!p._dashActive&&hypot((p.x-q.x)/(c.rx*q.k),(p.y+8-q.y)/(c.ry*q.k))<.92){p.slowed=true;p.slowTimer=max(p.slowTimer||0,160);p._lavaAte=(typeof performance!=='undefined'?performance:Date).now()+240;queima(q.dono,p,relogio)}}
  tira(pocas,q=>q.ms>CFG.poca.abre+CFG.poca.dura+380);
  for(const q of chamas)if(q.ms>160&&q.ms<q.dura)for(const p of herois())if(!p._dashActive&&hypot(p.x-q.x,(p.y+8-q.y)*1.4)<20*q.k+(p.radius||16)*.35)queima(q.dono,p,relogio);
  tira(chamas,q=>q.ms>q.dura+240);
  for(const q of brasas)if(!q.caiu&&q.ms>=CFG.chuva.cai){q.caiu=true;triggerScreenShake(4,140);som('hit');espalha(q.x,q.y,10,60,cores(q));marcas.push({x:q.x,y:q.y,ms:0,r:24,s:q.i*7});if(!q.dono.dead){for(const p of herois())if(!p._dashActive&&S().noElipse(p,q.x,q.y,CFG.chuva.raio,CFG.chuva.raio*.72))fere(q.dono,p,CFG.chuva.dano);chama(q.dono,q.x,q.y,1500,1.3)}}
  tira(brasas,q=>q.caiu);
  for(const q of gotas)if(q.ms>=q.dur){q.caiu=true;som('hit');espalha(q.x,q.y,8,46,cores(q));if(!q.dono.dead){const c=CFG.gosma;for(const p of herois())if(!p._dashActive&&S().noElipse(p,q.x,q.y,c.raioGota,c.raioGota*.72))fere(q.dono,p,c.danoGota);chama(q.dono,q.x,q.y,1100)}}
  tira(gotas,q=>q.caiu);
  for(const q of crias)pula(q);
  tira(crias,q=>q.fim);
  for(const q of paredes){
   const c=CFG.palma;if(q.ms<0)continue;if(!q.soltou){q.soltou=true;triggerScreenShake(6,240)}
   const {d}=vaoDe(q);for(const p of herois()){const m=q.eixo?p.y-q.y:p.x-q.x,o=q.eixo?p.x-q.x:p.y-q.y;if(q.pegos.has(p)||p._dashActive||A(o)>c.alto||A(o-q.vao)<c.vao-(p.radius||16)*.3)continue;
    if(A(A(m)-d)<15+(p.radius||16)*.4){q.pegos.add(p);fere(q.dono,p,c.dano);const s=m<0?1:-1;empurra(p,q.eixo?0:s,q.eixo?s:0,34)}}
   if(q.ms>=c.fecha){q.fim=true;triggerScreenShake(9,240);som('rupture');for(let i=-4;i<=4;i++){const o=i/4*c.alto;if(A(o-q.vao)>c.vao)espalha(q.x+(q.eixo?o:0),q.y+(q.eixo?0:o),6,70,cores(q),1.3)}}
  }
  tira(paredes,q=>q.fim||q.dono.dead);
  tira(colunas,q=>q.ms>q.dura);tira(marcas,q=>q.ms>2400);tira(graos,q=>q.ms>q.dur);if(graos.length>300)graos.splice(0,graos.length-300);
  if(adeus){adeus.ms+=ms;if(!adeus.caiu&&adeus.ms>1250){adeus.caiu=true;triggerScreenShake(10,340);som('rupture');espalha(adeus.x,adeus.y-40,30,100,FUMO)}if(adeus.ms>700&&F(adeus.ms/110)!==F((adeus.ms-ms)/110))graos.push({x:adeus.x+rnd(-30,30),y:adeus.y-rnd(20,60),dx:rnd(-10,10),dy:-40,ms:0,dur:700,s:6,h:6,c:FUMO[F(rnd(0,3))]});if(adeus.ms>4000)adeus=null}
 }
 /* Cria: agacha, marca onde vai cair e pula. No último pulo, incha e estoura. A esquiva atravessa e estoura antes. */
 function pula(q){
  const c=CFG.cospe;if(q.dono.dead){q.fim=true;return}
  const l=herois();
  if(l.some(p=>p._dashActive&&hypot(p.x-q.x,p.y-q.y)<34)&&q.pulo>0){q.fim=true;som('hit');espalha(q.x,q.y,16,60,cores(q));return}
  if(q.ms<0)return;const k=q.ms/c.pulo,ar=q.pulo?u01((k-.45)/.55):u01(k);
  if(ar>0||!q.pulo){q.x=mist(q.de.x,q.ate.x,ar);q.y=mist(q.de.y,q.ate.y,ar);q.z=sin(ar*PI)*56+(q.pulo?0:q.z0*(1-ar))}
  if(k<1)return;
  q.z=0;q.pulo++;q.ms=0;espalha(q.x,q.y,5,30,cores(q));const p=l.find(p=>hypot(p.x-q.x,(p.y-q.y)*1.2)<c.pega);
  if(p||q.pulo>c.pulos){q.fim=true;som('rupture');espalha(q.x,q.y,18,80,cores(q),1.3);marcas.push({x:q.x,y:q.y,ms:0,r:28,s:F(q.x)});for(const h of l)if(!h._dashActive&&S().noElipse(h,q.x,q.y,c.estouro,c.estouro*.72))fere(q.dono,h,c.dano);poca(q.dono,q.x,q.y,.7);return}
  const h=l.sort((m,n)=>hypot(m.x-q.x,m.y-q.y)-hypot(n.x-q.x,n.y-q.y))[0];if(!h){q.fim=true;return}
  // Cada um mira de um lado do herói, senão caem todos no mesmo lugar.
  const lado=(q.i%3-1)*46*(q.pulo>=c.pulos?.3:1),X=h.x+lado-q.x,Y=h.y+6+(q.i%2)*20-q.y,d=hypot(X,Y)||1,n=min(d,c.longe);q.de={x:q.x,y:q.y};q.ate=dentro(q.x+X/d*n,q.y+Y/d*n,20);q.l=q.ate.x<q.x?-1:1;
 }
 const chefeVivo=()=>typeof bossMajor!=='undefined'&&bossMajor?.type==='boss_borralho'&&!bossMajor.dead?bossMajor:null;

 function under(c,t){
  const K=S(),b=chefeVivo();if(!K)return;
  for(const q of marcas){ // chão chamuscado, com a rachadura ainda acesa
   const k=min(1,(2400-q.ms)/800),r=q.r;c.globalAlpha=.5*k;for(let j=-r*.7;j<=r*.7;j+=4){const l=r*sqrt(max(0,1-(j/(r*.72))**2))*(.86+.14*sin(j*.7+q.s));box(c,q.x-l,q.y+j,R(l*2),4,'#1a0709')}
   c.globalAlpha=.8*k;for(let n=0;n<6;n++){let a=n/6*PI*2+(q.s%7)*.1,x=q.x,y=q.y;for(let i=0;i<r/8;i++){a+=sin(n*7.3+i*2.9+q.s)*.42;x+=cos(a)*8;y+=sin(a)*5.6;box(c,x-2,y,6,2,q.ms<900?'#ffb84d':'#ad1c17')}}c.globalAlpha=1;
  }
  for(const q of pocas){const m=CFG.poca,f=q.ms-m.abre-m.dura,k=q.ms<m.abre?u01(q.ms/m.abre):f>0?1-u01(f/380):1;c.globalAlpha=min(1,k*1.5);peca(c,1,q.ms/170,q.x,q.y,{esc:1.5*q.k*(.3+.7*k),azul:q.azul});c.globalAlpha=1}
  for(const q of brasas)if(q.ms>0)K.elipse(c,q.x,q.y,CFG.chuva.raio,CFG.chuva.raio*.72,q.ms/CFG.chuva.cai);
  for(const q of gotas){const m=CFG.gosma;K.elipse(c,q.x,q.y,m.raioGota,m.raioGota*.72,q.ms/q.dur)}
  for(const q of crias){sombra(c,q.x,q.y+4,16,5,.3);if(q.pulo){const m=CFG.cospe,u=q.pulo>=m.pulos;K.elipse(c,q.ate.x,q.ate.y,u?m.estouro:m.pega-6,(u?m.estouro:m.pega-6)*.72,u01(q.ms/m.pulo))}}
  for(const q of paredes)if(q.ms<0)avisoParedes(c,q,1+q.ms/q.arma,t);
  if(adeus)sombra(c,adeus.x,adeus.y+4,38,9,.3*u01((4000-adeus.ms)/900));
  if(!b)return;const m=b.ms,s=b.subMs,y=b.y+CFG.pe;
  sombra(c,b.x,y+4,b.gosmento?40-b.z*.13:36,b.gosmento?12:10,.36);
  switch(b.est){
   case 'gosma':{const q=CFG.gosma;if(b.sub==='mira')K.elipse(c,b.alvo.x,b.alvo.y+CFG.pe*.6,q.raio,q.raio*.72,s/(q.mira+q.voa));else if(b.sub==='voa')K.elipse(c,b.alvo.x,b.alvo.y+CFG.pe*.6,q.raio,q.raio*.72,(q.mira+s)/(q.mira+q.voa));else if(b.sub==='reforma'&&!b.brotou)K.elipse(c,b.x,y,q.estouro,q.estouro*.72,s/(CFG.reforma*.52));else if(b.sub==='cai'&&b.saltos>=(b.phase2?q.saltosF:q.saltos))K.elipse(c,b.x,y,q.estouro,q.estouro*.72,.05);break}
   case 'chicote':{const q=CFG.chicote;if(b.sub==='mira')K.faixa(c,b.x,b.y+12,b.ang,b.comp,q.larg,s/b.arma);break}
   case 'sopro':{const q=CFG.sopro;if(m<q.arma)K.leque(c,b.x,b.y+6,b.ang,q.meio+q.varre/2,30,q.alc,m/q.arma);break}
   case 'tapa':{const q=CFG.tapa;if(m<q.arma)K.leque(c,b.x,b.y+6,b.ang,q.meio,24,q.raio,m/q.arma);break}
   case 'rola':{const q=CFG.rola;if(b.rota&&(b.sub==='mira'||b.sub==='corre'))b.rota.forEach((r,i)=>{if(r.d&&(b.sub==='mira'||i>=b.trecho))K.faixa(c,r.x,r.y+12,r.a,r.d,q.larg-4,b.sub==='mira'?u01(s/q.mira*1.2-i*.1):1)});break}
   case 'abraco':{const q=CFG.abraco;if(b.sub==='mira'||b.sub==='voa'){const o=b.sub==='mira'?b:b.de,n=hypot(b.alvo.x-o.x,b.alvo.y-o.y);K.faixa(c,o.x,o.y+12,b.ang,n,q.pega-10,b.sub==='mira'?s/q.mira:1)}break}
   case 'urro':{const q=CFG.urro;if(m<q.solta)K.elipse(c,b.x,y,q.raio*.7,q.raio*.5,m/q.solta);break}
  }
 }
 /* Aviso da palma: de onde cada parede sai, para onde vai e, em azul-claro, o vão. */
 function avisoParedes(c,q,k,t){
  const m=CFG.palma,P=(d,o)=>q.eixo?[q.x+o,q.y+d]:[q.x+d,q.y+o],pisca=k>.72&&F(performance.now()/70)%2;
  c.save();
  for(const s of [-1,1]){
   for(let o=-m.alto;o<=m.alto;o+=12){const vao=A(o-q.vao)<m.vao,[x,y]=P(s*m.longe,o);c.globalAlpha=.5+.45*k;if(!vao)box(c,x-3,y-3,6,6,pisca?'#fff0c8':'#ff6f58');
    if(!vao)for(let d=16;d<m.longe*k;d+=22){if((F(d/22)+F((o+m.alto)/12))&1)continue;const [X,Y]=P(s*(m.longe-d),o);c.globalAlpha=.2+.3*k;box(c,X-2,Y-2,4,4,'#ff9a6b')}}
   for(const e of [-1,1])for(let d=0;d<=m.longe;d+=12){const [x,y]=P(s*d,q.vao+e*m.vao);c.globalAlpha=.75;box(c,x-2,y-2,5,4,'#8df4ff')}
   for(let n=0;n<3;n++){const [x,y]=P(s*(30+n*34+F(t/60)%6*2),q.vao);c.globalAlpha=.85;for(let i=0;i<4;i++)for(const e of [-1,1]){const [X,Y]=q.eixo?[x+e*(i*3),y-s*(9-i*3)]:[x-s*(9-i*3),y+e*(i*3)];box(c,X-1,Y-1,4,4,'#dffcff')}}
  }
  c.restore();
 }
 function ents(c,t){
  const l=[],b=chefeVivo();
  for(const q of chamas){const f=u01((q.dura+240-q.ms)/320),k=min(1,q.ms/140)*(.35+.65*f)*q.k;l.push({y:q.y,fn(){peca(c,0,q.ms/80+q.i,q.x,q.y+6,{esc:1.5*k,pe:40,azul:q.azul})}})}
  for(const q of colunas)if(q.ms>=0)l.push({y:q.y,fn(){peca(c,5,q.ms/q.dura*7.9,q.x,q.y+6,{esc:q.k,pe:110,azul:q.azul})}});
  for(const q of brasas)if(q.ms>0){const k=u01(q.ms/CFG.chuva.cai);l.push({y:q.y,fn(){
   // Metade do tempo o tufo sobe da mão; na outra ele despenca em cima da marca.
   if(k<.34){const u=k/.34;peca(c,3,q.ms/70,mist(q.ox,mist(q.ox,q.x,.3),u),q.oy-u*420,{esc:1.5,pe:66,azul:q.azul})}else{const u=(k-.34)/.66;peca(c,3,q.ms/60,q.x,q.y-(1-u*u)*520,{esc:1.5,pe:66,azul:q.azul})}}})}
  for(const q of gotas){const k=u01(q.ms/q.dur);l.push({y:q.y,fn(){peca(c,3,q.ms/60,mist(q.ox,q.x,k),mist(q.oy,q.y,k)-sin(k*PI)*110,{esc:.9,pe:62,azul:q.azul})}})}
  for(const q of crias)if(q.ms>=0){const c2=CFG.cospe,k=q.ms/c2.pulo,ar=q.pulo?(k-.45)/.55:k,i=q.pulo?(k<.45?(k<.2?0:k<.32?1:2):ar<.5?3:ar<.85?4:5):4,inf=q.pulo>=c2.pulos?1.2+.12*sin(q.ms*.05):1;l.push({y:q.y,fn(){peca(c,2,i,q.x,q.y+6-(q.z||0),{esc:1.5*inf,pe:43,azul:q.azul,vira:q.l>0})}})}
  for(const q of paredes)if(q.ms>=0){const m=CFG.palma,{d}=vaoDe(q);for(const s of [-1,1])for(let o=-m.alto;o<=m.alto;o+=26){if(A(o-q.vao)<m.vao)continue;const x=q.eixo?q.x+o:q.x+s*d,y=q.eixo?q.y+s*d:q.y+o;l.push({y,fn(){const k=min(1,q.ms/140);peca(c,0,t/62+o*.31+s*3,x+sin(o+t*.01)*3,y+8,{esc:(1.5+.3*sin(o*1.7))*k,pe:40,azul:q.azul,vira:s>0})}})}}
  if(b?.est==='chicote'&&['vai','entre','preso','volta'].includes(b.sub))l.push({y:sin(b.ang)>.15?b.y+max(4,sin(b.ang)*b.comp*.5):b.y+(sin(b.ang)<-.3?-6:4),fn(){estica(c,b,t)}});
  if(b?.est==='sopro'&&b.ms>=CFG.sopro.arma){const q=CFG.sopro,m=b.ms-q.arma,f=q.dura*(b.phase2?1.7:1);if(m<f+140)l.push({y:b.y+(sin(b.boca)<-.3?-6:34),fn(){const o=b.ponto('sopro'),ex=b.x+cos(b.boca)*q.alc,ey=b.y+10+sin(b.boca)*q.alc*.78;labareda(c,o.x,o.y,atan2(ey-o.y,ex-o.x),q.meio,hypot(ex-o.x,ey-o.y),b.t,b.azul,u01(m/240)*(m>f?1-(m-f)/160:1))}})}
  if(adeus)l.push({y:adeus.y-CFG.pe,fn(){const o=adeus,m=o.ms;quadro(c,'morte',min(13,m/150),o.dir,o.vira,o.x+(m>700&&m<1250?sin(m*.12)*2:0),o.y,{azul:o.azul,alfa:1-u01((m-3200)/760)})}});
  return l;
 }
 /* O braço sai da mão que ele jogou, faz uma barriga no ar e termina na mão aberta. */
 function estica(c,b,t){
  const q=CFG.chicote,s=b.subMs,k=b.sub==='vai'?u01(s/q.vai):b.sub==='volta'?1-u01(s/(q.volta*.8)):1;if(k<=.04)return;
  const o=b.ponto('chicote'),e=b.palmo(k),preso=b.sub!=='vai'&&b.sub!=='volta',puxa=preso?sin(s*.05)*u01((s-160)/200)*4:0,ca=cos(b.ang),sa=sin(b.ang),fx=e.x-ca*20,fy=e.y-6-sa*14,n=hypot(fx-o.x,fy-o.y)||1,P=[];
  for(let i=0;i<=16;i++){const u=i/16,arco=sin(u*PI)*(preso?-n*.05:n*.1),on=sin(u*9-t*.02)*sin(u*PI)*(preso?3+puxa:5);P.push([mist(o.x,fx,u)-sa*on,mist(o.y,fy,u)-arco+ca*on,mist(12,8.5,sin(min(1,u*1.5)*PI/2))+(u>.86?(u-.86)*17:0)])}
  braco(c,P,b.t,b.azul);
  const d=((R(b.ang/(PI/4))%8)+8)%8;peca(c,4,(preso?8:0)+d,e.x+(preso?puxa*.4:0),e.y-4,{esc:CFG.esc,azul:b.azul});
 }
 function over(c,t){
  for(const q of graos)if(q.ms>0){const k=q.ms/q.dur,s=max(2,R(q.s*(1-k*.5)/2)*2);box(c,q.x+q.dx*k-s/2,q.y+q.dy*k-sin(k*PI)*q.h-s/2,s,s,q.c)}
  if(calor>.02&&player&&g.MXWorld?.cfg?.particles!==false)fagulhas(c,t);
 }
 /* Segunda metade da luta: fagulhas azuis subindo pela tela inteira. */
 function fagulhas(c,t){
  const n=g.MXWorld?.cfg?.motion?14:46;
  for(let i=0;i<n;i++){const v=.05+(i%5)*.018,k=((i*97+t*v)%760)/760,X=player.x-640+(i*173)%1280+sin(t*.002+i*1.7)*16,Y=player.y+380-k*760,h=i%4?4:8;c.globalAlpha=calor*sin(k*PI)*(i%3?.5:.85);box(c,x0(X,0),R(Y/2)*2,2+i%2*2,h,AZUL[i%4])}
  c.globalAlpha=1;
 }
 function reset(){for(const l of [pocas,chamas,brasas,gotas,crias,paredes,colunas,marcas,graos])l.length=0;adeus=null;calor=0}
 /* Menus e conversa de entrada. `chega` (0 a 1) faz ele brotar do slime; `golpe` bate palma. */
 function retrato(c,x,y,t,{golpe=0,chega=1}={}){
  if(!img('corpo')||!D())return false;
  if(chega<1)return quadro(c,'reforma',chega*9.9,'side',false,x,y);
  return quadro(c,golpe>0?'palma':'idle',golpe>0?mist(0,8.9,golpe):t*6,'side',false,x,y);
 }
 g.BossBorralho=BossBorralho;
 g.MXBorralho={CFG,tick,under,ents,over,reset,retrato,quadro,rota,pocas,chamas,brasas,gotas,crias,paredes,colunas,marcas};
})(globalThis);
