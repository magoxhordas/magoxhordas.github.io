/* Verme Devorador, chefe da onda 20. Um verme gigante que nada pela areia: o pescoço fica
   de fora, o resto do corpo aparece em corcovas atrás dele. Todo golpe avisa no chão antes.
   O desenho das peças é de sandworm-sprites.js; aqui ficam a luta e a pose de cada momento. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,exp,PI}=Math;
 const u01=k=>max(0,min(1,k)),suave=k=>k*k*(3-2*k),mist=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a);
 const volta=a=>{while(a>PI)a-=PI*2;while(a<-PI)a+=PI*2;return a};
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const CFG=Object.freeze({
  // Anel a cada 18 unidades; o corpo que vem atrás tem 330 de comprimento.
  corpo:{passo:18,compr:330,onda:.045},
  bote:{arma:920,trava:400,bate:150,preso:1050,volta:460,compr:215,larg:34,dano:.62,anel:180,velAnel:330,danoAnel:.3},
  bile:{arma:820,volta:520,voo:860,raio:40,dano:.34,poca:4400,danoPoca:.012},
  cauda:{aviso:760,cada:430,raio:44,dano:.42,fora:760},
  funil:{abre:950,puxa:3300,fecha:420,raio:215,forca:52,boca:50,mastiga:560,dano:.3},
  salto:{aviso:820,arco:640,alto:158,raioSai:48,raioCai:64,dano:.5,dist:285,entre:140},
  abraco:{aviso:700,fecha:2700,de:186,ate:98,vao:.52,gira:.95,dano:.14,cada:520,bote:560,raio:84,danoBote:.65},
  desce:600,sobe:620,urro:860,alto:116,
 });
 const NOMES={bote:'BOTE!',bile:'BILE ÁCIDA!',cauda:'CUIDADO COM A CAUDA!',funil:'REDEMOINHO DE AREIA!',salto:'MERGULHO TRIPLO!',abraco:'ELE ESTÁ TE CERCANDO!'};
 const globos=[],pocas=[],jorros=[],covas=[],ondas=[],rabos=[],graos=[];let adeus=null;
 const SW=()=>g.SandwormSprites;
 const mundo=()=>({w:g.MXWorld?.w||W,h:g.MXWorld?.h||H});
 const herois=()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
 const som=n=>g.Audio?.reforged?.(n,'boss_sandworm');
 const AREIA=['#8a5a2b','#c48f4a','#ecc27a','#4a2712'];
 const espirra=(x,y,n,forca,cores=AREIA)=>{for(let i=0;i<n;i++)graos.push({x,y,dx:rnd(-1,1)*forca,dy:rnd(-.5,.6)*forca,ms:-rnd(0,60),dur:rnd(300,620),s:2+2*F(rnd(0,3)),h:rnd(.4,1.1)*forca,c:cores[i%cores.length]})};
 const jorra=(x,y,esc=1)=>{jorros.push({x,y,ms:0,esc});espirra(x,y,R(16*esc),84*esc)};
 const abre=(x,y,dur=1500)=>covas.push({x,y,ms:0,dur});
 const empurra=(p,x,y,n)=>{p.x+=x*n;p.y+=y*n;if(typeof clampCampaignEntity==='function')clampCampaignEntity(p,p.radius)};
 const S=()=>g.MXSinais;
 /* ── Quem está no caminho ──
    O verme não escolhe lado: além dos heróis, pega a horda e os servos do
    Necromante. Todo mundo sai voando num arco curto em vez de pular de lugar. */
 const servos=()=>{const l=[];for(const s of g.NecromancerSystem?.states?.values?.()||[])for(const q of s.summons)if(!q.dead&&q.hp>0)l.push(q);return l};
 const horda=()=>(typeof enemies==='undefined'?[]:enemies).filter(e=>e&&!e.dead&&!(e._emergeUntil>(g.MXWorld?.elapsed||0))&&!(e.isSpecter&&e.phased));
 const empurroes=[];
 function lanca(p,dx,dy,ms=300,areia=true){
  const k=herois().includes(p)&&typeof getCampaignShopKnockbackMultiplier==='function'?getCampaignShopKnockbackMultiplier(p):1,i=empurroes.findIndex(q=>q.p===p);
  if(i>=0)empurroes.splice(i,1);empurroes.push({p,dx:dx*k,dy:dy*k,ms:0,dur:ms,areia});
 }
 const foraDe=(p,x,y,n)=>{const a=atan2(p.y-y,p.x-x);lanca(p,cos(a)*n,sin(a)*n)};
 function fereHorda(e,dano,ang=0){
  e._lastDamageOwner=null;e._lastDamageSource='direct';e._lastHitCrit=false;e._runStatsAttackEventId=null;
  g.MXBodyFx?.golpe(e,{forca:3,el:'physical',ang});return e.takeDmg(dano);
 }
 /* Golpe do chefe em quem não é herói. `pegos` garante um acerto por golpe. */
 function atropela(b,teste,dano,joga,pegos=new Set()){
  for(const e of horda())if(!pegos.has(e)&&teste(e)){pegos.add(e);joga(e);fereHorda(e,min(e.maxHp*.6,b.damage*dano*1.6),atan2(e.y-b.y,e.x-b.x))}
  for(const s of servos())if(!pegos.has(s)&&teste(s)){pegos.add(s);joga(s);g.NecromancerSystem.hurtSummon(s,min(s.maxHp*.6,b.damage*dano),atan2(s.y-b.y,s.x-b.x))}
 }
 /* Tela baixa (celular deitado): o pescoço encolhe para a cabeça não sumir atrás da barra do chefe. */
 const porte=()=>max(.64,min(1,(typeof H==='number'?H:900)/740));

 class BossSandworm {
  constructor(wave){
   const w=globalThis.MXWorld;this.x=(w?.w||W)/2;this.y=(w?.h||H)/2;this.wave=wave;
   this.hp=this.maxHp=2200+wave*205;this.speed=30+wave;this.damage=42+wave*4;
   this.radius=44;this.xpVal=160+wave*25;this.dead=false;this.type='boss_sandworm';this.flashTimer=0;
   this.scale=1.75;this.phase=Math.random()*6;this.facing=1;this.facingY=1;this.dir='down';
   this.diveCd=10000;this.diveTimer=5200;   // mergulho triplo
   this.est='nasce';this.ms=0;this.t=0;this.golpeCd=1500;this.golpeTimer=900;this.vez=0;this.phase2=false;
   this.ang=Math.PI/2;this.acertou=false;this.dorso=0;this.dor=0;this.dorCd=0;
   this.cab={x:0,y:14,z:-60,ab:0,dx:0,dy:.4,dz:1,vx:0,vy:0,vz:0};
   this.trilha=Array.from({length:60},(_,i)=>({x:this.x-i*6,y:this.y-i*2}));
  }
  troca(e){this.est=e;this.ms=0;this.acertou=false}
  /* Todo debaixo da areia: nada acerta nele. */
  get embaixo(){return this.est==='fundo'||this.est==='nasce'&&this.ms<900||this.est==='salto'&&this.k===undefined||this.est==='abraco'&&this.ms<CFG.abraco.aviso}
  get diveState(){return ['nasce','desce','fundo','funil','salto','abraco'].includes(this.est)?'diving':'ground'}
  /* Sem um corpo parado no lugar, ele não empurra quem passa. */
  get semCorpo(){return this.diveState==='diving'||this.est==='sobe'&&this.ms<340}   // ao sair da areia, primeiro o arremesso, depois o corpo
  /* Cabeça enterrada ou boca de fora no funil: a hora de bater. */
  get aberto(){const c=CFG.bote;return this.est==='tonto'||this.est==='bote'&&this.ms>c.arma+c.bate&&this.ms<c.arma+c.bate+c.preso}
  dentro(x,y,m=20){const b=g.MXWorld?.bounds||{l:40,r:mundo().w-40,t:200,b:mundo().h-40};return {x:max(b.l+m,min(b.r-m,x)),y:max(b.t+m*.8,min(b.b-m*.8,y))}}
  update(dt,px,py){
   if(this.hp<=0){pagarAmeacaDoChefe(this);this.dead=true;this._dropLoot();return}
   if(this.diveState==='ground'&&g.MXKraken.efeitos(this,dt))return;
   if(this.diveState==='diving'){this.frozen=false;this.flashTimer=max(0,this.flashTimer-dt*1000)}
   const ms=dt*1000,dx=px-this.x,dy=py-this.y,d=hypot(dx,dy)||1;
   this.t+=ms;this.ms+=ms;this.golpeTimer-=ms*(this.slowed?.6:1);if(this.diveState==='ground')this.diveTimer-=ms;this.dor=max(0,this.dor-ms);this.dorCd=max(0,this.dorCd-ms);
   if(!this.phase2&&this.hp<this.maxHp*.5&&this.est==='anda'){
    this.phase2=true;this._furia=true;this.speed*=1.2;this.golpeCd=1050;this.troca('urra');this.depois='abraco';
    spawnLevelUpNotice(this.x,this.y-170,'O DEVORADOR ESTÁ FAMINTO',0);triggerScreenShake(10,700);som('rupture');
   }
   this[this.est]?.(dt,px,py,dx,dy,d);
   if(!this.dead){this.arrasta(dt);this.move(dt)}
  }
  olha(dx,dy){this.ang=atan2(dy,dx);this.facing=dx<0?-1:1;this.facingY=dy<0?-1:1;this.dir=A(dx)>A(dy)*.85?(dx<0?'left':'right'):dy<0?'up':'down'}
  /* O corpo passa por onde a cabeça passou. */
  arrasta(dt){
   const l=this.trilha,p=l[0];if(hypot(this.x-p.x,this.y-p.y)>90){l.forEach((q,i)=>{q.x=this.x-cos(this.ang)*i*6;q.y=this.y-sin(this.ang)*i*6});return}
   if(hypot(this.x-p.x,this.y-p.y)>=6){l.unshift({x:this.x,y:this.y});l.pop()}
   const quer=this.diveState==='ground'?1:0;this.dorso+=(quer-this.dorso)*(1-exp(-3.4*dt));
  }
  /* Pose que cada estado pede para a cabeça, em relação à base do pescoço. */
  pose(){
   const m=this.ms,t=this.t*.001,ca=cos(this.ang),sa=sin(this.ang),P=(f,z,ab,df,dz,forca=90)=>({x:ca*f,y:sa*f*.9,z,ab,dx:ca*df,dy:sa*df,dz,forca});
   const solta=()=>{const q=P(30+6*sin(t*1.5),CFG.alto+7*sin(t*2.1),this.t%2600<340?.45:0,1,-.34,46);q.x+=-sa*9*sin(t*1.15);q.y+=ca*9*sin(t*1.15);if(sa>-.5)q.dy+=.34;return q};
   switch(this.est){
    case 'bote':{const c=CFG.bote,L=min(c.compr-30,this.compr);
     if(m<c.arma){const k=suave(u01(m/(c.arma*.6)));return {...P(mist(24,-42,k),mist(CFG.alto,150,k)+(m>c.arma-160?8:0),mist(0,1,k),mist(1,.75,k),mist(-.3,.55,k),70)}}
     if(m<c.arma+c.bate)return P(L,26,1,1,-.75,620);
     if(m<c.arma+c.bate+c.preso){const s=sin(m*.03)*u01((m-c.arma-c.bate-260)/300)*5;const q=P(L+4,13,.45,.8,-1,260);q.x-=sa*s;q.y+=ca*s;return q}
     return solta();}
    case 'bile':{const c=CFG.bile;if(m<c.arma){const k=suave(u01(m/(c.arma*.7)));return P(mist(26,-26,k),mist(CFG.alto,138,k)+sin(m*.05)*3*k,mist(0,.45,k),.8,mist(-.3,.5,k),70)}if(m<c.arma+300)return P(66,118,1.3,1,-.1,420);return solta()}
    case 'cauda':case 'urra':{const k=this.est==='urra'||m<900;return {x:4*sin(t*31)*(k?1:0),y:18,z:140,ab:k?1.3:.45,dx:.1*sin(t*3),dy:1,dz:.62,forca:120}}
    case 'tonto':return {x:18*sin(t*4),y:16,z:84,ab:.45,dx:.5*sin(t*4),dy:.8,dz:-.35,forca:60};
    case 'desce':return {x:ca*34,y:sa*30,z:mist(120,-70,suave(u01((m-140)/(CFG.desce-160)))),ab:.45,dx:ca*.7,dy:sa*.7,dz:-1,forca:240};
    case 'nasce':case 'sobe':{const k=this.est==='nasce'?u01((m-900)/420):u01(m/360),r=this.est==='nasce'&&m>1300;return {x:0,y:r?18:6,z:mist(-60,r?142:150,suave(k)),ab:r||k<1?1.3:1,dx:0,dy:r?1:.25,dz:r?.62:1,forca:240}}
   }
   return solta();
  }
  move(dt){
   const h=this.cab,q=this.pose(),k=q.forca,f=2*Math.sqrt(k)*.82,n=max(1,Math.ceil(dt/.012)),e=dt/n;
   if(q.z>40)q.z*=porte();for(let i=0;i<n;i++)for(const a of ['x','y','z']){const v='v'+a;h[v]+=((q[a]-h[a])*k-h[v]*f)*e;h[a]+=h[v]*e}
   const g1=1-exp(-(k>200?22:9)*dt);for(const a of ['dx','dy','dz'])h[a]=mist(h[a],q[a],g1);h.ab=mist(h.ab,q.ab,1-exp(-(k>200?30:12)*dt));
  }
  /* ── Estados ── */
  nasce(){
   if(this.ms<900){if(F(this.ms/110)!==F((this.ms-16)/110))espirra(this.x+rnd(-60,60),this.y+rnd(-30,30),3,40);if(!this.tremeu){this.tremeu=true;triggerScreenShake(5,900);som('windup')}return}
   if(!this.acertou){this.acertou=true;this.irrompe(70,.4)}
   if(this.ms>1300&&!this.gritou){this.gritou=true;triggerScreenShake(9,600)}
   if(this.ms>900+CFG.sobe+CFG.urro){this.troca('anda');this.golpeTimer=520}
  }
  irrompe(raio,dano){
   jorra(this.x,this.y+10,1.35);abre(this.x,this.y+8,2200);triggerScreenShake(12,420);som('rupture');spawnParts(this.x,this.y,'#ecc27a',18,120);
   for(const p of herois())if(S().noElipse(p,this.x,this.y+8,raio,raio*.72)){danoChefe(this,p,this.damage*dano);foraDe(p,this.x,this.y,max(40,84-hypot(p.x-this.x,p.y-this.y)))}
   atropela(this,p=>S().noElipse(p,this.x,this.y+8,raio,raio*.72),dano,p=>foraDe(p,this.x,this.y,max(44,88-hypot(p.x-this.x,p.y-this.y))));
  }
  anda(dt,px,py,dx,dy,d){
   this.olha(dx,dy);const v=this.speed*(this.slowed?.62:1);
   if(d>104){this.x+=dx/d*v*dt;this.y+=dy/d*v*dt;const q=this.dentro(this.x,this.y,44);this.x=q.x;this.y=q.y;if(F(this.t/150)!==F((this.t-dt*1000)/150))espirra(this.x+cos(this.ang)*46+rnd(-20,20),this.y+16+sin(this.ang)*24,2,26)}
   if(this.golpeTimer>0)return;
   if(this.diveTimer<=0){this.diveTimer=this.diveCd;return this.comeca('salto')}
   const seq=this.phase2?['bote','cauda','funil','bile','bote','abraco']:['bote','bile','cauda','bote','funil'];
   let q=seq[this.vez++%seq.length];if(q==='bote'&&d>CFG.bote.compr+30)q='bile';
   this.comeca(q);
  }
  comeca(q){
   const enterra=['funil','salto','abraco'].includes(q);this.serie=0;this.k=undefined;this.pegos=new Set();
   this.troca(enterra?'desce':q);if(enterra)this.depois=q;som('windup');
   spawnLevelUpNotice(this.x,this.y-170,NOMES[q],0);
  }
  fim(k=1){this.troca('anda');this.golpeTimer=this.golpeCd*k*rnd(.85,1.15)}
  urra(){if(this.ms>CFG.urro+300){const q=this.depois;this.depois=null;this.comeca(q||'bote')}}
  tonto(){if(this.ms>900)this.fim(.6)}
  /* ── Bote: recua, abre a boca e desce de cabeça na faixa. A cabeça fica presa na areia ── */
  bote(dt,px,py,dx,dy,d){
   const c=CFG.bote,m=this.ms;
   if(m<c.arma-c.trava){this.olha(dx,dy);this.compr=max(110,min(c.compr,d+18))}
   if(!this.acertou&&m>=c.arma+c.bate*.8){
    this.acertou=true;const a=this.ang,L=this.compr-26,x=this.x+cos(a)*L,y=this.y+10+sin(a)*L;triggerScreenShake(11,300);som('hit');jorra(x,y,1.1);abre(x,y,2600);ondas.push({x,y,ms:0,dono:this,pegos:this.pegos});
    if(typeof BossModifierSystem!=='undefined')BossModifierSystem.golpeForte(this,x,y,this.damage);
    // Quem estava na faixa é jogado para o lado, fora da cabeça presa na areia.
    const naFaixa=p=>S().naFaixa(p,this.x,this.y+10,a,this.compr,c.larg),lado=p=>{const s=(p.y-this.y-10)*cos(a)-(p.x-this.x)*sin(a)<0?-1:1;lanca(p,-sin(a)*s*62+cos(a)*18,cos(a)*s*62+sin(a)*18)};
    for(const p of herois())if(naFaixa(p)){this.pegos.add(p);danoChefe(this,p,this.damage*c.dano);if(!p._dashActive)lado(p)}
    atropela(this,naFaixa,c.dano,lado,this.pegos);
   }
   if(m>c.arma+c.bate+c.preso&&!this.saiu){this.saiu=true;espirra(this.x+this.cab.x,this.y+this.cab.y,12,60)}
   if(m>c.arma+c.bate+c.preso+c.volta){this.saiu=false;this.fim(.8)}
  }
  /* ── Bile: globos em arco que viram poça ── */
  bile(dt,px,py,dx,dy){
   const c=CFG.bile,m=this.ms;if(m<c.arma*.8)this.olha(dx,dy);
   if(!this.acertou&&m>=c.arma+90){
    this.acertou=true;som('hit');triggerScreenShake(5,180);const l=herois(),n=this.phase2?6:4;
    for(let i=0;i<n;i++){const h=l[i%max(1,l.length)]||{x:px,y:py},a=i*2.4+this.t,r=i<l.length?0:58+i*15,o=this.dentro(h.x+cos(a)*r,h.y+sin(a)*r*.75);globos.push({ox:this.x+this.cab.x+cos(this.ang)*30,oy:this.y+this.cab.y,oz:this.cab.z,x:o.x,y:o.y,ms:-i*90,dur:c.voo,dono:this})}
    spawnParts(this.x+this.cab.x,this.y-this.cab.z,'#c6ff5a',12,70);
   }
   if(m>c.arma+c.volta)this.fim();
  }
  /* ── Cauda: some por baixo e fura o chão onde o herói está ── */
  cauda(dt,px,py){
   const c=CFG.cauda,n=this.phase2?5:3;
   if(this.serie<n&&this.ms>=260+this.serie*c.cada){
    const l=herois(),p=l[this.serie%max(1,l.length)]||{x:px,y:py},q=this.dentro(p.x+(this.serie%2?rnd(-26,26):0),p.y+(this.serie%2?rnd(-20,20):0));
    rabos.push({x:q.x,y:q.y,ms:0,s:this.serie*1.9+this.t,lado:this.serie%2?1:-1,dono:this});this.serie++;
   }
   if(this.ms>260+n*c.cada+c.aviso)this.fim(.7);
  }
  desce(){
   if(!this.acertou&&this.ms>230){this.acertou=true;jorra(this.x+this.cab.x*.6,this.y+14,1);abre(this.x,this.y+8,1800);triggerScreenShake(6,260)}
   if(this.ms>=CFG.desce)this.troca('fundo');
  }
  fundo(dt,px,py){if(this.ms>260){this.troca(this.depois);this.depois=null;this.arma(px,py)}}
  sobe(){if(!this.acertou){this.acertou=true;this.irrompe(66,.36)}if(this.ms>CFG.sobe)this.fim(.7)}
  arma(px,py){
   const l=herois(),p=l[F(Math.random()*l.length)]||{x:px,y:py};
   if(this.est==='funil'){const q=this.dentro(p.x,p.y,130);this.x=q.x;this.y=q.y;this.mordidas=0}
   if(this.est==='abraco'){const q=this.dentro(p.x,p.y,150);this.cx=q.x;this.cy=q.y;this.x=q.x;this.y=q.y;this.a0=rnd(0,PI*2);this.lado=Math.random()<.5?-1:1;this.tique=new Map()}
   if(this.est==='salto')this.mirar(p);
  }
  /* ── Funil: a areia afunda e puxa; a boca espera no meio ── */
  funil(dt,px,py){
   const c=CFG.funil,m=this.ms;
   if(!this.acertou){this.acertou=true;triggerScreenShake(4,c.abre+c.puxa)}
   if(m>c.abre+c.puxa+c.fecha)return this.troca('sobe')
   const k=u01(m/c.abre)*(m<c.abre+c.puxa?1:0);
   for(const p of herois()){const x=this.x-p.x,y=(this.y-p.y)/.76,r=hypot(x,y)||1;if(r<c.raio&&!p._dashActive){const f=c.forca*(1.45-.75*r/c.raio)*k*dt*(typeof getCampaignShopKnockbackMultiplier==='function'?getCampaignShopKnockbackMultiplier(p):1);empurra(p,x/r,y/r,min(f,r))}}
   for(const p of [...horda(),...servos()]){const x=this.x-p.x,y=(this.y-p.y)/.76,r=hypot(x,y)||1;if(r<c.raio)empurra(p,x/r,y/r,min(c.forca*(1.45-.75*r/c.raio)*k*dt,r))}
   const n=F((m-c.abre)/c.mastiga);
   if(m>c.abre&&m<c.abre+c.puxa&&n>this.mordidas){this.mordidas=n;som('hit');for(const p of herois())if(S().noElipse(p,this.x,this.y,c.boca,c.boca*.8)){danoChefe(this,p,this.damage*c.dano);triggerScreenShake(6,160)}atropela(this,p=>S().noElipse(p,this.x,this.y,c.boca,c.boca*.8),c.dano,()=>{})}
  }
  /* ── Mergulho triplo: sai da areia, passa em arco e some de novo ── */
  mirar(p){
   const c=CFG.salto,a=atan2(p.y-this.y,p.x-this.x),cai=this.dentro(p.x,p.y,34);let sai;
   // Sai do lado de onde já vinha; perto da parede, do lado oposto.
   for(const q of [0,.6,-.6,1.2,-1.2,2,-2,PI]){sai=this.dentro(cai.x-cos(a+q)*c.dist,cai.y-sin(a+q)*c.dist*.8,34);if(hypot(sai.x-cai.x,sai.y-cai.y)>c.dist*.72)break}
   this.sai=sai;this.cai=cai;this.x=sai.x;this.y=sai.y;this.ang=atan2(cai.y-sai.y,cai.x-sai.x);this.k=undefined;this.caiu=false;this.troca('salto');
  }
  salto(dt,px,py){
   const c=CFG.salto,m=this.ms;
   if(m<c.aviso*.45){const p=herois()[0]||{x:px,y:py},q=this.dentro(p.x,p.y,34);this.cai.x=mist(this.cai.x,q.x,1-exp(-5*dt));this.cai.y=mist(this.cai.y,q.y,1-exp(-5*dt));this.ang=atan2(this.cai.y-this.sai.y,this.cai.x-this.sai.x)}
   if(m<c.aviso){if(F(m/90)!==F((m-dt*1000)/90))espirra(this.sai.x+rnd(-26,26),this.sai.y+rnd(-12,12),2,30);return}
   if(this.k===undefined){this.k=0;this.x=this.sai.x;this.y=this.sai.y;this.irrompe(c.raioSai,c.dano*.8)}
   this.k=(m-c.aviso)/c.arco;const u=u01(this.k);this.x=mist(this.sai.x,this.cai.x,u);this.y=mist(this.sai.y,this.cai.y,u);
   if(!this.caiu&&this.k>=1){this.caiu=true;jorra(this.cai.x,this.cai.y+8,1.25);abre(this.cai.x,this.cai.y+8,1900);triggerScreenShake(9,280);som('hit');const cai=p=>S().noElipse(p,this.cai.x,this.cai.y+6,c.raioCai,c.raioCai*.74),joga=p=>foraDe(p,this.cai.x,this.cai.y,70);for(const p of herois())if(cai(p)){danoChefe(this,p,this.damage*c.dano);if(!p._dashActive)joga(p)}atropela(this,cai,c.dano,joga)}
   if(this.k>1.72+c.entre/c.arco){
    this.serie++;this.x=this.cai.x;this.y=this.cai.y;const l=herois();
    if(this.serie<(this.phase2?4:3))this.mirar(l[this.serie%max(1,l.length)]||{x:px,y:py});else{this.k=undefined;this.troca('sobe')}
   }
  }
  /* ── Abraço: o corpo fecha uma roda em volta do herói, com um vão, e a boca sobe no meio ── */
  roda(m=this.ms){
   const c=CFG.abraco,k=u01((m-c.aviso)/c.fecha),r=mist(c.de,c.ate,suave(k)),a=this.a0+this.lado*c.gira*k*c.fecha/1000,nos=[],arco=PI*2-c.vao*2,n=F(arco*r/19),z0=k<.08?mist(-70,8,k/.08):m>c.aviso+c.fecha?mist(8,-70,u01((m-c.aviso-c.fecha)/360)):8;
   for(let i=0;i<=n;i++){const q=a-this.lado*arco*(1-i/n),s=i/n;nos.push({x:this.cx+cos(q)*r,y:this.cy+sin(q)*r*.82,z:z0+9*sin(i*.75+m*.006)+(i>n-4?(i-n+4)*7:0)-(i<3?(3-i)*5:0),g:s>.4?0:s>.2?1:s>.08?2:3,tipo:i%4===1})}
   return {nos,r,a};
  }
  abraco(dt){
   const c=CFG.abraco,m=this.ms,p1=c.aviso+c.fecha;
   if(m<c.aviso){if(F(m/70)!==F((m-dt*1000)/70)){const a=rnd(0,PI*2);espirra(this.cx+cos(a)*c.de,this.cy+sin(a)*c.de*.82,3,30)}return}
   if(!this.acertou){this.acertou=true;som('rupture');triggerScreenShake(6,c.fecha)}
   const {nos,r}=this.roda();
   if(m<p1){
    const h=nos.at(-1);this.x=h.x;this.y=h.y;
    for(const p of herois())if(!p._dashActive)for(const q of nos)if(hypot(p.x-q.x,p.y-q.y)<34+p.radius*.4){
     const b=atan2((p.y-this.cy)/.82,p.x-this.cx),dentro=hypot(p.x-this.cx,(p.y-this.cy)/.82)<r;empurra(p,cos(b)*(dentro?-1:1),sin(b)*(dentro?-1:1),160*dt+1);
     if(!((this.tique.get(p)||0)>m)){this.tique.set(p,m+c.cada);danoChefe(this,p,this.damage*c.dano)}break}
    // O corpo que rasteja em roda também varre horda e servos.
    const pisa=p=>nos.some(q=>hypot(p.x-q.x,p.y-q.y)<34+(p.radius||14)*.4),livre={has:p=>(this.tique.get(p)||0)>m,add:p=>this.tique.set(p,m+c.cada)};
    atropela(this,pisa,c.dano*1.6,p=>{const b=atan2((p.y-this.cy)/.82,p.x-this.cx),s=hypot(p.x-this.cx,(p.y-this.cy)/.82)<r?-1:1;lanca(p,cos(b)*s*58,sin(b)*s*48)},livre);
    return;
   }
   if(m<p1+c.bote)return;
   this.x=this.cx;this.y=this.cy;this.troca('sobe');this.acertou=true;this.irrompe(c.raio,c.danoBote);
  }
  takeDmg(a){
   if(this.embaixo){if(!(this._avisou>performance.now())){this._avisou=performance.now()+700;espirra(this.x,this.y,3,24)}return 0}
   if(typeof BossModifierSystem!=='undefined')a=BossModifierSystem.levouDano(this,a);
   if(this.aberto)a*=1.2;
   this.hp-=a;this.flashTimer=110;spawnParts(this.x+this.cab.x*.6,this.y-40,'#d29a4c',4,38);
   if(a>this.maxHp*.02&&this.dorCd<=0){this.dorCd=1400;this.dor=240;this.cab.vx+=rnd(-1,1)*160;this.cab.vz-=60}
   if(this.hp<=0&&typeof BossModifierSystem!=='undefined')BossModifierSystem.pagarBonus(this.xpVal,this.x,this.y);
   return a;
  }
  _dropLoot(){
   reset();const b=this.dentro(this.x,this.y,44);adeus={x:b.x,y:b.y,ms:0,ang:this.ang,lado:cos(this.ang)<0?-1:1,cab:{...this.cab}};
   if(this.semCorpo){jorra(b.x,b.y+10,1.35);Object.assign(adeus.cab,{x:0,y:8,z:120})}
   g.MXKraken.espolio(this,'worm','Verme Devorador','#c8a840',12,'presa_fossil');
  }
  /* ── Desenho ── */
  /* Pescoço: curva da base até a cabeça, com um anel a cada passo. */
  pescoco(h=this.cab,x=this.x,y=this.y){
   const p0={x:0,y:0,z:-34},p1={x:h.x,y:h.y,z:h.z},L=hypot(p1.x-p0.x,p1.y-p0.y,p1.z-p0.z)||1,n=hypot(h.dx,h.dy,h.dz)||1,T=[h.x*.1,h.y*.1,L*1.25],U=[h.dx/n*L*.95,h.dy/n*L*.95,h.dz/n*L*.95],nos=[],q=F(min(20,max(3,L/CFG.corpo.passo*1.12)));
   for(let i=0;i<=q;i++){const u=i/q,a=2*u**3-3*u*u+1,b=u**3-2*u*u+u,c=-2*u**3+3*u*u,d=u**3-u*u;nos.push({x:x+a*p0.x+b*T[0]+c*p1.x+d*U[0],y:y+a*p0.y+b*T[1]+c*p1.y+d*U[1],z:a*p0.z+b*T[2]+c*p1.z+d*U[2],g:0,tipo:i%4===2})}
   return nos;
  }
  /* Corcovas: os trechos do corpo que sobem da areia atrás dele. */
  corcovas(){
   const c=CFG.corpo,l=[],n=this.trilha.length-1;let grupo=null,u=null,i=0;if(this.dorso<.04)return l;
   // Um anel a cada 13 de distância no espaço: mais que isso abre um vão entre eles.
   for(let s=c.compr;s>=66;s-=3){
    const k=min(n,s/6),o=this.trilha[F(k)],e=this.trilha[min(n,F(k)+1)],j=k-F(k),r=s/c.compr,p={x:mist(o.x,e.x,j),y:mist(o.y,e.y,j),z:32*sin(s*c.onda-this.t*.0019)-22-70*(1-this.dorso)+(s>c.compr-34?16:0)-max(0,112-s)*1.7,g:r<.42?0:r<.62?1:r<.82?2:3};
    // Fora da arena (parede do fundo, bordas) o corpo está todo enterrado.
    const v=this.dentro(p.x,p.y,16);if(p.z<-46||hypot(v.x-p.x,v.y-p.y)>4){grupo=u=null;continue}
    if(u&&hypot(p.x-u.x,p.y-u.y,p.z-u.z)<(p.g>1?9:13))continue;
    if(!grupo)l.push(grupo=[]);p.tipo=i++%4===1;p.rabo=s===c.compr;grupo.push(p);u=p;
   }
   // Só fica o trecho com lombo de verdade.
   return l.filter(q=>q.length>2&&max(...q.map(p=>p.z))>-10);
  }
  arpoes(c,p,i,n){if(!this.semArpao&&(i===F(n*.42)||i===F(n*.66)))SW().arpao(c,p,i%2?1:-1,this.t,i)}
  pinta(c){
   const s=SW(),m=this.ms,q=this.t/130;
   if(this.est==='salto'){
    if(this.k===undefined)return;const nos=[],o=this.sai,e=this.cai,n=17;
    for(let i=n;i>=0;i--){const k=this.k-i*.043;if(k<-.02||k>1.04)continue;nos.push({x:mist(o.x,e.x,k),y:mist(o.y,e.y,k),z:4*CFG.salto.alto*porte()*k*(1-k),g:i<8?0:i<12?1:i<15?2:3,tipo:i%4===2,i})}
    if(nos.length>1){const h=nos.at(-1),z=CFG.salto.alto*porte()*4*(1-2*this.k);s.corpo(c,nos,{fim:h.i===0?{d:{x:e.x-o.x,y:e.y-o.y,z},ab:this.k<.55?1.3:1}:null,rabo:nos[0].i===n})}
    return;
   }
   if(this.est==='funil'){const f=CFG.funil;if(m<f.abre*.7||m>f.abre+f.puxa+f.fecha)return;const k=u01((m-f.abre*.7)/300),fecha=m>f.abre+f.puxa,b=((m-f.abre)/f.mastiga)%1;s.corpo(c,[{x:this.x,y:this.y+4,z:-40,g:0},{x:this.x,y:this.y+4,z:-22+16*k,g:0}],{fim:{d:{x:.12*sin(m*.004),y:.5,z:1},ab:fecha||m>f.abre&&b<.24?.45:b<.5?1:1.3},solto:true});return}
   if(this.est==='abraco'){const a=CFG.abraco;if(m<a.aviso||m>a.aviso+a.fecha+360)return;return}
   const nos=this.pescoco(),h=this.cab,n=nos.length;s.areia(c,'golaTras',q,this.x,this.y+4,1,u01((h.z+40)/60));
   s.corpo(c,nos,{fim:{d:{x:h.dx,y:h.dy,z:h.dz},ab:h.ab},enfeites:(cc,p,i)=>this.arpoes(cc,p,i,n)});
  }
  draw(t){
   const c=ctx,s=SW();if(!s?.pronto())return;
   if(!this.embaixo){
    const f=q=>this.pinta(q);if(g.MXBodyFx)g.MXBodyFx.paint(this,c,t,f,{lado:330,cima:340,baixo:320,pe:22});else f(c);
    if(!this.semCorpo||this.est==='desce'||this.est==='sobe'||this.est==='nasce'){const frente=this.cab.y+this.cab.z*.2>70;if(!frente)s.areia(c,'gola',this.t/130,this.x,this.y+4,1,u01((this.cab.z+40)/60))}
   }
   if(this.est==='tonto')for(let i=0;i<5;i++){const a=t*.005+i*PI*.4;g.MXPixelFx?.star(c,this.x+this.cab.x+cos(a)*50,this.y-this.cab.z-34+sin(a)*13,10,.3,'#ffe27a','#fffbe0')}
   // Cobra o topo da pose mais alta, para a barra não pular com a cabeça.
   const topo=this.y-(this.semCorpo&&this.est!=='sobe'?96:204*porte());
   if(!this.embaixo)drawHPBar(this.x,topo,this.hp/this.maxHp,112);
   if(typeof BossHUD!=='undefined')BossHUD.ancorar(this,this.x,topo-8);
   if(!this.embaixo&&(typeof bossHudCobrindo==='undefined'||!bossHudCobrindo)){c.save();c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#ffd27a';c.fillText('VERME DEVORADOR',this.x,topo-10);c.restore()}
  }
 }

 /* ── Areia, bile e cauda ── */
 const tira=(l,f)=>{for(let i=l.length-1;i>=0;i--)if(f(l[i]))l.splice(i,1)};
 function tick(dt){
  const ms=dt*1000;
  for(const q of empurroes){
   const a=1-(1-u01(q.ms/q.dur))**2;q.ms+=ms;const k=1-(1-u01(q.ms/q.dur))**2-a;
   if(q.p.dead){q.ms=q.dur;continue}
   q.p.x+=q.dx*k;q.p.y+=q.dy*k;if(typeof clampCampaignEntity==='function')clampCampaignEntity(q.p,q.p.radius||14);
   if(q.areia&&F(q.ms/45)!==F((q.ms-ms)/45))espirra(q.p.x+rnd(-8,8),q.p.y+14,1,16);
  }
  tira(empurroes,q=>q.ms>=q.dur);
  for(const l of [jorros,covas,pocas,graos,rabos,ondas,globos])for(const q of l)q.ms+=ms;
  tira(jorros,q=>q.ms>620);tira(covas,q=>q.ms>q.dur);tira(graos,q=>q.ms>q.dur);if(graos.length>260)graos.splice(0,graos.length-260);
  for(const q of globos)if(!q.fim&&q.ms>=q.dur){
   q.fim=true;const c=CFG.bile;spawnParts(q.x,q.y,'#c6ff5a',10,70);espirra(q.x,q.y,8,44,['#6fc422','#c6ff5a','#2f6b12']);pocas.push({x:q.x,y:q.y,ms:0,dur:c.poca,r:c.raio*.92,dono:q.dono});
   for(const h of herois())if(S().noElipse(h,q.x,q.y,c.raio,c.raio*.7)){danoChefe(q.dono,h,q.dono.damage*c.dano);if(typeof marcarElemento==='function')marcarElemento(h,'poison',900)}
  }
  tira(globos,q=>q.fim);
  for(const h of herois()){const p=pocas.find(q=>q.ms>180&&S().noElipse({x:h.x,y:h.y+12,radius:0},q.x,q.y,q.r,q.r*.6));if(p){h.slowed=true;h.slowTimer=max(h.slowTimer||0,160);danoChefe(p.dono,h,p.dono.damage*CFG.bile.danoPoca,true)}}
  tira(pocas,q=>q.ms>q.dur);
  for(const o of ondas){const c=CFG.bote,r=30+o.ms*.001*c.velAnel;for(const h of herois())if(!o.pegos.has(h)&&!h._dashActive&&S().noAnel(h,o.x,o.y,r,15)){o.pegos.add(h);danoChefe(o.dono,h,o.dono.damage*c.danoAnel)}}
  tira(ondas,o=>30+o.ms*.001*CFG.bote.velAnel>CFG.bote.anel);
  for(const q of rabos)if(!q.fura&&q.ms>=CFG.cauda.aviso){
   q.fura=true;const c=CFG.cauda;jorra(q.x,q.y+6,.9);abre(q.x,q.y+6,1500);triggerScreenShake(6,180);som('hit');
   const fura=h=>S().noElipse(h,q.x,q.y+4,c.raio,c.raio*.72),joga=h=>foraDe(h,q.x,q.y+4,52);
   for(const h of herois())if(fura(h)){danoChefe(q.dono,h,q.dono.damage*c.dano);if(!h._dashActive)joga(h)}
   atropela(q.dono,fura,c.dano,joga);
  }
  tira(rabos,q=>q.ms>CFG.cauda.aviso+CFG.cauda.fora);
  if(adeus){adeus.ms+=ms;if(!adeus.bateu&&adeus.ms>900){adeus.bateu=true;const x=adeus.x+adeus.lado*150,y=adeus.y+26;jorra(x,y,1.3);jorra(x-adeus.lado*70,y,1);triggerScreenShake(12,420);som('hit')}if(adeus.ms>3000)adeus=null}
 }
 const chefeVivo=()=>typeof bossMajor!=='undefined'&&bossMajor?.type==='boss_sandworm'&&!bossMajor.dead&&bossMajor.cab?bossMajor:null;
 function mancha(c,x,y,rx,ry,alfa){c.globalAlpha=alfa;for(let j=-ry;j<=ry;j+=4){const l=rx*Math.sqrt(1-(j/(ry+2))**2);box(c,x-l,y+j,R(l*2),4,'#120804')}c.globalAlpha=1}
 function under(c,t){
  const s=SW(),b=chefeVivo(),K=S();if(!s)return;
  for(const q of covas)s.areia(c,'cova',5,q.x,q.y,.9,min(1,(q.dur-q.ms)/500));
  for(const p of pocas){const k=min(1,p.ms/200,(p.dur-p.ms)/600);s.areia(c,'poca',t/170+p.x,p.x,p.y,p.r/54*(.55+.45*k),.92*k)}
  for(const q of globos)if(q.ms>0){const r=CFG.bile.raio;K.elipse(c,q.x,q.y,r,r*.7,q.ms/q.dur)}
  for(const q of rabos)if(!q.fura){const k=q.ms/CFG.cauda.aviso,r=CFG.cauda.raio;s.areia(c,'cova',k*2,q.x,q.y+6,.8);K.elipse(c,q.x,q.y+4,r,r*.72,k)}
  for(const o of ondas){
   const r=30+o.ms*.001*CFG.bote.velAnel,k=1-r/CFG.bote.anel*.7,n=R(r*.17)+5,l=Array.from({length:n},(_,i)=>i/n*PI*2-PI/2).sort((p,q)=>sin(p)-sin(q));
   for(const w of l)s.areia(c,'onda',o.ms/70+w*3,o.x+cos(w)*r,o.y+6+sin(w)*r*.72,.2+.12*k,min(1,k*1.5));
  }
  if(adeus)mancha(c,adeus.x,adeus.y+12,50,18,.3*u01((3000-adeus.ms)/600));
  if(!b)return;const m=b.ms;
  switch(b.est){
   case 'nasce':if(m<900){const k=m/900;s.areia(c,'cova',k*4,b.x,b.y+8,1);K.elipse(c,b.x,b.y+8,70,50,k)}break;
   case 'bote':{const q=CFG.bote;if(m<q.arma)K.faixa(c,b.x,b.y+10,b.ang,b.compr||q.compr,q.larg+3,m/q.arma);break}
   case 'fundo':if(b.depois!=='salto')s.areia(c,'onda',t/90,b.x,b.y+10,.9,1-m/260);break;
   case 'funil':{const q=CFG.funil,k=m<q.abre?suave(u01(m/q.abre)):1-suave(u01((m-q.abre-q.puxa)/q.fecha));s.redemoinho(c,t/(m<q.abre?110:75),b.x,b.y+6,(.25+.75*k)*q.raio/232,min(1,k*2.2));if(m<q.abre)K.elipse(c,b.x,b.y+6,q.boca,q.boca*.8,m/q.abre);break}
   case 'salto':{
    const q=CFG.salto,k=u01(m/q.aviso),o=b.sai,e=b.cai;
    if(m<q.aviso){s.areia(c,'cova',k*2,o.x,o.y+8,.85);K.elipse(c,o.x,o.y+6,q.raioSai,q.raioSai*.74,k);c.globalAlpha=.4+.5*k;const d=hypot(e.x-o.x,e.y-o.y),n=F(d/20);for(let i=2;i<n-1;i++){const u=i/n,f=(m*.006-i*.5)%3;box(c,mist(o.x,e.x,u)-4,mist(o.y,e.y,u)+4,8,4,f>0&&f<1?'#fff0c8':'#ff9a6b')}c.globalAlpha=1}
    if((b.k??0)<1)K.elipse(c,e.x,e.y+6,q.raioCai,q.raioCai*.74,u01(m/(q.aviso+q.arco)));
    if(b.k!==undefined)for(let i=0;i<14;i++){const u=b.k-i*.05;if(u>0&&u<1)mancha(c,mist(o.x,e.x,u),mist(o.y,e.y,u)+8,26-i,9,.16)}
    break}
   case 'abraco':{
    const q=CFG.abraco,p1=q.aviso+q.fecha;
    if(m<q.aviso){const a=b.a0-b.lado*(PI*2-q.vao*2),k=m/q.aviso;c.globalAlpha=.45+.5*k;for(let i=0;i<46*k;i++){const w=a+b.lado*(PI*2-q.vao*2)*i/46;box(c,b.cx+cos(w)*q.de-6,b.cy+10+sin(w)*q.de*.82-2,12,5,i%2?'#ff9a6b':'#ff6f58')}c.globalAlpha=1}
    if(m>p1-500)K.elipse(c,b.cx,b.cy+8,q.raio,q.raio*.72,u01((m-p1+500)/(q.bote+500)));break}
  }
  if(!b.semCorpo){mancha(c,b.x,b.y+14,56,20,.34);const h=b.cab;if(h.z>20)mancha(c,b.x+h.x,b.y+h.y+12,34,12,.22)}
 }
 function ents(c,t){
  const s=SW(),b=chefeVivo(),l=[];if(!s?.pronto())return l;
  for(const q of rabos)if(q.fura)l.push({y:q.y+6,fn(){ // a cauda sai em gancho e chicoteia
   const m=q.ms-CFG.cauda.aviso,k=m<150?suave(m/150):1-suave(u01((m-470)/280)),nos=[],n=9,dobra=q.lado*(.5+.9*suave(u01((m-120)/240))+.12*sin(m*.02));let x=q.x,y=q.y+4,z=-150*(1-k),a=0;
   for(let i=0;i<=n;i++){nos.push({x,y,z,g:i<2?1:i<6?2:3,tipo:i%3===1});a=dobra*(i/n)*1.5;x+=sin(a)*15;z+=cos(a)*15}
   nos.reverse();s.corpo(c,nos,{rabo:true});if(k>.3)s.areia(c,'gola',t/120,q.x,q.y+5,.72)}});
  if(b){
   if(b.est!=='salto'&&b.est!=='abraco')for(const nos of b.corcovas()){const y=max(...nos.map(p=>p.y));l.push({y:y+8,fn(){ // de pé na tela, a areia do lado de trás vai antes do corpo e a do meio não aparece
    const n=nos.length-1,p=nos[0],q=nos[n],e=[.62,.54,.44,.32][p.g],deitado=A(q.x-p.x)>A(q.y-p.y)*1.1,monte=o=>{if(!o.rabo)s.areia(c,'onda',t/130+o.x,o.x,o.y+14,e,b.dorso)};
    if(!deitado)monte(p.y<q.y?p:q);s.corpo(c,nos,{rabo:p.rabo});
    if(deitado){monte(p);for(let i=3;i<n-2;i+=3)s.areia(c,'gola',t/130+i,nos[i].x,nos[i].y+9,e*.94,b.dorso);monte(q)}else monte(p.y<q.y?q:p)}})}
   if(b.est==='abraco'&&b.ms>=CFG.abraco.aviso&&b.ms<CFG.abraco.aviso+CFG.abraco.fecha+360){
    // A roda entra na fila de profundidade em pedaços, para o herói ficar no meio dela.
    const {nos,a}=b.roda(),n=nos.length,h=nos.at(-1),w=a+b.lado*PI/2,morde=(b.ms/300|0)%2;
    for(let i=0;i<n;i+=2){const p=nos.slice(max(0,i-1),i+3),q=nos.slice(i,i+2);l.push({y:nos[i].y+6,fn(){c.save();c.imageSmoothingEnabled=false;for(const o of q){const j=nos.indexOf(o),u=nos[max(0,j-1)],v=nos[min(n-1,j+1)],d={x:v.x-u.x,y:v.y-u.y,z:v.z-u.z},r=s.GROSSURA[o.g].raio;if(o.z<-r*.9)continue;const corte=o.y+r*.52;if(o===h)s.cabeca(c,o.x,o.y-o.z,{x:cos(w),y:sin(w)*.82,z:.05},morde?1:.45,corte+8);else if(j===0)s.cauda(c,o.x,o.y-o.z,d,corte);else s.anel(c,o.x,o.y-o.z,d,o.g,o.tipo?1:0,corte)}c.restore();if(i%4===0&&p[0].z>-30)s.areia(c,'gola',t/130+i,nos[i].x,nos[i].y+8,.6)}})}
   }
  }
  if(adeus)l.push({y:adeus.y+10,fn(){ // tomba de lado, levanta poeira e a areia leva
   const o=adeus,m=o.ms,k=u01((m-250)/650),q=k*k,cai=u01((m-1700)/1200),h=o.cab,B=BossSandworm.prototype,d={x:mist(h.x,o.lado*158,q),y:mist(h.y,26,q),z:mist(max(h.z,90)+22*sin(u01(m/250)*PI),18,q)-cai*cai*90,dx:mist(o.lado*.4,o.lado,q),dy:mist(.5,.24,q),dz:mist(.7,-.3,q)};
   const nos=B.pescoco.call(null,d,o.x,o.y);for(const p of nos)p.z-=cai*cai*70;s.corpo(c,nos,{fim:{d:{x:d.dx,y:d.dy,z:d.dz},ab:m<900?1.3:.45}});if(cai<.95)s.areia(c,'gola',t/130,o.x,o.y+4,1,1-cai);if(k>=1)s.areia(c,'gola',t/130,o.x+o.lado*150,o.y+32,1.1,1-cai)}});
  for(const q of jorros)l.push({y:q.y+8,fn(){s.areia(c,'jorro',q.ms/620*8,q.x,q.y,q.esc,1-max(0,q.ms-420)/260)}});
  return l;
 }
 function over(c){
  for(const q of graos)if(q.ms>0){const k=q.ms/q.dur,s=max(2,R(q.s*(1-k*.4)));box(c,q.x+q.dx*k-s/2,q.y+q.dy*k-sin(k*PI)*q.h-s/2,s,s,q.c)}
  const s=SW();if(s)for(const q of globos)if(q.ms>0){const p=j=>[mist(q.ox,q.x,j),mist(q.oy,q.y,j)-mist(q.oz,0,j)-sin(j*PI)*96],k=q.ms/q.dur;for(let i=5;i>0;i--){const [x,y]=p(max(0,k-i*.035));box(c,x-5+i/2,y-5+i/2,10-i,10-i,i%2?'#6fc422':'#2f6b12')}const [x,y]=p(k);s.areia(c,'gota',q.ms/60,x,y,.95)}
 }
 function reset(){for(const l of [globos,pocas,jorros,covas,ondas,rabos,graos,empurroes])l.length=0;adeus=null}
 /* Corpo parado para a conversa, virado para o herói à esquerda. */
 function retrato(c,x,y,t,{golpe=0}={}){
  const s=SW();if(!s?.pronto())return false;const k=sin(PI*u01(golpe)),h={x:mist(-34,-52,k)+5*sin(t*1.4),y:14,z:mist(112,122,k)+5*sin(t*2.1),dx:mist(-1,-.75,k),dy:mist(.3,.8,k),dz:mist(-.2,.16,k)};
  c.save();c.translate(x,y-10);c.scale(.75,.75);s.areia(c,'golaTras',t*8,0,4);
  const nos=BossSandworm.prototype.pescoco.call(null,h,0,0);s.corpo(c,nos,{fim:{d:{x:h.dx,y:h.dy,z:h.dz},ab:k>.15?1.3:t%2.6<.35?.45:0},enfeites:(q,p,i)=>{if(i===F(nos.length*.45))s.arpao(q,p,1,t*1000,i)}});s.areia(c,'gola',t*8,0,4);
  c.restore();return true;
 }
 g.BossSandworm=BossSandworm;
 g.MXDevorador={CFG,lanca,servos,horda,fereHorda,empurroes,tick,under,ents,over,reset,retrato,globos,pocas,rabos,jorros,ondas};
})(globalThis);
