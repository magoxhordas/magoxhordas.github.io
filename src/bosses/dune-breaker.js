/* Quebra-Dunas: mini-chefe da onda 18 e chefe do Modo Chefão. Um rinoceronte de areia prensada
   que se desmancha, corre por baixo do chão e volta já com o martelo descendo.
   Todo golpe marca o chão antes de machucar, e os mais fortes deixam ele exposto depois.
   Arte: scripts/lib/rino.cjs · medidas: dune-breaker-frames.js (gerado). */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,PI}=Math;
 const u01=k=>max(0,min(1,k)),mist=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a);
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const CFG=Object.freeze({
  pe:20,vira:.5,perto:100,
  sumico:{some:640,vel:640,corre:900,marca:720,sobe:470,bate:120,frente:108,raio:82,volta:700,entre:300,dano:.85,anel:270,velAnel:310,danoAnel:.4},
  investida:{arma:880,arma2:520,trava:.6,vel:860,max:600,larg:32,freia:460,tonto:1700,dano:.8,joga:130},
  chifrada:{arma:430,volta:560,raio:112,meio:.95,dano:.6,joga:96,descanso:3600},
  muralha:{arma:820,volta:700,frente:108,raio:70,dano:.75,vel:310,longe:470,larg:138,larg3:46,abre:.66,danoOnda:.5},
  giro:{arma:680,dura:2700,vel:142,raio:118,dano:.45,joga:52,tonto:1150},
  arremesso:{arma:700,vai:560,para:460,volta:760,min:190,max:430,larg:27,dano:.6,pega:300},
  pisa:{arma:600,volta:560,raio:78,dano:.45,pocos:3,max:5,longe:150},
  poco:{abre:760,dura:5600,rx:84,ry:58,puxa:52,cada:560,dano:.05},
  miragem:{some:640,sobe:620,segura:560,entre:330,postos:[[-206,44],[206,44],[-110,-56],[110,-56]],postosBaixa:[[-238,60],[238,60],[-122,-20],[122,-20]],frente:108,raio:62,dano:.42,danoReal:.8,preso:1150},
  urro:{solta:560,volta:560,raio:150,empurra:88},
 });
 const NOMES={sumico:'ELE VIROU AREIA!',investida:'INVESTIDA!',chifrada:'CHIFRADA!',muralha:'MURALHA DE AREIA!',giro:'MARTELO GIRATÓRIO!',arremesso:'O MARTELO VAI E VOLTA!',pisa:'AREIA MOVEDIÇA!',miragem:'MIRAGEM! QUAL É O VERDADEIRO?'};
 const AREIA=['#dba940','#f3d068','#b27c2c','#fff0ac','#7d4f1c'],AZUL=['#7ff0dc','#22b3b0','#e2fff4'];
 const cristas=[],muros=[],martelos=[],pocos=[],copias=[],aneis=[],marcas=[],graos=[];let adeus=null,vento=0;
 const imagens={};
 const img=n=>{if(typeof Image==='undefined')return null;const im=imagens[n]??=Object.assign(new Image(),{src:'assets/bosses/dunebreaker/'+n+'.png'});return im.complete&&im.naturalWidth?im:null};
 for(const n of ['corpo','areia'])img(n);
 const S=()=>g.MXSinais,D=()=>g.MXRinoFolhas;
 const mundo=()=>({w:g.MXWorld?.w||W,h:g.MXWorld?.h||H});
 const limites=()=>g.MXWorld?.bounds||{l:40,r:mundo().w-40,t:200,b:mundo().h-40};
 const dentro=(x,y,m=26)=>{const b=limites();return {x:max(b.l+m,min(b.r-m,x)),y:max(b.t+m*.8,min(b.b-m*.75,y))}};
 const herois=()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
 const som=n=>g.Audio?.reforged?.(n,'dune_breaker');
 const fere=(b,p,k,continuo=false)=>danoChefe(b,p,b.damage*k,continuo);
 const empurra=(p,x,y,n)=>{if(n>=20&&g.MXDevorador)return void g.MXDevorador.lanca(p,x*n,y*n,220,false);p.x+=x*n;p.y+=y*n;if(typeof clampCampaignEntity==='function')clampCampaignEntity(p,p.radius)};
 const espalha=(x,y,n,forca,cores=AREIA,alto=1)=>{for(let i=0;i<n;i++)graos.push({x,y,dx:rnd(-1,1)*forca,dy:rnd(-.5,.6)*forca,ms:-rnd(0,50),dur:rnd(300,640),s:2+F(rnd(0,3))*2,h:rnd(.4,1.1)*forca*alto,c:cores[i%cores.length]})};
 const quadroEm=(m,l)=>{for(let i=1;i<l.length;i++)if(m<l[i][0]){const [a,p]=l[i-1],[b,q]=l[i];return mist(p,q,u01((m-a)/(b-a||1)))}return l.at(-1)[1]};
 /* Até onde dá para correr nesta direção antes de bater na borda. */
 const ateBorda=(x,y,a,n,m=64)=>{const b=limites(),ca=cos(a),sa=sin(a);let d=n;if(ca>.01)d=min(d,(b.r-m-x)/ca);if(ca<-.01)d=min(d,(b.l+m-x)/ca);if(sa>.01)d=min(d,(b.b-m*.75-y)/sa);if(sa<-.01)d=min(d,(b.t+m*.8-y)/sa);return max(0,d)};
 /* Pancada de martelo no chão: dano na marca, areia para o alto e a rachadura que fica. */
 function pancada(b,x,y,raio,k,forca=60){
  triggerScreenShake(12,320);som('rupture');espalha(x,y,30,120,AREIA,1.2);marcas.push({x,y,ms:0,s:F(rnd(0,99))});
  for(let i=0;i<8;i++){const a=i/8*PI*2+.2;cristas.push({x:x+cos(a)*raio*.96,y:y+sin(a)*raio*.7,ms:-i%2*40,k:.4})}
  if(typeof BossModifierSystem!=='undefined')BossModifierSystem.golpeForte(b,x,y,b.damage);
  for(const p of herois())if(S().noElipse(p,x,y,raio,raio*.72)){fere(b,p,k);const a=atan2(p.y-b.y,p.x-b.x);empurra(p,cos(a),sin(a),forca)}
 }

 /* ── Desenho de um quadro do atlas ── */
 function quadro(c,est,i,dir,vira,x,y,{esc=2,alfa=1}={}){
  const l=D()?.mapa[est]?.[dir==='side'?1:dir==='north'?2:0],im=img('corpo');if(!l||!im)return false;
  const n=l.length,[sx,sy,w,h,ox,oy]=l[((F(i)%n)+n)%n];
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alfa;c.translate(R(x/2)*2,R(y/2)*2);if(vira)c.scale(-1,1);c.drawImage(im,sx,sy,w,h,ox*esc,oy*esc,w*esc,h*esc);c.restore();return true;
 }
 /* Peças soltas: 0 crista · 1 martelo · 2 areia movediça · 3 montinho. */
 const peca=(c,l,i,x,y,esc=2,pe=null)=>{const im=img('areia'),q=D()?.pecas[l];if(!im||!q)return;const [w,h,sy,n]=q;c.save();c.imageSmoothingEnabled=false;c.drawImage(im,(F(i)%n)*w,sy,w,h,R(x-w*esc/2),R(y-(pe??h/2)*esc),w*esc,h*esc);c.restore()};
 function sombra(c,x,y,rx,ry,k=.34){c.globalAlpha=k;for(let j=-ry;j<=ry;j+=4){const l=rx*Math.sqrt(1-(j/(ry+2))**2);box(c,x-l,y+j,R(l*2),4,'#2a1606')}c.globalAlpha=1}

 class BossDuneBreaker{
  constructor(wave){
   const {w}=mundo();this.x=w/2;this.y=280;this.wave=wave;
   this.hp=this.maxHp=2760+wave*118;this.speed=64+wave*.6;this.damage=38+wave*2.6;
   this.radius=40;this.xpVal=150+wave*22;this.dead=false;this.type='boss_dune_breaker';this.flashTimer=0;
   this.scale=2;this.phase=Math.random()*6;this.facing=-1;this.facingY=1;this.dir='down';this.moveDx=0;this.moveDy=1;
   this.phase2=false;this.est='chega';this.ms=0;this.t=0;this.vez=0;this.golpeTimer=1000;this.golpeCd=1350;
   this.ang=0;this.anda_=0;this.dor=0;this.dorCd=0;this.chifreCd=2600;this.voltas=0;this.passoIr='';
   for(const n in imagens)imagens[n].decode?.().catch(()=>{});
  }
  troca(e){this.est=e;this.ms=0;this.feito=0;this.sub='';this.subMs=0}
  parte(s){this.sub=s;this.subMs=0}
  /* Virado em areia: nada acerta nele. */
  get embaixo(){return (this.est==='sumico'||this.est==='miragem')&&(this.sub==='corre'||this.sub==='marca'&&this.subMs<CFG.sumico.marca-CFG.sumico.sobe*.6||this.sub==='some'&&this.subMs>CFG.sumico.some*.55||this.sub==='sobe'&&this.subMs<CFG.miragem.sobe*.4)}
  get diveState(){return this.embaixo?'diving':'ground'}
  get semCorpo(){return this.embaixo||this.est==='investida'&&this.sub==='corre'||this.est==='giro'}
  get semMartelo(){return this.est==='arremesso'&&this.feito>0&&this.sub!=='pega'}
  /* As brechas: chifre preso na borda, tonto do giro, martelo cravado no chão ou longe da mão. */
  get aberto(){return this.est==='tonto'||this.semMartelo||this.sub==='preso'}
  olha(dx,dy){this.moveDx=dx;this.moveDy=dy;this.facing=dx<0?-1:1;this.facingY=dy<0?-1:1;this.dir=A(dx)>A(dy)*.75?(dx<0?'left':'right'):dy<0?'up':'down'}
  poeira(dt,cada,n=3){if(F(this.t/cada)!==F((this.t-dt*1000)/cada))espalha(this.x,this.y+CFG.pe,n,26)}
  /* Ele é alto: com o herói acima, para antes para não escondê-lo com o corpo. */
  folga(dx,dy,n){return dy<0&&-dy>A(dx)*.7?max(n,150):n}
  update(dt,px,py){
   const ms=dt*1000;
   if(this.hp<=0){pagarAmeacaDoChefe(this);this.dead=true;this._dropLoot();return}
   if(this.embaixo||this.est==='urro'){this.frozen=this.slowed=false;this.flashTimer=max(0,this.flashTimer-ms)}
   else if(g.MXKraken?.efeitos(this,dt))return;
   const dx=px-this.x,dy=py-this.y,d=hypot(dx,dy)||1;
   this.t+=ms;this.ms+=ms;this.subMs+=ms;this.golpeTimer-=ms*(this.slowed?.6:1);this.chifreCd-=ms;this.dor=max(0,this.dor-ms);this.dorCd=max(0,this.dorCd-ms);
   if(!this.phase2&&this.hp<=this.maxHp*CFG.vira&&['anda','tonto'].includes(this.est)){this.phase2=true;this.troca('urro');som('windup');spawnLevelUpNotice(this.x,this.y-190,'A TEMPESTADE OBEDECE A ELE!',0)}
   this[this.est]?.(dt,px,py,dx,dy,d);
  }
  get ritmo(){return this.speed*(this.slowed?.62:1)*(this.phase2?1.18:1)}
  /* ── Entre os golpes ── */
  chega(dt,px,py,dx,dy){this.olha(dx,dy);if(this.ms>700)this.troca('anda')}
  anda(dt,px,py,dx,dy,d){
   this.olha(dx,dy);const v=this.ritmo;this.parado=d<=this.folga(dx,dy,86);
   if(!this.parado){this.x+=dx/d*v*dt;this.y+=dy/d*v*dt;this.anda_+=v*dt;const p=F(this.anda_/44);if(p!==this.pisada){this.pisada=p;espalha(this.x,this.y+CFG.pe,3,22);if(d<260)triggerScreenShake(1.5,70)}}
   if(this.golpeTimer>0)return;
   if(d<this.folga(dx,dy,CFG.perto)+14&&this.chifreCd<=0)return this.comeca('chifrada',dx,dy,d);
   const seq=this.phase2?['miragem','investida','giro','sumico','pisa','muralha','arremesso','sumico']:['sumico','investida','muralha','sumico','arremesso','pisa','investida','giro'];
   this.comeca(seq[this.vez++%seq.length],dx,dy,d);
  }
  comeca(q,dx,dy,d=hypot(dx,dy)){
   this.troca(q);this.ang=atan2(dy,dx);this.olha(dx,dy);som('windup');this.pegos=new Set();
   if(q==='sumico'){this.voltas=this.phase2?3:this.hp<this.maxHp*.75?2:1;this.parte('some')}
   if(q==='miragem')this.parte('some');
   if(q==='investida'){this.parte('mira');this.vezes=0;this.comp=ateBorda(this.x,this.y,this.ang,CFG.investida.max)}
   if(q==='chifrada')this.chifreCd=CFG.chifrada.descanso;
   if(NOMES[q])spawnLevelUpNotice(this.x,this.y-190,NOMES[q],0);
  }
  fim(k=1){this.troca('anda');this.golpeTimer=this.golpeCd*(this.phase2?.8:1)*k*rnd(.85,1.15)}
  tontura(ms,aviso){this.troca('tonto');this.tontoAte=ms;if(aviso)spawnLevelUpNotice(this.x,this.y-190,aviso,0)}
  tonto(){if(this.ms>=this.tontoAte)this.fim(.6)}
  /* ── Sumiço: desmancha, corre por baixo da areia e volta com o martelo no alto ── */
  sumico(dt,px,py,dx,dy,d){
   const c=CFG.sumico,m=this.subMs;
   if(this.sub==='some'){if(m>120&&m<c.some)this.poeira(dt,50,4);if(m>=c.some)this.parte('corre');return}
   if(this.sub==='corre'){
    this.olha(dx,dy);this.x+=dx/d*min(d,c.vel*dt);this.y+=dy/d*min(d,c.vel*dt);this.poeira(dt,40,3);
    if(d<40&&m>240||m>c.corre){
     // Surge ao lado do herói, do lado em que houver chão, e o martelo cai onde ele estava.
     let l=dx<0?1:-1;const p=dentro(px,py,10);this.alvo={x:p.x,y:p.y+8};if(A(dentro(p.x+l*c.frente,p.y).x-p.x)<c.frente*.8)l*=-1;
     const o=dentro(p.x+l*c.frente,p.y-14);this.x=o.x;this.y=o.y;this.olha(-l,0);this.parte('marca');som('windup');
    }
    return;
   }
   if(this.sub==='marca'){if(m<c.marca)this.poeira(dt,70,3);if(m>=c.marca){this.parte('preso');pancada(this,this.alvo.x,this.alvo.y,c.raio,c.dano);if(this.voltas===1&&this.phase2)aneis.push({x:this.alvo.x,y:this.alvo.y,ms:0,dono:this,pegos:new Set()})}return}
   if(this.sub==='preso'&&m>=(this.voltas>1?c.entre:c.volta)){if(--this.voltas>0){this.parte('some');this.subMs=c.some*.35}else this.fim()}
  }
  /* ── Investida: raspa o chão, abaixa o chifre e atravessa a arena ── */
  investida(dt,px,py,dx,dy,d){
   const c=CFG.investida,m=this.subMs,arma=this.vezes?c.arma2:c.arma;
   if(this.sub==='mira'){
    if(m<arma*c.trava){this.ang=atan2(dy,dx);this.olha(dx,dy);this.comp=ateBorda(this.x,this.y,this.ang,max(260,min(c.max,d+190)))}
    if(F(m/180)!==F((m-dt*1000)/180))espalha(this.x-cos(this.ang)*30,this.y+CFG.pe-sin(this.ang)*20,5,34);
    if(m>=arma){this.de={x:this.x,y:this.y};this.pegos.clear();this.bate=this.comp<ateBorda(this.x,this.y,this.ang,2000)-4?0:1;this.parte('corre');som('hit');triggerScreenShake(6,220);espalha(this.x,this.y+CFG.pe,20,90)}
    return;
   }
   if(this.sub==='corre'){
    const k=m/1000*c.vel;this.x=this.de.x+cos(this.ang)*min(k,this.comp);this.y=this.de.y+sin(this.ang)*min(k,this.comp);this.anda_+=c.vel*dt;
    if(F(k/46)!==F((k-c.vel*dt)/46))cristas.push({x:this.x-cos(this.ang)*34,y:this.y+CFG.pe-sin(this.ang)*24,ms:0,k:.5});
    for(const p of herois())if(!this.pegos.has(p)&&!p._dashActive&&hypot(p.x-this.x,(p.y-this.y)*1.1)<c.larg+24){
     this.pegos.add(p);fere(this,p,c.dano);som('rupture');triggerScreenShake(9,260);espalha(p.x,p.y,16,80);empurra(p,cos(this.ang),sin(this.ang),c.joga);this.acertou=true;
    }
    if(this.acertou){this.acertou=false;this.parte('ergue');return}
    if(k>=this.comp){
     if(this.bate){triggerScreenShake(15,460);som('rupture');espalha(this.x+cos(this.ang)*46,this.y-20,34,130);return this.tontura(c.tonto,'BATEU DE CARA · BATA NELE!')}
     if(this.phase2&&!this.vezes){this.vezes=1;this.parte('mira');som('windup');return}
     this.parte('freia');
    }
    return;
   }
   if(this.sub==='freia'){const k=u01(m/c.freia),o=dentro(this.x+cos(this.ang)*200*(1-k)*dt,this.y+sin(this.ang)*200*(1-k)*dt);this.x=o.x;this.y=o.y;this.poeira(dt,50,4)}
   if(m>=(this.sub==='ergue'?560:c.freia))this.fim();
  }
  chifrada(dt,px,py,dx,dy){
   const c=CFG.chifrada,m=this.ms;if(m<c.arma*.6){this.ang=atan2(dy,dx);this.olha(dx,dy)}
   if(!this.feito&&m>=c.arma){this.feito=1;som('hit');triggerScreenShake(6,180);espalha(this.x+cos(this.ang)*50,this.y+CFG.pe+sin(this.ang)*34,14,80,AREIA,1.6);for(const p of herois())if(S().noLeque(p,this.x,this.y+6,this.ang,c.meio,0,c.raio)){fere(this,p,c.dano);empurra(p,cos(this.ang),sin(this.ang),c.joga)}}
   if(m>c.arma+c.volta)this.fim(.8);
  }
  /* ── Muralha: a pancada empurra uma parede de areia, ou três com vãos na fúria ── */
  rumos(){const a=this.ang,q=CFG.muralha.abre;return this.phase2?[a-q,a,a+q]:[a]}
  muralha(dt,px,py,dx,dy){
   const c=CFG.muralha,m=this.ms;if(m<c.arma*.6){this.ang=atan2(dy,dx);this.olha(dx,dy)}
   if(!this.feito&&m>=c.arma){
    this.feito=1;this.parte('preso');pancada(this,this.x+cos(this.ang)*c.frente,this.y+sin(this.ang)*c.frente*.55+18,c.raio,c.dano,46);
    const pegos=new Set();for(const a of this.rumos())muros.push({x:this.x,y:this.y+12,a,ms:0,larg:this.phase2?c.larg3:c.larg,dono:this,pegos});
   }
   if(m>c.arma+c.volta)this.fim();
  }
  /* ── Giro: vira um pião de martelo atrás do herói e sai tonto ── */
  giro(dt,px,py,dx,dy,d){
   const c=CFG.giro,m=this.ms-c.arma;if(m<0){this.olha(dx,dy);return}
   if(m<c.dura){
    const v=c.vel*(this.phase2?1.14:1)*(this.slowed?.62:1)*min(1,m/400);this.x+=dx/d*min(d,v*dt);this.y+=dy/d*min(d,v*dt);this.poeira(dt,40,4);if(F(m/300)!==F((m-dt*1000)/300)){som('hit');triggerScreenShake(3,90)}
    for(const p of herois())if(!p._dashActive&&!p.inv&&S().noElipse(p,this.x,this.y+8,c.raio,c.raio*.7)){fere(this,p,c.dano);const a=atan2(p.y-this.y,p.x-this.x);empurra(p,cos(a),sin(a),c.joga)}
    return;
   }
   this.tontura(c.tonto,'FICOU TONTO · BATA NELE!');
  }
  /* ── Arremesso: o martelo vai, para girando e volta por cima de onde o herói está ── */
  arremesso(dt,px,py,dx,dy,d){
   const c=CFG.arremesso,m=this.ms;
   if(m<c.arma*.65){this.ang=atan2(dy,dx);this.olha(dx,dy);this.comp=max(60,ateBorda(this.x,this.y,this.ang,max(c.min,min(c.max,d+70))))}
   if(!this.feito&&m>=c.arma){this.feito=1;som('hit');espalha(this.x,this.y,8,50);martelos.push({x:this.x,y:this.y,de:{x:this.x,y:this.y},ate:{x:this.x+cos(this.ang)*this.comp,y:this.y+sin(this.ang)*this.comp},ms:0,fase:0,dono:this,pegos:new Set()});return}
   if(this.sub==='pega'){if(this.subMs>c.pega)this.fim()}
   else if(this.feito&&(!martelos.some(q=>q.dono===this)||m>c.arma+4200))this.parte('pega');
  }
  pisa(dt,px,py){
   const c=CFG.pisa,m=this.ms;
   if(!this.feito&&m>=c.arma){
    this.feito=1;const x=this.x,y=this.y+CFG.pe;triggerScreenShake(11,320);som('rupture');espalha(x,y,26,110);
    for(const p of herois())if(S().noElipse(p,x,y,c.raio,c.raio*.7)){fere(this,p,c.dano);const a=atan2(p.y-y,p.x-x);empurra(p,cos(a),sin(a),44)}
    const a0=rnd(0,PI*2);for(let i=0;i<c.pocos+(this.phase2?1:0);i++){const a=a0+i*2.1,o=i?dentro(px+cos(a)*c.longe,py+sin(a)*c.longe*.8,50):dentro(px,py+8,50);if(pocos.length<c.max)pocos.push({x:o.x,y:o.y,ms:-i*110,dono:this,tique:0})}
   }
   if(m>c.arma+c.volta)this.fim();
  }
  /* ── Miragem: quatro iguais em volta do herói, só um de verdade ── */
  miragem(dt,px,py){
   const c=CFG.miragem,m=this.subMs;
   if(this.sub==='some'){
    if(m>120)this.poeira(dt,50,4);if(m<c.some)return;
    const postos=typeof H==='number'&&H<600?c.postosBaixa:c.postos,n=postos.length,certo=F(rnd(0,n)),ordem=[...Array(n).keys()].filter(i=>i!==certo);ordem.push(certo);
    for(let i=0;i<n;i++){const [ex,ey]=postos[i],o=dentro(px+ex,py+ey),l=ex>0?-1:1,q={x:o.x,y:o.y,l,bate:c.sobe+c.segura+ordem.indexOf(i)*c.entre,ms:0,dono:this};q.ax=q.x+l*c.frente;q.ay=q.y+22;
     if(i===certo){this.x=q.x;this.y=q.y;this.olha(l,0);this.golpe=q}else copias.push(q)}
    this.parte('sobe');som('windup');return;
   }
   const q=this.golpe;if(this.sub==='sobe'&&m>=q.bate){this.parte('preso');pancada(this,q.ax,q.ay,c.raio+8,c.danoReal,54)}
   if(this.sub==='preso'&&this.subMs>c.preso)this.fim();
  }
  urro(){
   const c=CFG.urro,m=this.ms;vento=max(vento,.01);
   if(!this.feito&&m>=c.solta){this.feito=1;som('rupture');triggerScreenShake(13,700);espalha(this.x,this.y,46,170,AREIA,1.3);for(const p of herois()){const a=atan2(p.y-this.y,p.x-this.x);if(hypot(p.x-this.x,p.y-this.y)<c.raio)empurra(p,cos(a),sin(a),c.empurra)}for(let i=0;i<12;i++){const a=i/12*PI*2;cristas.push({x:this.x+cos(a)*96,y:this.y+CFG.pe+sin(a)*66,ms:-i%3*50,k:.8})}}
   if(m>c.solta+c.volta){this.vez=0;this.fim(.5)}
  }
  takeDmg(a){
   if(this.embaixo||this.est==='urro'){if(!(this._avisou>performance.now())){this._avisou=performance.now()+260;espalha(this.x,this.y+10,5,40)}return 0}
   if(typeof BossModifierSystem!=='undefined')a=BossModifierSystem.levouDano(this,a);
   if(this.aberto)a*=1.25;
   this.hp-=a;this.flashTimer=110;spawnParts(this.x,this.y-20,'#f3d068',4,38);
   if(a>this.maxHp*.02&&this.dorCd<=0){this.dorCd=1400;this.dor=200;espalha(this.x,this.y-30,6,44)}
   if(this.hp<=0&&typeof BossModifierSystem!=='undefined')BossModifierSystem.pagarBonus(this.xpVal,this.x,this.y);
   return a;
  }
  _dropLoot(){
   for(const l of [muros,martelos,pocos,copias,aneis])l.length=0;adeus={x:this.x,y:this.y+CFG.pe,ms:0,...this.lado_()};
   espalha(this.x,this.y,40,120);g.MXKraken?.espolio(this,'dune_breaker','Quebra-Dunas','#f3d068',10);
  }
  /* ── Desenho ── */
  lado_(){const l=this.dir==='left'||this.dir==='right';return {dir:l?'side':this.dir==='up'?'north':'south',vira:l&&this.facing>0}}
  pose(){
   const m=this.ms,s=this.subMs,t=this.t;if(this.frozen)return ['idle',0];
   switch(this.est){
    case 'chega':return ['idle',t/150];
    case 'sumico':{const c=CFG.sumico,a=c.marca-c.sobe;
     if(this.sub==='some')return ['some',quadroEm(s,[[0,0],[c.some,9.9]])];
     if(this.sub==='marca')return s<a?null:s<c.marca-c.bate?['surge',quadroEm(s,[[a,0],[c.marca-c.bate,8.9]])]:['martelo',quadroEm(s,[[c.marca-c.bate,6],[c.marca,8.4]])];
     if(this.sub==='preso')return ['martelo',quadroEm(s,this.voltas>1?[[0,8.5],[c.entre,11.5]]:[[0,8.5],[440,11.9],[c.volta,13.9]])];
     return null}
    case 'miragem':{const c=CFG.miragem;if(this.sub==='some')return ['some',quadroEm(s,[[0,0],[c.some,9.9]])];
     if(this.sub==='sobe')return poseCopia(s,this.golpe.bate);
     return ['martelo',quadroEm(s,[[0,8.5],[c.preso*.7,11.9],[c.preso,13.9]])]}
    case 'investida':{if(this.sub==='mira')return ['mira',s<260&&!this.vezes?s/130:2+F(s/85)%6];if(this.sub==='corre')return ['corre',this.anda_/34];if(this.sub==='ergue')return ['chifra',quadroEm(s,[[0,.5],[90,2],[330,4.5],[560,7.9]])];return ['chifra',s<220?0:quadroEm(s,[[220,5.5],[CFG.investida.freia,7.9]])]}
    case 'chifrada':{const a=CFG.chifrada.arma;return m<a-70?['mira',quadroEm(m,[[0,0],[a*.5,2],[a-70,4.9]])]:['chifra',quadroEm(m,[[a-70,0],[a,2],[a+260,5],[a+CFG.chifrada.volta,7.9]])]}
    case 'muralha':{const c=CFG.muralha,a=c.arma;return ['martelo',quadroEm(m,[[0,0],[a*.4,3],[a*.7,5],[a-90,6.9],[a,8.4],[a+430,11.9],[a+c.volta,13.9]])]}
    case 'giro':{const c=CFG.giro;return m<c.arma?['gira',quadroEm(m,[[0,0],[c.arma,2.9]])]:['gira',3+F(t/80)%2]}
    case 'arremesso':{const c=CFG.arremesso;if(this.sub==='pega')return ['pega',quadroEm(s,[[0,0],[c.pega,3.9]])];return m<c.arma+420?['joga',quadroEm(m,[[0,0],[c.arma*.55,3.4],[c.arma-60,5],[c.arma,6],[c.arma+420,11.9]])]:['espera',t/140]}
    case 'pisa':{const a=CFG.pisa.arma;return ['pisa',quadroEm(m,[[0,0],[a*.6,3.4],[a-70,4.9],[a,5.6],[a+220,7.4],[a+CFG.pisa.volta,9.9]])]}
    case 'urro':{const c=CFG.urro,f=c.solta+c.volta;return ['urro',m>c.solta-60&&m<f-160?4+F(m/70)%4:quadroEm(m,[[0,0],[c.solta-60,3.9],[f-160,8],[f,9.9]])]}
    case 'tonto':return ['tonto',t/130];
   }
   return this.parado?['idle',t/140]:['walk',this.anda_/11];
  }
  pinta(c){
   if(!this._pose)return;const [e,i]=this._pose;let {dir,vira}=this.lado_(),dx=0;
   if(this.est==='giro'&&this.ms>=CFG.giro.arma){const q=F((this.ms-CFG.giro.arma)/68)%4;dir=q===0?'south':q===2?'north':'side';vira=q===1}
   if(this.dor>0)dx=sin(this.dor*.12)*4;if(this.est==='investida'&&this.sub==='mira'&&this.subMs>300)dx=sin(this.ms*.11)*1.6;
   return quadro(c,e,i,dir,vira,this.x+dx,this.y+CFG.pe);
  }
  olhosAgora(){
   if(!this._pose||this.est==='giro')return [];const [e,i]=this._pose,{dir,vira}=this.lado_(),n=D()?.total[e]||1,l=D()?.olhos[dir]?.[e]?.[F(i)%n],r=[];
   if(l)for(let k=0;k<l.length;k+=2)r.push([R(this.x/2)*2+(vira?-1:1)*l[k]*2,R((this.y+CFG.pe)/2)*2+l[k+1]*2]);return r;
  }
  draw(t){
   const c=ctx;this._pose=this.pose();
   if(this._pose){
    const f=q=>this.pinta(q);if(g.MXBodyFx&&!this.embaixo)g.MXBodyFx.paint(this,c,t,f,{lado:212,cima:290,baixo:104,pe:CFG.pe});else f(c);
    // Olhos acesos: é por eles que se descobre o verdadeiro no meio da miragem.
    if(this.phase2)for(const [x,y] of this.olhosAgora()){box(c,x-2,y,6,2,'#7ff0dc');box(c,x,y,2,2,'#ffffff');if(this.est==='miragem'){c.globalAlpha=.6+.4*sin(t*.02);box(c,x-12,y,26,2,'#7ff0dc');box(c,x,y-10,2,22,'#7ff0dc');box(c,x-4,y-2,10,6,'#e2fff4');c.globalAlpha=1}}
   }else if(this.sub==='corre'){const v=this.facing>0;c.save();if(v){c.translate(R(this.x)*2,0);c.scale(-1,1)}peca(c,3,t/80,this.x,this.y+CFG.pe,2,42);c.restore()}
   if(this.est==='tonto')for(let i=0;i<5;i++){const a=t*.005+i*PI*.4;g.MXPixelFx?.star(c,this.x+(this.lado_().dir==='side'?this.facing*54:0)+cos(a)*36,this.y-140+sin(a)*10,9,.3,'#ffe27a','#fffbe0')}
   const alto=this.embaixo?76:this.dir==='up'?226:188;this.topo=mist(this.topo??188,alto,.1);const y=this.y-this.topo;
   drawHPBar(this.x,y,this.hp/this.maxHp,100);if(typeof BossHUD!=='undefined')BossHUD.ancorar(this,this.x,y-8);
   if(typeof bossHudCobrindo==='undefined'||!bossHudCobrindo){c.save();c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#ffe59a';c.fillText('QUEBRA-DUNAS',this.x,y-10);c.restore()}
  }
 }
 /* Surge da areia, segura o martelo no alto e desce na hora marcada. */
 function poseCopia(m,bate){const c=CFG.miragem;return m<c.sobe?['surge',quadroEm(m,[[0,0],[c.sobe,9.4]])]:m<bate-120?['surge',9]:['martelo',quadroEm(m,[[bate-120,6],[bate,8.4],[bate+320,11]])]}

 const tira=(l,f)=>{for(let i=l.length-1;i>=0;i--)if(f(l[i]))l.splice(i,1)};
 /* Onde o martelo solto está: ida reta, giro parado e volta em curva. */
 function lugar(q){
  const c=CFG.arremesso,m=q.ms;if(q.fase===0){const k=u01(m/c.vai),e=1-(1-k)**2;return {x:mist(q.de.x,q.ate.x,e),y:mist(q.de.y,q.ate.y,e)}}
  if(q.fase===1)return q.ate;const k=u01(m/c.volta);return curva(q,k*k*.4+k*.6);
 }
 function curva(q,k){const a=q.ate,b=q.meio,d=q.dono,u=1-k;return {x:u*u*a.x+2*u*k*b.x+k*k*d.x,y:u*u*a.y+2*u*k*b.y+k*k*d.y}}
 function tick(dt){
  const ms=dt*1000;for(const l of [cristas,muros,martelos,pocos,copias,aneis,marcas,graos])for(const q of l)q.ms+=ms;
  const b=limites(),vivo=chefeVivo();vento=vivo?.phase2?min(1,vento+dt*.8):max(0,vento-dt*.7);
  tira(cristas,q=>q.ms>620);
  for(const q of muros){
   const c=CFG.muralha,r=c.frente+q.ms/1000*c.vel,x=q.x+cos(q.a)*r,y=q.y+sin(q.a)*r;if(r>c.longe||x<b.l-40||x>b.r+40||y<b.t-40||y>b.b+40){q.fim=true;continue}
   if(F(q.ms/90)!==F((q.ms-ms)/90)){const o=rnd(-q.larg,q.larg);espalha(x-sin(q.a)*o,y+cos(q.a)*o,3,26)}
   for(const p of herois()){const dx=p.x-q.x,dy=p.y-q.y,d=dx*cos(q.a)+dy*sin(q.a),o=A(dy*cos(q.a)-dx*sin(q.a));if(!q.pegos.has(p)&&!p._dashActive&&A(d-r)<16+(p.radius||16)*.4&&o<q.larg+(p.radius||16)*.4){q.pegos.add(p);fere(q.dono,p,c.danoOnda);empurra(p,cos(q.a),sin(q.a),46);p.slowed=true;p.slowTimer=max(p.slowTimer||0,900)}}
  }
  tira(muros,q=>q.fim);
  for(const q of martelos){
   const c=CFG.arremesso;if(!q.dono||q.dono.dead){q.fim=true;continue}
   if(q.fase===0&&q.ms>=c.vai){q.fase=1;q.ms=0;q.pegos.clear();triggerScreenShake(5,180);som('hit');espalha(q.ate.x,q.ate.y+10,12,70);
    // A volta passa por cima de onde o herói está agora, sem curva exagerada.
    const h=herois().sort((m,n)=>hypot(m.x-q.ate.x,m.y-q.ate.y)-hypot(n.x-q.ate.x,n.y-q.ate.y))[0]||q.dono,mx=(q.ate.x+q.dono.x)/2,my=(q.ate.y+q.dono.y)/2,dx=(h.x-mx)*2,dy=(h.y-my)*2,n=hypot(dx,dy)||1,k=min(230,n)/n;q.meio={x:mx+dx*k,y:my+dy*k}}
   else if(q.fase===1&&q.ms>=c.para){q.fase=2;q.ms=0;q.pegos.clear();som('hit')}
   else if(q.fase===2&&q.ms>=c.volta)q.fim=true;
   Object.assign(q,lugar(q));if(q.fase!==1&&F(q.ms/50)!==F((q.ms-ms)/50))espalha(q.x,q.y+10,2,20);
   for(const p of herois())if(!q.pegos.has(p)&&!p._dashActive&&hypot(p.x-q.x,(p.y-q.y)*1.15)<c.larg+(p.radius||16)*.6){q.pegos.add(p);fere(q.dono,p,c.dano);const a=atan2(p.y-q.y,p.x-q.x);empurra(p,cos(a),sin(a),40);espalha(p.x,p.y,8,50)}
  }
  tira(martelos,q=>q.fim);
  for(const q of pocos){
   const c=CFG.poco;if(q.ms<c.abre||q.ms>c.abre+c.dura)continue;q.tique-=ms;let mordeu=false;
   for(const p of herois())if(!p._dashActive&&hypot((p.x-q.x)/c.rx,(p.y+8-q.y)/c.ry)<.94){
    const a=atan2(q.y-8-p.y,q.x-p.x),d=hypot(q.x-p.x,q.y-8-p.y);p.slowed=true;p.slowTimer=max(p.slowTimer||0,160);empurra(p,cos(a),sin(a),min(d,c.puxa*dt));if(q.tique<=0){fere(q.dono,p,c.dano,true);mordeu=true}
   }
   if(mordeu)q.tique=c.cada;
  }
  tira(pocos,q=>q.ms>CFG.poco.abre+CFG.poco.dura+420);
  for(const q of copias){
   const c=CFG.miragem;if(!q.bateu&&q.ms>=q.bate){q.bateu=true;triggerScreenShake(6,180);som('hit');espalha(q.ax,q.ay,18,90);marcas.push({x:q.ax,y:q.ay,ms:600,s:F(q.x)});for(const p of herois())if(S().noElipse(p,q.ax,q.ay,c.raio,c.raio*.72)){fere(q.dono,p,c.dano);empurra(p,q.l,0,30)}}
  }
  tira(copias,q=>q.ms>q.bate+760||!q.dono||q.dono.dead);
  for(const o of aneis){const c=CFG.sumico,r=60+o.ms*.001*c.velAnel;for(const p of herois())if(!o.pegos.has(p)&&!p._dashActive&&S().noAnel(p,o.x,o.y,r,13)){o.pegos.add(p);fere(o.dono,p,c.danoAnel);const a=atan2(p.y-o.y,p.x-o.x);empurra(p,cos(a),sin(a),30)}}
  tira(aneis,o=>60+o.ms*.001*CFG.sumico.velAnel>CFG.sumico.anel);
  tira(marcas,q=>q.ms>2200);tira(graos,q=>q.ms>q.dur);if(graos.length>300)graos.splice(0,graos.length-300);
  if(adeus){adeus.ms+=ms;if(!adeus.caiu&&adeus.ms>700){adeus.caiu=true;triggerScreenShake(9,320);som('hit');espalha(adeus.x,adeus.y,26,90)}if(adeus.ms>1000&&F(adeus.ms/70)!==F((adeus.ms-ms)/70))espalha(adeus.x+rnd(-54,54),adeus.y-rnd(0,30),4,38,AREIA,1.4);if(adeus.ms>3600)adeus=null}
 }
 const chefeVivo=()=>typeof bossMajor!=='undefined'&&bossMajor?.type==='boss_dune_breaker'&&!bossMajor.dead?bossMajor:null;
 /* Quadro da crista conforme o tempo: sobe, fica e desaba. */
 const subida=(m,dur)=>m<120?F(m/40):m<dur-150?3+F(m/90)%4:min(9,7+F((m-dur+150)/50));
 function under(c,t){
  const K=S(),b=chefeVivo();if(!K)return;
  for(const q of marcas){ // rachaduras tortas saindo do ponto da pancada
   c.globalAlpha=.75*min(1,(2200-q.ms)/700);
   for(let n=0;n<8;n++){let a=n/8*PI*2+(q.s%7)*.1,x=q.x,y=q.y;for(let i=0;i<8;i++){a+=sin(n*7.3+i*2.9+q.s)*.42;x+=cos(a)*8;y+=sin(a)*5.6;box(c,x-3,y-1,9-i,4,'#4a2a0e');box(c,x-3,y+3,8-i,2,'#f3d068')}}
   c.globalAlpha=1;
  }
  for(const q of pocos)if(q.ms>0){const c2=CFG.poco,f=q.ms-c2.abre-c2.dura,k=q.ms<c2.abre?q.ms/c2.abre:f>0?1-u01(f/420):1;if(q.ms<c2.abre)K.elipse(c,q.x,q.y,c2.rx,c2.ry,k);c.globalAlpha=min(1,k*1.4)*.94;peca(c,2,t/110,q.x,q.y,1.5*(.35+.65*k));c.globalAlpha=1}
  for(const q of martelos){const a=CFG.arremesso;sombra(c,q.x,q.y+22,20,7,.3);if(q.fase===1){const k=q.ms/a.para;c.globalAlpha=.5+.5*k;for(let i=1;i<30;i++){const p=curva(q,i/30);box(c,p.x-4,p.y+8,8,4,k>.6&&F(t/70)%2?'#fff0c8':'#ff6f58')}c.globalAlpha=1}}
  for(const q of copias)if(!q.bateu){const n=CFG.miragem;K.elipse(c,q.ax,q.ay,n.raio,n.raio*.72,u01(q.ms/q.bate))}
  if(adeus)sombra(c,adeus.x,adeus.y+8,60,14,.3*u01((3600-adeus.ms)/900));
  if(!b)return;const m=b.ms,s=b.subMs,y=b.y+CFG.pe;
  if(!b.embaixo)sombra(c,b.x,y+4,50,15,.36);
  switch(b.est){
   case 'sumico':{const q=CFG.sumico;if(b.sub==='marca')K.elipse(c,b.alvo.x,b.alvo.y,q.raio,q.raio*.72,s/q.marca);break}
   case 'miragem':{const q=CFG.miragem;if(b.sub==='sobe')K.elipse(c,b.golpe.ax,b.golpe.ay,q.raio+8,(q.raio+8)*.72,u01(s/b.golpe.bate));break}
   case 'investida':{const q=CFG.investida,a=b.vezes?q.arma2:q.arma;if(b.sub==='mira')K.faixa(c,b.x,b.y+12,b.ang,b.comp+30,q.larg,s/a);else if(b.sub==='corre')K.faixa(c,b.de.x,b.de.y+12,b.ang,b.comp+30,q.larg,1);break}
   case 'chifrada':{const q=CFG.chifrada;if(m<q.arma)K.leque(c,b.x,b.y+6,b.ang,q.meio,24,q.raio,m/q.arma);break}
   case 'muralha':{const q=CFG.muralha;if(m<q.arma){K.elipse(c,b.x+cos(b.ang)*q.frente,b.y+sin(b.ang)*q.frente*.55+18,q.raio,q.raio*.72,m/q.arma);for(const a of b.rumos())K.faixa(c,b.x+cos(a)*q.frente,b.y+12+sin(a)*q.frente,a,q.longe-q.frente,b.phase2?q.larg3:q.larg,m/q.arma)}break}
   case 'giro':{const q=CFG.giro;if(m<q.arma)K.elipse(c,b.x,b.y+8,q.raio,q.raio*.7,m/q.arma);else rasto(c,b,m-q.arma,0);break}
   case 'arremesso':{const q=CFG.arremesso;if(!b.feito)K.faixa(c,b.x,b.y+12,b.ang,b.comp||q.min,q.larg-4,m/q.arma);break}
   case 'pisa':{const q=CFG.pisa;if(m<q.arma)K.elipse(c,b.x,y,q.raio,q.raio*.7,m/q.arma);break}
   case 'urro':{const q=CFG.urro;if(m<q.solta)K.elipse(c,b.x,y,q.raio*.7,q.raio*.5,m/q.solta);break}
  }
 }
 /* Areia arrastada atrás da cabeça do martelo no giro: metade de trás por baixo, a da frente por cima. */
 function rasto(c,b,m,frente){
  const a0=PI/2-m/68*PI/2,q=CFG.giro;
  for(let i=1;i<46;i++){const a=a0+i*.07,n=sin(a);if((n>0?1:0)!==frente)continue;const k=1-i/46;c.globalAlpha=.25+.7*k;for(let j=0;j<3;j++){const r=q.raio+2-j*13-(i*5%7);box(c,b.x+cos(a)*r-5,b.y-76+n*r*.4+j*6,R(4+7*k),j===1?4:2,AREIA[[3,1,0][j]])}}
  c.globalAlpha=1;
 }
 function ents(c,t){
  const l=[];
  for(const q of cristas)if(q.ms>=0)l.push({y:q.y,fn(){peca(c,0,subida(q.ms,620),q.x,q.y+4,1.5*q.k,50)}});
  for(const q of muros){const m=CFG.muralha,r=m.frente+q.ms/1000*m.vel,n=R(q.larg/(17+15*A(cos(q.a)))),x=q.x+cos(q.a)*r,y=q.y+sin(q.a)*r,f=u01((m.longe-r)/70),k=min(1,q.ms/160)*(.35+.65*f);for(let i=-n;i<=n;i++){const z=((i*7+q.larg)%5+5)%5,g=sin(q.ms*.012+i*1.9)*4-z*4+6,o=i/n*(q.larg-14),X=x-sin(q.a)*o+cos(q.a)*g,Y=y+cos(q.a)*o+sin(q.a)*g;l.push({y:Y,fn(){peca(c,0,f<.9?7+F((.9-f)*3):3+F(q.ms/70+i*3+30)%4,X,Y+8,(1+.13*z)*k,50)}})}}
  for(const o of aneis){const r=60+o.ms*.001*CFG.sumico.velAnel,n=R(r*.13)+8,k=u01((CFG.sumico.anel-r)/70);for(let i=0;i<n;i++){const a=i/n*PI*2,X=o.x+cos(a)*r,Y=o.y+sin(a)*r*.72;l.push({y:Y,fn(){peca(c,0,3+F(o.ms/70+i*3)%4,X,Y+4,.4+.6*k,50)}})}}
  for(const q of martelos)l.push({y:q.y+16,fn(){peca(c,1,t/52,q.x,q.y-6,2)}});
  for(const q of copias)l.push({y:q.y,fn(){const f=q.ms-q.bate-320,[e,i]=f>0?['some',3+f/70]:poseCopia(q.ms,q.bate);const n=min(e==='some'?9:13,i),X=q.x+(f>0?0:sin(t*.006+q.y)*1.5);quadro(c,e,n,'side',q.l>0,X,q.y+CFG.pe,{alfa:f>240?1-u01((f-240)/200):.94});
   // Olhos vazios: a cópia não tem ninguém dentro.
   const o=f>0?null:D()?.olhos.side?.[e]?.[F(n)];if(o)box(c,R(X/2)*2+(q.l>0?-1:1)*o[0]*2-4,R((q.y+CFG.pe)/2)*2+o[1]*2-2,10,6,'#43260e');
   if(f<=0&&q.ms>CFG.miragem.sobe)for(let j=0;j<5;j++){const k=(t*.0011+j*.21+q.x)%1;box(c,q.x-44+j*22,q.y-96+k*108,2,4+j%3*2,AREIA[j%3])}}}); // a cópia escorre areia
  if(adeus)l.push({y:adeus.y-CFG.pe,fn(){const o=adeus,m=o.ms;quadro(c,'morte',min(13,m/125),o.dir,o.vira,o.x+(m<260?sin(m*.12)*4:0),o.y,{alfa:1-u01((m-2700)/800)})}});
  return l;
 }
 function over(c,t){
  const b=chefeVivo();if(b?.est==='giro'&&b.ms>CFG.giro.arma)rasto(c,b,b.ms-CFG.giro.arma,1);
  for(const q of graos)if(q.ms>0){const k=q.ms/q.dur,s=max(2,R(q.s*(1-k*.5)/2)*2);box(c,q.x+q.dx*k-s/2,q.y+q.dy*k-sin(k*PI)*q.h-s/2,s,s,q.c)}
  if(vento>.02&&player&&g.MXWorld?.cfg?.particles!==false)rajadas(c,t);
 }
 /* Vento de areia da segunda metade da luta: rajadas curvas que cruzam a tela em volta do herói. */
 function rajadas(c,t){
  const n=g.MXWorld?.cfg?.motion?10:30;
  for(let i=0;i<n;i++){
   const v=.3+(i%6)*.07,X=player.x-700+((i*211+t*v)%1400),Y=player.y-400+(i*137)%800,q=9+i%5*2;
   for(let j=0;j<q;j++){const k=sin((j+.5)/q*PI);c.globalAlpha=.62*vento*k;box(c,X+j*9,Y+R(sin(j*.32+i+t*.0016)*7/2)*2,10,k>.6&&i%3===0?4:2,i%3?'#ffe9a8':'#f3d068')}
  }
  c.globalAlpha=1;
 }
 function reset(){for(const l of [cristas,muros,martelos,pocos,copias,aneis,marcas,graos])l.length=0;adeus=null;vento=0}
 /* Menus e conversa de entrada. `chega` (0 a 1) faz ele se erguer da areia; `golpe` desce o martelo. */
 function retrato(c,x,y,t,{golpe=0,chega=1}={}){
  if(!img('corpo')||!D())return false;
  if(chega<1)return quadro(c,'surge',chega*9.9,'side',false,x,y);
  return quadro(c,golpe>0?'martelo':'idle',golpe>0?mist(0,13.9,golpe):t*6,'side',false,x,y);
 }
 g.BossDuneBreaker=BossDuneBreaker;
 g.MXRino={CFG,tick,under,ents,over,reset,retrato,quadro,cristas,muros,martelos,pocos,copias,aneis,marcas};
})(globalThis);
