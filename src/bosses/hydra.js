/* Hidra dos Afogados: chefe final do navio. São três cabeças, uma em cada rombo.
   As duas menores protegem a maior. Cabeça sem vida cai no convés e só morre de vez
   com um tiro de canhão; se ninguém atirar a tempo, ela levanta outra vez.
   O desenho (vistas, pescoço, água) mora em hydra-art.js. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,exp,PI}=Math;
 const u01=k=>max(0,min(1,k)),suave=k=>k*k*(3-2*k),mist=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a);
 const volta=a=>{while(a>PI)a-=PI*2;while(a<-PI)a+=PI*2;return a};
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const CFG=Object.freeze({
  escudo:.35,piso:.2,caida:9000,cambaleia:10500,volta:.45,
  bote:{arma:780,trava:290,ataca:135,preso:640,volta:480,alcance:360,raio:[44,56],dano:[.8,1.05]},
  varre:{arma:900,gira:520,volta:420,de:84,ate:244,meio:.95,dano:[.7,.9]},
  cospe:{arma:760,voo:760,fim:460,raio:38,poca:3600,dano:.6},
  martela:{arma:900,cai:150,preso:560,volta:480,alcance:250,raio:[50,62],dano:[.8,1],anel:[180,232],corre:680,larg:15,danoAnel:.5},
  ruge:{arma:820,sopra:1500,raio:440,meio:.62,forca:190},
  traga:{arma:620,puxa:1650,bote:120,preso:520,volta:420,raio:66,forca:205,dano:1.1},
  jato:{arma:1000,gira:2000,volta:420,arco:1.3,larg:15,dano:.36,cada:260},
  destrocos:{arma:640,berra:1100,volta:380,raio:36,aviso:950,dano:.7},
  onda:{arma:1500,vel:430,larg:30,vao:74,dano:.85},
  dupla:{pausa:9000,atraso:420},
 });
 const AVISO={bote:'BOTE!',varre:'VARRIDA!',ruge:'RUGIDO!',cospe:'CHUVA SALGADA!',martela:'CABEÇADA!',traga:'ELA ESTÁ PUXANDO!',jato:'JATO DE MAR!',destrocos:'OLHE PARA CIMA!'};
 const arte=()=>g.MXHidraArte;
 const mundo=()=>({w:g.MXWorld?.w||W,h:g.MXWorld?.h||H,...(g.MXWorld?.bounds||{l:50,r:590,t:200,b:440})});
 const herois=()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
 const dentro=(x,y,m=26)=>{const b=mundo();return {x:max(b.l+m,min(b.r-m,x)),y:max(b.t+m*.7,min(b.b-m*.6,y))}};
 const som=(n)=>g.Audio?.reforged?.(n,'hydra');
 const cuspes=[],pocas=[],restos=[],aneis=[],quedas=[],marcas=[],gotas=[];let onda=null,ultima=null;
 const espirra=(x,y,n,forca,cores=['#bdf5e2','#5fc7ae','#eafff8'])=>{for(let i=0;i<n;i++)gotas.push({x,y,dx:rnd(-1,1)*forca,dy:rnd(-.5,.6)*forca,h:rnd(.4,1.2)*forca,ms:-rnd(0,60),dur:rnd(300,560),s:2+F(rnd(0,4)),q:cores[i%cores.length]})};
 const lascas=(x,y,n,forca)=>espirra(x,y,n,forca,['#a37248','#5d4030','#e2b070']);

 class Cabeca{
  constructor(dono,rei,i){
   this.dono=dono;this.rei=rei;this.i=i;this.semente=i*2.1+.7;this.tipo=rei?'rei':'lateral';this.T=arte().TIPOS[this.tipo];this.k=this.T.k/.74;
   this.est='espera';this.ms=-(rei?760:i*340);this.pronta=rei?2600:1500+i*900;this.seq=0;this.vez=i;this.solto=0;
   const e=g.MXWorld?.arena==='ship'&&g.MXShipGround?g.MXShipGround.escotilhas(g.MXWorld):[{x:mundo().w*.25,y:300},{x:mundo().w*.5,y:270},{x:mundo().w*.75,y:300}];
   // A maior sai do rombo do alto; as outras, dos lados.
   const ord=[...e].sort((a,b)=>a.y-b.y),b=rei?ord[0]:ord.slice(1).sort((a,b)=>a.x-b.x)[i];
   this.buraco=e.indexOf(b);this.bx=b.x;this.by=b.y;
   this.h={x:b.x,y:b.y,z:-120,az:rei?PI/2:i?PI-.5:.5,pit:-.4,ab:0,olho:null};
   this.p=new (arte().Pescoco)(this.tipo,b.x,b.y,rei||i?1:-1);
  }
  get hx(){return this.h.x}
  get hy(){return this.h.y-this.h.z}
  get bocaX(){return this.hx}
  get bocaY(){return this.hy}
  troca(e){this.est=e;this.ms=0;this.fez=false;this.de={...this.h}}
  get baixa(){return ['caida','cambaleia'].includes(this.est)}
  get viva(){return !['morre','morta'].includes(this.est)}
  get acessivel(){return this.viva&&!this.baixa&&this.est!=='espera'&&this.est!=='nasce'}
  get topo(){return this.hy-(this.baixa?62:this.h.vista?.nome==='frente'?this.rei?124:76:this.rei?92:58)}
  angulo(p){return atan2(p.y-this.by,p.x-this.bx)}
  /* Onde pôr o crânio para a boca encostar em (x,y) no convés. */
  encosta(x,y,az,pit){
   const v=arte().vista(az,pit),[ox,oy]=arte().boca(this.tipo,v),gy=y-sin(az)*34*this.k;
   return {x:x-ox,y:gy,z:max(14,gy-(y-oy)),az,pit};
  }
  /* Com o herói longe, a cabeça se debruça sobre o convés e continua à vista. */
  debruca(p){return u01((hypot(p.x-this.bx,p.y-this.by)-150)/200)}
  repouso(t,p){
   const s=this.semente,az=this.angulo(p),d=hypot(p.x-this.bx,p.y-this.by),k=this.k,q=this.debruca(p);
   return {x:this.bx+cos(az)*(50+46*q)*k+sin(t*.0013+s)*13,y:this.by+sin(az)*(30+52*q)*k,z:this.T.alt*(1-.3*q)+sin(t*.0019+s*2)*8+cos(t*.0008+s)*6,az:az+sin(t*.0009+s*3)*.16,pit:.06+min(.42,60/max(90,d))+sin(t*.0015+s)*.05,ab:0};
  }
  /* Leva a cabeça até o alvo; seg é a pressa (quanto maior, mais seco). */
  vai(a,seg,dt,boca=16){
   const h=this.h,f=1-exp(-seg*dt);h.x+=(a.x-h.x)*f;h.y+=(a.y-h.y)*f;h.z+=(a.z-h.z)*f;h.az+=volta(a.az-h.az)*(1-exp(-min(16,seg*1.1)*dt));h.pit+=(a.pit-h.pit)*f;h.ab+=((a.ab??0)-h.ab)*(1-exp(-boca*dt));
  }
  /* Golpe seco: do ponto em que estava até o alvo, acelerando. */
  lanca(a,k,curva=0){const o=this.de0||=({...this.h}),h=this.h;h.x=mist(o.x,a.x,k);h.y=mist(o.y,a.y,k);h.z=mist(o.z,a.z,k)+sin(k*PI)*curva;h.az=o.az+volta(a.az-o.az)*min(1,k*1.6);h.pit=mist(o.pit,a.pit,k)}
  treme(n,t){this.h.x+=sin(t*.09)*n;this.h.z+=sin(t*.117+1)*n*.6}

  passo(dt,t){
   const ms=dt*1000,l=herois(),p=l.reduce((m,q)=>!m||hypot(q.x-this.bx,q.y-this.by)<hypot(m.x-this.bx,m.y-this.by)?q:m,null)||player;
   this.ms+=ms;this.dor=max(0,(this.dor||0)-ms);this.dorCd=max(0,(this.dorCd||0)-ms);this.h.olho=this.dor>0?'dor':null;this.p.bojo=-1;this.p.afunda=this.est==='nasce'&&this.ms<620||this.est==='morre'&&this.ms>690;
   if(!['bote','martela','traga'].includes(this.est))this.de0=null;
   const alvoSolto=this.baixa?1:this.est==='morre'?.6:0;this.solto+=(alvoSolto-this.solto)*(1-exp(-7*dt));
   const f=this['e_'+this.est];if(f)f.call(this,dt,ms,t,p,l);
   if(this.est!=='espera'&&this.est!=='morta')this.p.passo(dt,this.h,t,this.solto);
  }
  sente(a){if(a<this.maxHp*.03||this.est!=='livre'||this.dorCd>0)return;this.dorCd=1500;this.dor=260;const f=cos(this.h.az)>0?-1:1;this.p.v[1][0]+=f*240;this.p.v[0][0]+=f*150;this.p.v[1][2]+=180}
  /* ── Entrada, descanso e queda ── */
  e_espera(dt,ms){
   const b=g.MXNavio?.estado().buracos.find(q=>q.i===this.buraco);
   if((!g.MXNavio||g.MXWorld?.arena!=='ship'||b?.fase==='aberto')&&this.ms>0){
    this.troca('nasce');this.p.assenta(this.h);g.MXNavio?.jato(this.bx,this.by,{alto:this.rei?210:160});espirra(this.bx,this.by,this.rei?34:22,this.rei?120:90);triggerScreenShake(this.rei?14:9,500);som('rupture');
   }else if(b?.fase!=='aberto')this.ms=min(this.ms,-(this.rei?760:this.i*340));
  }
  e_nasce(dt,ms,t,p){
   const r=this.repouso(t,p),k=u01(this.ms/780),e=1-(1-k)**3,m=this.ms;
   // Sobe reta, passa do ponto, urra e assenta.
   this.vai({...r,x:this.bx+cos(r.az)*16,y:this.by+4,z:mist(-120,this.T.alt+46,e),pit:m<900?-.62:r.pit,ab:m>420&&m<1500?1:0},m<900?16:7,dt);
   if(m>560&&m<1450){this.treme(2.4,t);if(!this.fez){this.fez=true;triggerScreenShake(this.rei?10:6,620);if(this.rei)som('rupture')}}
   if(m>1650)this.troca('livre');
  }
  e_livre(dt,ms,t,p){
   const r=this.repouso(t,p),b=sin(t*.0011+this.semente*4);if(b>.86)r.ab=.42; // bufa de vez em quando
   if(this.dor>0){r.x-=cos(r.az)*24;r.pit-=.3;r.z+=10}
   this.vai(r,this.dor>0?14:5.5,dt,9);this.pronta-=ms*((this.alvo||this.dono).slowed?.6:1);
   if(this.ordem&&(this.ordem-=ms)<=0){this.ordem=0;return this.ataca('bote',p,this.vez)}
   if(this.pronta<=0&&this.dono.podeAtacar(this))this.escolhe(p);
  }
  derruba(e){
   this.ordem=0;this.seq=0;
   const m=mundo(),s=this.bx<m.w/2-40?1:this.bx>m.w/2+40?-1:(Math.random()<.5?-1:1);
   this.queda=dentro(this.bx+s*(this.rei?138:120),this.by+(this.rei?96:62),64);this.quedaAz=s>0?.12:PI-.12;this.troca(e);
   spawnLevelUpNotice(this.bx,this.by-110,this.rei?'ACABE COM ELA · CANHÃO!':'CABEÇA NO CHÃO · CANHÃO!',0);som('rupture');espirra(this.hx,this.hy+30,12,60,['#7d1424','#c23b45','#3aa898']);
  }
  e_caida(dt,ms,t){
   // Tomba de lado, quica uma vez e fica atordoada no convés.
   const o=this.queda,m=this.ms,k=u01(m/460),d=this.de,z=this.rei?34:27,q=m>460&&m<760?sin((m-460)/300*PI)*20:0,h=this.h;
   h.x=mist(d.x,o.x,suave(k));h.y=mist(d.y,o.y,suave(k));h.z=mist(d.z,z,k*k*k)+q+(k<1?sin(k*PI)*18:0);h.az+=volta(this.quedaAz-h.az)*min(1,dt*9);h.pit=mist(d.pit,.16,k)+(m>760?sin(t*.003)*.035:0);
   h.olho=m>300?'xis':'dor';h.ab=k<1?1:.4;
   if(!this.fez&&k>=1){this.fez=true;triggerScreenShake(this.rei?15:10,380);lascas(o.x,o.y,18,90);spawnParts(o.x,o.y+10,'#a37248',14,84);marcas.push({x:o.x,y:o.y+6,ms:0,r:1.1});som('hit')}
   const lim=this.est==='caida'?CFG.caida:CFG.cambaleia;
   // Nos últimos dois segundos ela já se debate: dá para ver que vai levantar.
   if(m>lim-2000){const n=(m-lim+2000)/2000;h.x+=sin(t*.05)*3*n;h.z+=A(sin(t*.013))*16*n;h.ab=.4+.5*A(sin(t*.013))*n}
   if(m>lim){
    this.hp=R(this.maxHp*(this.est==='caida'?CFG.volta:CFG.piso));if(this.rei)this.dono.hp=this.hp;
    spawnLevelUpNotice(this.bx,this.by-120,'A CABEÇA LEVANTOU DE NOVO',0);this.solta(900);
   }
  }
  e_cambaleia(...a){this.e_caida(...a)}
  e_morre(dt,ms,t){
   // O tiro joga a cabeça para trás; depois o pescoço perde a força e escorrega para o buraco.
   const m=this.ms,h=this.h,q=this.queda||{x:this.bx,y:this.by};h.olho=m<420?'dor':'xis';
   if(m<420){const k=m/420;h.x=q.x+(q.x>this.bx?1:-1)*sin(k*PI)*26;h.y=q.y;h.z=32+sin(k*PI*.8)*96;h.pit=.16-sin(k*PI)*.8;h.ab=1}
   else{const k=u01((m-420)/900),e=suave(k);h.x=mist(q.x,this.bx,e);h.y=mist(q.y,this.by,e);h.z=mist(88,-150,k*k);h.pit=mist(-.3,-.7,k);h.ab=.8;if(k<.9&&F(m/70)!==F((m-ms)/70))espirra(this.bx+rnd(-20,20),this.by+6,2,46)}
   if(m>1380)this.troca('morta');
  }
  solta(extra=0){this.troca('livre');this.ordem=0;this.seq=0;this.pronta=(this.rei?1750:2250)*(this.dono.phase2?.72:1)*rnd(.85,1.2)+extra}
  empurra(h,x,y,n){h.x+=x*n;h.y+=y*n;if(typeof clampCampaignEntity==='function')clampCampaignEntity(h,h.radius)}

  /* ── Escolha do golpe ── */
  escolhe(p){
   const d=hypot(p.x-this.bx,p.y-this.by),n=++this.vez;
   const lista=this.rei?this.dono.phase2?['bote','destrocos','traga','jato','martela','onda','varre','cospe']:['bote','jato','martela','ruge','varre','cospe']:['bote','cospe','martela','varre','bote'];
   let q=lista[n%lista.length];
   if(q==='varre'&&(d>CFG.varre.ate+24||d<60))q='martela';if(q==='martela'&&d>CFG.martela.alcance+90)q='bote';if(q==='bote'&&d>CFG.bote.alcance+60)q=this.rei?'jato':'cospe';
   this.ataca(q,p,n);
  }
  ataca(q,p,n=0){
   if(q==='onda'){if(!onda)this.dono.chamaOnda(p);this.troca('ruge');this.ang=PI/2;this.mar=true;som('windup');return}
   this.mar=false;this.ang=this.angulo(p);this.lado=n%2?1:-1;this.troca(q);this.de0=null;this.tx=p.x;this.ty=p.y;this.seq=q==='bote'&&this.rei&&this.dono.phase2?3:0;
   if(q==='varre'||q==='jato')this.ang=atan2((p.y-this.by)/.78,p.x-this.bx);
   som('windup');
   if(this.rei)spawnLevelUpNotice(this.bx,this.by-190,q==='bote'&&this.seq?'TRÊS BOTES!':AVISO[q],0);
  }
  /* A mira acompanha o herói até travar. */
  mira(p,alcance,minimo=0){const d=hypot(p.x-this.bx,p.y-this.by)||1,k=max(minimo/d,min(1,alcance/d)),o=dentro(this.bx+(p.x-this.bx)*k,this.by+(p.y-this.by)*k);this.tx=o.x;this.ty=o.y;this.ang=atan2(o.y-this.by,o.x-this.bx)}
  recua(q,n=46,alto=34,pit=-.24){const a=this.ang,k=this.k,b=this.debruca({x:this.tx??this.bx,y:this.ty??this.by})*.7;return {x:this.bx-cos(a)*(n*q-46*b)*k,y:this.by-sin(a)*(n*.5*q-52*b)*k,z:this.T.alt*(1-.3*b)+alto*q*(this.rei?.3:1),az:a,pit:mist(.05,pit,q)}}

  /* ── Bote: recua, abre a boca e morde o convés ── */
  e_bote(dt,ms,t,p){
   const b=CFG.bote,arma=this.seq&&this.seq<3?b.arma*.62:b.arma,m=this.ms;
   if(m<arma-b.trava)this.mira(p,b.alcance,70*this.k);
   if(m<arma){const q=u01(m/(arma*.6));this.vai({...this.recua(suave(q)*(m>arma-110?1.35:1)),ab:q>.35?1:.3},13,dt);if(m>arma*.55)this.treme(1.1,t);return}
   const alvo=this.encosta(this.tx,this.ty,this.ang,.74);
   if(m<arma+b.ataca){const k=u01((m-arma)/b.ataca);this.lanca(alvo,k**1.7,26);this.h.ab=k>.86?.3:1;return}
   if(!this.fez){this.fez=true;this.impacto(this.tx,this.ty,b.raio[+this.rei],b.dano[+this.rei]);this.p.v[1][2]-=420;this.p.v[0][2]-=260}
   const preso=b.preso*(this.seq>1?.42:1),x=m-arma-b.ataca;
   if(x<preso){ // sacode o que mordeu
    const n=(1-x/preso);Object.assign(this.h,alvo);this.h.x+=sin(x*.045)*9*n;this.h.pit=.74+sin(x*.03)*.09*n;this.h.ab=0;
    if(F(x/110)!==F((x-ms)/110)&&n>.3)lascas(this.tx,this.ty,3,52);return;
   }
   if(this.seq>1){this.seq--;const s=this.seq;this.troca('bote');this.de0=null;this.seq=s;return}
   this.de0=null;this.vai({...this.recua(.4,30,18,-.1),ab:.2},9,dt);if(x>preso+b.volta)this.solta();
  }
  /* ── Cabeçada: sobe bem alto e desce com o queixo; as tábuas correm em anel ── */
  e_martela(dt,ms,t,p){
   const b=CFG.martela,m=this.ms;if(m<b.arma*.6)this.mira(p,b.alcance,80*this.k);
   if(m<b.arma){
    const q=suave(u01(m/(b.arma*.72))),a=this.ang,d=hypot(this.tx-this.bx,this.ty-this.by);
    this.vai({x:this.bx+cos(a)*d*.42*q,y:this.by+sin(a)*d*.42*q,z:this.T.alt+(this.rei?40:104)*q*this.k,az:a,pit:mist(.05,-.5,q),ab:.2},11,dt);if(m>b.arma*.75)this.treme(1.3,t);return;
   }
   const alvo=this.encosta(this.tx,this.ty,this.ang,.4);alvo.z=max(20,alvo.z-10);
   if(m<b.arma+b.cai){this.lanca(alvo,u01((m-b.arma)/b.cai)**2.1);this.h.ab=0;return}
   if(!this.fez){
    this.fez=true;this.impacto(this.tx,this.ty,b.raio[+this.rei],b.dano[+this.rei]);triggerScreenShake(this.rei?16:11,420);this.p.v[1][2]-=560;this.p.v[0][2]-=300;
    aneis.push({x:this.tx,y:this.ty,ms:0,ate:b.anel[+this.rei],dono:this.dono,bateu:new Set()});
   }
   const x=m-b.arma-b.cai;
   if(x<b.preso){const q=max(0,1-x/180);Object.assign(this.h,alvo);this.h.z+=sin(u01(x/180)*PI)*16;this.h.ab=.12*q;return}
   this.de0=null;this.vai({...this.recua(.3),ab:.2},8,dt);if(x>b.preso+b.volta)this.solta();
  }
  /* ── Varrida: a cabeça raspa o convés de um lado ao outro ── */
  e_varre(dt,ms,t,p,l){
   const v=CFG.varre,m=this.ms,s=this.lado,k=m<v.arma?0:u01((m-v.arma)/v.gira),a=this.ang+s*v.meio*(suave(k)*2-1),r=(v.de+v.ate)/2+20;
   const x=this.bx+cos(a)*r,y=this.by+sin(a)*r*.78,o=this.encosta(x,y,a+s*.85,.34);o.ab=.62;
   if(m<v.arma){const q=suave(u01(m/(v.arma*.75)));this.vai({...o,z:o.z+64*(1-q),x:o.x-(-sin(a)*s)*26*q},10,dt);if(m>v.arma*.7)this.treme(1.2,t);return}
   if(m<v.arma+v.gira){
    Object.assign(this.h,{x:o.x,y:o.y,z:o.z,pit:.34+sin(m*.04)*.05,ab:.7});this.h.az+=volta(o.az-this.h.az)*min(1,dt*22);
    if(!this.fez){this.fez=true;this.bateu=new Set();som('hit');triggerScreenShake(8,420)}
    if(F(m/34)!==F((m-ms)/34)){lascas(x,y,3,60);espirra(x,y,2,54);marcas.push({x:x+rnd(-8,8),y:y+rnd(-5,5),ms:0,r:.55})}
    for(const h of l)if(!this.bateu.has(h)&&g.MXSinais.noLeque(h,this.bx,this.by,a-s*.14,.25,v.de,v.ate)){this.bateu.add(h);danoChefe(this.dono,h,this.dono.damage*v.dano[+this.rei]);this.empurra(h,-sin(a)*s,cos(a)*s,48)}
    return;
   }
   this.vai({...this.recua(.2),ab:.2},7,dt);if(m>v.arma+v.gira+v.volta)this.solta();
  }
  /* ── Cuspe: o bojo sobe pelo pescoço e sai pela boca ── */
  e_cospe(dt,ms,t,p,l){
   const q=CFG.cospe,n=this.rei?6:3,m=this.ms,r=this.repouso(t,p);
   if(m<q.arma){const k=u01(m/q.arma);this.tx=p.x;this.ty=p.y;this.p.bojo=k;this.vai({...this.recua(suave(k),26,22,-.5),ab:k>.8?.5:0},10,dt);this.treme(.8,t);return}
   this.vai({...r,x:r.x+cos(r.az)*34,z:r.z-14,pit:-.1,ab:1},20,dt,30);
   if(!this.fez){
    this.fez=true;som('rupture');const v=arte().vista(this.h.az,this.h.pit),[ox,oy]=arte().boca(this.tipo,v);
    for(let i=0;i<n;i++){const h=l[i%l.length]||p,a=i*2.4+t,d=i?46+i*17:0,o=dentro(h.x+cos(a)*d,h.y+sin(a)*d*.75);cuspes.push({ox:this.hx+ox,oy:this.hy+oy,x:o.x,y:o.y,ms:-i*95,dur:q.voo,dono:this.dono})}
   }
   if(m>q.arma+q.fim)this.solta();
  }
  /* ── Rugido: vento que empurra ── */
  e_ruge(dt,ms,t,p,l){
   const r=CFG.ruge,m=this.ms;if(!this.mar&&m<r.arma*.6){this.ang=this.angulo(p);this.tx=p.x;this.ty=p.y}const a=this.ang;
   if(m<r.arma){this.vai({...this.recua(suave(u01(m/(r.arma*.7))),50,30,-.45),ab:.3},9,dt);return}
   if(m<r.arma+r.sopra){
    this.vai({x:this.bx+cos(a)*86,y:this.by+sin(a)*52,z:this.T.alt-26,az:a,pit:.12,ab:1},14,dt,30);this.treme(2.6,t);
    if(!this.fez){this.fez=true;triggerScreenShake(12,900);som('rupture')}
    if(F(m/60)!==F((m-ms)/60)){const v=this.h.vista||arte().vista(a,.1),[ox,oy]=arte().boca(this.tipo,v),d=rnd(60,240);gotas.push({x:this.hx+ox,y:this.hy+oy+20,dx:cos(a+rnd(-.4,.4))*d,dy:sin(a)*d*.7+60,h:16,ms:0,dur:rnd(300,520),s:3,q:'#d8fff0'})}
    for(const h of l)if(g.MXSinais.noLeque(h,this.bx,this.by,a,r.meio,0,r.raio)){this.empurra(h,cos(a),sin(a),r.forca*dt);danoChefe(this.dono,h,this.dono.damage*.22*dt,true)}
    return;
   }
   this.vai({...this.repouso(t,p)},6,dt);if(m>r.arma+r.sopra+360)this.solta();
  }
  /* ── Tragada: puxa todo mundo para a boca e fecha ── */
  e_traga(dt,ms,t,p,l){
   const c=CFG.traga,m=this.ms,fim=c.arma+c.puxa;if(m<c.arma*.5)this.mira({x:this.bx+cos(this.angulo(p))*150,y:this.by+sin(this.angulo(p))*150},150,150);
   const a=this.ang;
   if(m<fim){
    const k=u01(m/c.arma);this.vai({x:this.bx+cos(a)*34*k,y:this.by+sin(a)*24*k,z:mist(this.T.alt,118,k),az:a,pit:.3*k,ab:m<c.arma?.36:1},8,dt);
    if(m>c.arma){
     this.treme(1.8,t);this.p.bojo=1-((t*.0016)%1);if(!this.fez){this.fez=true;som('rupture');triggerScreenShake(6,c.puxa)}
     for(const h of l){const dx=this.tx-h.x,dy=this.ty-h.y,d=hypot(dx,dy)||1;if(d>14)this.empurra(h,dx/d,dy/d,min(d,c.forca*dt*(1.1-min(.5,d/1100))))}
    }
    return;
   }
   const alvo=this.encosta(this.tx,this.ty,a,.6);
   if(m<fim+c.bote){this.lanca(alvo,u01((m-fim)/c.bote)**1.6);this.h.ab=1;this.mordeu=false;return}
   if(!this.mordeu){this.mordeu=true;this.impacto(this.tx,this.ty,c.raio,c.dano);this.p.v[1][2]-=420}
   const x=m-fim-c.bote;if(x<c.preso){Object.assign(this.h,alvo);this.h.ab=0;return}
   this.de0=null;this.vai({...this.recua(.3),ab:0},8,dt);if(x>c.preso+c.volta)this.solta();
  }
  /* ── Jato: água sob pressão girando pelo convés ── */
  fimDoJato(a){const b=mundo();let d=560;for(const [n,v,o] of [[cos(a),this.bx,cos(a)>0?b.r+20:b.l-20],[sin(a)*.78,this.by,sin(a)>0?b.b+10:b.t-6]])if(A(n)>.01)d=min(d,(o-v)/n);return {x:this.bx+cos(a)*d,y:this.by+sin(a)*.78*d,d}}
  e_jato(dt,ms,t,p,l){
   const c=CFG.jato,m=this.ms,s=this.lado;if(m<c.arma*.35)this.mirado=atan2((p.y-this.by)/.78,p.x-this.bx);
   const k=u01((m-c.arma)/c.gira),a=this.mirado-s*c.arco*.5+s*c.arco*k;this.ang=a;
   const o={x:this.bx+cos(a)*52,y:this.by+sin(a)*34,z:96,az:a,pit:.26,ab:m<c.arma?.36:1};
   if(m<c.arma){const q=suave(u01(m/(c.arma*.8)));this.p.bojo=u01(m/c.arma);this.vai({...o,z:mist(this.T.alt+26,o.z,q),pit:mist(-.4,.26,q)},8,dt);this.treme(.9,t);return}
   if(m<c.arma+c.gira){
    this.vai(o,18,dt,30);this.treme(1.6,t);this.p.bojo=(t*.004)%1;
    if(!this.fez){this.fez=true;som('rupture');triggerScreenShake(7,c.gira);this.tique=new Map()}
    const e=this.fimDoJato(a),bo=this.saidaDoJato(),an=atan2(e.y-this.by,e.x-this.bx),de=56;
    if(F(m/45)!==F((m-ms)/45)){espirra(e.x,e.y,4,46);const q=rnd(.3,.95);espirra(mist(bo.x,e.x,q),mist(this.by+sin(an)*de,e.y,q),2,26)}
    for(const h of l)if(!((this.tique.get(h)||0)>m)&&g.MXSinais.naFaixa(h,this.bx+cos(an)*de,this.by+sin(an)*de,an,hypot(e.x-this.bx,e.y-this.by)-de,c.larg)){this.tique.set(h,m+c.cada);danoChefe(this.dono,h,this.dono.damage*c.dano);this.empurra(h,cos(an),sin(an),18)}
    return;
   }
   this.vai(this.repouso(t,p),6,dt);if(m>c.arma+c.gira+c.volta)this.solta();
  }
  saidaDoJato(){const v=this.h.vista||arte().vista(this.h.az,this.h.pit),[ox,oy]=arte().boca(this.tipo,v);return {x:this.hx+ox*.9,y:this.hy+oy*.9}}
  /* ── Destroços: o urro derruba o que sobrou dos mastros ── */
  e_destrocos(dt,ms,t,p,l){
   const c=CFG.destrocos,m=this.ms;
   const q=this.debruca(p);
   this.vai({x:this.bx+cos(this.ang)*10,y:this.by+6+q*34,z:this.T.alt*(1-.36*q)+(m<c.arma?-20:44),az:this.ang,pit:m<c.arma?.3:-.7,ab:m<c.arma?0:1},m<c.arma?8:15,dt);
   if(m>=c.arma&&m<c.arma+c.berra){
    this.treme(3,t);
    if(!this.fez){
     this.fez=true;som('rupture');triggerScreenShake(14,c.berra);
     for(let i=0;i<9;i++){const h=l[i%max(1,l.length)]||p,q=i%3===0?dentro(h.x+rnd(-24,24),h.y+rnd(-18,18)):dentro(h.x+rnd(-260,260),h.y+rnd(-170,170));quedas.push({x:q.x,y:q.y,ms:-i*230-120,tipo:i%4,vira:rnd(0,4),dono:this.dono})}
    }
   }
   if(m>c.arma+c.berra+c.volta)this.solta(500);
  }

  impacto(x,y,r,dano){
   triggerScreenShake(this.rei?11:7,260);som('hit');spawnParts(x,y,'#a37248',12,88);lascas(x,y,14,96);espirra(x,y,10,70);marcas.push({x,y,ms:0,r:r/46});
   if(this.rei&&typeof BossModifierSystem!=='undefined')BossModifierSystem.golpeForte(this.dono,x,y,this.dono.damage);
   for(const h of herois())if(g.MXSinais.noElipse(h,x,y,r,r*.72))danoChefe(this.dono,h,this.dono.damage*dano);
  }
  /* Ponto em que os golpes acertam: na base do pescoço ou onde a cabeça encosta no convés. */
  get noChao(){
   const m=this.ms,b=CFG.bote,q=CFG.martela,v=CFG.varre,j=CFG.traga,arma=this.seq&&this.seq<3?b.arma*.62:b.arma;
   return this.baixa||this.est==='bote'&&m>arma+b.ataca*.5&&m<arma+b.ataca+b.preso||this.est==='martela'&&m>q.arma+q.cai*.5&&m<q.arma+q.cai+q.preso
    ||this.est==='varre'&&m>v.arma&&m<v.arma+v.gira||this.est==='traga'&&m>j.arma+j.puxa+j.bote*.5&&m<j.arma+j.puxa+j.bote+j.preso;
  }
  corpo(){return this.noChao?{x:this.hx,y:this.h.y+6}:{x:this.bx,y:this.by+10}}

  /* ── Desenho ── */
  desenhar(c,t){
   if(this.est==='espera'||this.est==='morta')return;
   const f=q=>{arte().desenhar(q,this.p,this.h,t)};
   // O chefe guarda os efeitos da cabeça maior; as outras guardam os próprios.
   const e=this.rei?this.dono:this.alvo;
   if(g.MXBodyFx&&e){const n=this.T.n,m=max(A(this.hx-e.x),A(this.bx-e.x))+n+30;g.MXBodyFx.paint(e,c,t,f,{lado:m,cima:max(e.y-this.hy,e.y-this.by,120)+n+20,baixo:max(this.hy-e.y,this.by-e.y,0)+n,pe:20})}else f(c);
   arte().espuma(c,this.p,t);
   if(this.est==='jato')this.pintaJato(c,t);
   if(this.baixa){
    const lim=this.est==='caida'?CFG.caida:CFG.cambaleia,k=1-this.ms/lim,y=this.topo-8;
    box(c,this.hx-35,y,70,8,'#081222');box(c,this.hx-33,y+2,R(66*k),4,k<.35&&F(t/120)%2?'#ffb0a0':'#ffce5a');
    for(let i=0;i<4;i++){const a=t*.004+i*PI/2;g.MXPixelFx?.star(c,this.hx+cos(a)*40*this.k,y+22+sin(a)*9,9,.3,'#ffe27a','#fffbe0')}
   }
  }
  pintaJato(c,t){
   const q=CFG.jato,m=this.ms-q.arma;if(m<0||m>q.gira)return;
   const s=this.saidaDoJato(),e=this.fimDoJato(this.ang),k=u01(m/140),fx=mist(s.x,e.x,k),fy=mist(s.y,e.y,k),d=hypot(fx-s.x,fy-s.y)||1,ux=(fx-s.x)/d,uy=(fy-s.y)/d,fim=u01((q.gira-m)/160);
   // Núcleo claro, corpo azul e fiapos que escapam: tudo em blocos, com ondas correndo.
   for(const [larg,cor] of [[1.35,'#0d4a55'],[1.05,'#1f8f96'],[.72,'#6fd8cc'],[.36,'#eafff8']])for(let i=0;i<d;i+=4){
    const u=i/d,l=(8+15*u**.7)*larg*fim+(sin(i*.11-t*.05)+sin(i*.27-t*.083)*.8)*2.4*larg,x=s.x+ux*i,y=s.y+uy*i;c.fillStyle=cor;
    if(A(ux)>A(uy))c.fillRect(R(x/2)*2,R((y-l)/2)*2,4,max(2,R(l)*2));else c.fillRect(R((x-l)/2)*2,R(y/2)*2,max(2,R(l)*2),4);
   }
   for(let i=0;i<34;i++){const u=(t*.0035+i*.137)%1,l=(14+20*u)*(i&1?1:-1)*(1+sin(i*3.7)*.3),x=s.x+ux*d*u,y=s.y+uy*d*u;box(c,x-uy*l,y+ux*l,3+i%3*2,2,i%3?'#9fe8d4':'#ffffff')}
   for(let i=0;i<16;i++){const a=i*.393+t*.004,u=(t*.004+i*.21)%1;box(c,fx+cos(a)*(8+u*30)-3,fy+sin(a)*(5+u*16)-sin(u*PI)*18,7-R(u*4),4,i%2?'#d8fff0':'#7fc7ae')}
  }
  avisos(c,t){
   const S=g.MXSinais,m=this.ms;
   if(this.est==='bote'){const b=CFG.bote,arma=this.seq&&this.seq<3?b.arma*.62:b.arma,r=b.raio[+this.rei];if(m>0&&m<arma)S.elipse(c,this.tx,this.ty,r,r*.72,u01(m/arma))}
   else if(this.est==='martela'&&m<CFG.martela.arma+CFG.martela.cai){const b=CFG.martela,r=b.raio[+this.rei],k=u01(m/b.arma);S.elipse(c,this.tx,this.ty,r,r*.72,k);c.save();c.globalAlpha=.25+.25*k;const f=b.anel[+this.rei];for(let i=0;i<40;i++){const a=i*PI/20+t*.0004;box(c,this.tx+cos(a)*f-3,this.ty+sin(a)*f*.72-1,7,3,'#ffb27a')}c.restore()}
   else if(this.est==='varre'&&m<CFG.varre.arma)S.leque(c,this.bx,this.by,this.ang,CFG.varre.meio,CFG.varre.de,CFG.varre.ate,m/CFG.varre.arma);
   else if(this.est==='traga'&&m<CFG.traga.arma+CFG.traga.puxa){
    const q=CFG.traga,k=u01(m/(q.arma+q.puxa)),r=q.raio;S.elipse(c,this.tx,this.ty,r,r*.72,k);
    if(m>q.arma){c.save();for(let i=0;i<46;i++){const u=(m*.0014+i*.173)%1,a=i*2.4,d=(1-u)*(150+(i*53)%230)+r*.6,x=this.tx+cos(a+u*.9)*d,y=this.ty+sin(a+u*.9)*d*.72;c.globalAlpha=.65*sin(u*PI);const L=6+i%4*4;for(let j=0;j<L;j+=5)box(c,x+cos(a+u*.9)*j,y+sin(a+u*.9)*j*.72,5,2,i%3?'#bdf5e2':'#ffffff')}c.restore()}
   }
   else if(this.est==='jato'&&m<CFG.jato.arma){
    // Mostra onde o jato começa e para que lado ele vai girar.
    const q=CFG.jato,k=u01(m/q.arma),s=this.lado,a0=this.mirado-s*q.arco*.5,e=this.fimDoJato(a0),an=atan2(e.y-this.by,e.x-this.bx);
    S.faixa(c,this.bx+cos(an)*52,this.by+sin(an)*52,an,max(40,hypot(e.x-this.bx,e.y-this.by)-52),q.larg+3,k);
    c.save();for(let i=1;i<9;i++){const a=a0+s*q.arco*i/8,f=(t*.004-i*.35)%1;c.globalAlpha=.2+.6*max(0,sin((f<0?f+1:f)*PI))*k;for(const d of [110,190,280]){const x=this.bx+cos(a)*d,y=this.by+sin(a)*d*.78,tx=-sin(a)*s,ty=cos(a)*s*.78;for(let j=0;j<4;j++){box(c,x-tx*j*4-ty*j*3,y-ty*j*4+tx*j*3,4,3,'#ff9a6b');box(c,x-tx*j*4+ty*j*3,y-ty*j*4-tx*j*3,4,3,'#ff9a6b')}}}c.restore();
   }
   else if(this.est==='ruge'&&!this.mar||this.est==='ruge'&&m>CFG.ruge.arma){
    const r=CFG.ruge;if(m<r.arma)S.leque(c,this.bx,this.by,this.ang,r.meio,30,r.raio,m/r.arma);
    else if(m<r.arma+r.sopra){
     // Ondas de som em arco, que se abrem para longe da boca.
     const n=m-r.arma,b=this.saidaDoJato();c.save();
     for(let w=0;w<6;w++){const u=(n*.0011+w/6)%1,d=50+u*r.raio,q=max(6,R(d*r.meio/9));c.globalAlpha=.75*sin(u*PI);for(let i=-q;i<=q;i++){if((i+w)%4===0)continue;const a=this.ang+i/q*r.meio*.95,ox=mist(b.x,this.bx,u),oy=mist(b.y+30,this.by,u);box(c,ox+cos(a)*d-3,oy+sin(a)*d*.78-1,7,w%2?2:4,w%2?'#bdf5e2':'#ffffff')}}
     c.restore();
    }
   }
  }
 }

 class BossHydra{
  constructor(wave){
   const {w}=mundo();this.x=w/2;this.y=300;this.wave=wave;this.hp=this.maxHp=3100+wave*185;this.speed=0;this.damage=42+wave*3.1;this.radius=46;
   this.xpVal=260+wave*32;this.dead=false;this.type='boss_hydra';this.flashTimer=0;this.scale=2.2;this.phase=0;this.facing=1;this.facingY=1;this.dir='down';this.phase2=false;this.moveDx=0;this.moveDy=1;
   // Presa ao rombo: nada do lado de fora pode arrastar ou teleportar este corpo.
   this.diveState='diving';ultima=this;
  }
  nascer(){
   limpa();
   this.cab=new Cabeca(this,true,0);this.lat=[0,1].map(i=>{
    const c=new Cabeca(this,false,i),d=this;c.hp=c.maxHp=R(this.maxHp*.3);
    // Alvo de combate com a mesma forma dos objetos da campanha.
    c.alvo={kind:'hydra_head',type:'hydra_head',label:'Cabeça da hidra',objectiveTarget:true,noNecroRewards:true,damageable:true,autoTarget:true,radius:38,x:c.bx,y:c.by+10,wave:this.wave,xpVal:0,speed:0,damage:0,isElite:true,
     get hp(){return c.hp},set hp(v){c.hp=v},get maxHp(){return c.maxHp},set maxHp(v){c.maxHp=v},get dead(){return !c.acessivel||d.dead},set dead(v){},
     takeDmg(a){
      if(!c.acessivel||d.dead)return 0;if(c.noChao)a*=1.25;
      c.hp-=a;this.flashTimer=110;c.sente(a);spawnParts(this.x,this.y-24,'#55a04e',4,40);if(c.hp<=0){c.hp=0;c.derruba('caida')}return a;
     }};
    return c;
   });
   this.x=this.cab.bx;this.y=this.cab.by+10;this.cruza=CFG.dupla.pausa;
   // Só agora: os canhões miram nas cabeças no mesmo instante em que são montados.
   this.nasceu=true;
   if(g.MXNavio&&g.MXWorld?.arena==='ship'){
    // Fora da campanha (Modo Chefão) é a própria hidra quem chama os canhões.
    if(g.MXNavio.estado().modo!=='hydra'&&typeof campaignObjectives!=='undefined')campaignObjectives.startSupport?.('hydra');
    g.MXNavio.abrirTodos(true);
   }
  }
  get cabecas(){return this.nasceu?[this.cab,...this.lat]:[]}
  get escudo(){return this.nasceu&&this.lat.some(c=>c.viva)}
  podeAtacar(c){
   if(c.ordem)return false;
   const agora=this.cabecas.filter(o=>o!==c&&!['livre','espera','nasce','caida','cambaleia','morre','morta'].includes(o.est));
   // Tragada e jato já ocupam o convés inteiro: ninguém ataca junto.
   if(agora.some(o=>['traga','jato'].includes(o.est)))return false;
   // Nunca as três ao mesmo tempo, e os avisos não começam juntos.
   return agora.length<(this.phase2?2:1)+(this.escudo&&this.hp<this.maxHp*.75?1:0)&&agora.length<2&&agora.every(o=>o.ms>520);
  }
  /* Bote cruzado: as duas menores mordem uma depois da outra, vindas dos dois lados. */
  cruzada(ms){
   if((this.cruza-=ms)>0||!this.lat.every(c=>c.est==='livre')||this.cab.est!=='livre')return;
   this.cruza=CFG.dupla.pausa*rnd(.9,1.3);const i=Math.random()<.5?0:1;this.lat[i].ordem=1;this.lat[1-i].ordem=CFG.dupla.atraso;
   const b=mundo();spawnLevelUpNotice(b.w/2,(b.t||200)+60,'BOTE CRUZADO!',0);
  }
  chamaOnda(p){
   const b=mundo(),de=Math.random()<.5?1:-1,meio=p.y,o=max(b.t+90,min(b.b-90,meio+(Math.random()<.5?-1:1)*rnd(110,190)));
   onda={ms:0,de,x:de>0?b.l-40:b.r+40,vaos:[o,o>(b.t+b.b)/2?max(b.t+60,o-250):min(b.b-60,o+250)],bateu:new Set()};spawnLevelUpNotice(b.w/2,b.t+60,'ONDA NO CONVÉS · ACHE A BRECHA!',0);
  }
  update(dt,px,py){
   if(!this.nasceu)this.nascer();
   if(this.fim){pagarAmeacaDoChefe(this);this.dead=true;this._dropLoot();return}
   if(this.hp<=0||this.hp<=1&&!this.cab.baixa){this.hp=1;if(!this.cab.baixa&&this.cab.est!=='espera'&&this.cab.est!=='nasce'){if(this.escudo)this.hp=R(this.maxHp*CFG.piso);else this.cab.derruba('cambaleia')}}
   if(g.MXKraken?.efeitos(this,dt))return;
   if(!this.phase2&&!this.cab.baixa&&(this.hp<this.maxHp*.5||!this.escudo)){
    this.phase2=true;this._furia=true;triggerScreenShake(14,700);spawnLevelUpNotice(this.x,this.y-200,'A HIDRA ENLOUQUECEU',0);
   }
   const t=(this._t=(this._t||0)+dt*1000);this.cruzada(dt*1000);
   for(const c of this.cabecas){if(c.rei){c.hp=this.hp;c.maxHp=this.maxHp}
    if(!c.alvo||!g.MXKraken?.efeitos(c.alvo,dt))c.passo(dt,t);if(c.alvo)Object.assign(c.alvo,c.corpo())}
   const o=this.cab.corpo(),h=this.cab.h,s=cos(h.az);this.x=o.x;this.y=o.y;this.facing=s<0?-1:1;this.dir=A(s)<.42?(sin(h.az)<0?'up':'down'):s<0?'left':'right';this.moveDx=px-this.x;this.moveDy=py-this.y;
  }
  takeDmg(a){
   const c=this.cab;if(!this.nasceu||c.baixa||c.est==='nasce'||c.est==='espera'||this.fim)return 0;
   if(typeof BossModifierSystem!=='undefined')a=BossModifierSystem.levouDano(this,a);
   if(this.escudo){a*=CFG.escudo;if(!this._avisou){this._avisou=true;spawnLevelUpNotice(this.x,this.y-150,'AS OUTRAS CABEÇAS PROTEGEM ESTA',0)}}
   // Queixo cravado no convés é a brecha para bater.
   else if(c.noChao)a*=1.2;
   const piso=this.escudo?this.maxHp*CFG.piso:0;a=max(0,min(a,this.hp-piso));
   this.hp-=a;this.flashTimer=110;c.sente(a);spawnParts(this.x,this.y-20,'#36a0a0',4,42);return a;
  }
  _dropLoot(){
   const c=this.cab;restos.push({c,ms:0,t:this._t||0});onda=null;cuspes.length=pocas.length=aneis.length=quedas.length=0;g.MXNavio?.jato(c.bx,c.by,{alto:220,dur:1200});
   if(typeof BossModifierSystem!=='undefined')BossModifierSystem.pagarBonus(this.xpVal,this.x,this.y);
   g.MXKraken.espolio(this,'hydra','Hidra dos Afogados','#3aa898',30,null,'derrotada');
  }
  draw(t){
   if(!this.nasceu)return;const c=this.cab;c.desenhar(ctx,this._t||t);if(c.est==='espera')return;
   const topo=min(c.topo,c.by-60);if(!c.baixa)drawHPBar(c.hx,topo,this.hp/this.maxHp,120);
   if(typeof BossHUD!=='undefined')BossHUD.ancorar(this,c.hx,topo-8);
   if(typeof bossHudCobrindo==='undefined'||!bossHudCobrindo){ctx.save();ctx.font='bold 11px Georgia,serif';ctx.textAlign='center';ctx.fillStyle='#9ff0dc';ctx.fillText('HIDRA DOS AFOGADOS',c.hx,topo-10);ctx.restore()}
  }
 }

 const atual=()=>typeof bossMajor!=='undefined'&&bossMajor?.type==='boss_hydra'&&!bossMajor.dead&&bossMajor.nasceu?bossMajor:null;
 const alvoDoCanhao=()=>{const b=atual();return b?(b.cab.baixa?b.cab:b.lat.find(c=>c.est==='caida')):null};
 function acertoDoCanhao(c){
  const b=atual();if(!b||!c?.baixa)return;
  triggerScreenShake(16,520);som('rupture');g.MXPirates?.estouros.push({x:c.hx,y:c.hy+10,ms:0,lado:180});
  spawnParts(c.hx,c.hy,c.rei?'#3aa898':'#55a04e',26,130);spawnParts(c.hx,c.hy,'#c9402a',16,100);espirra(c.hx,c.hy,30,150,['#7d1424','#c23b45',c.rei?'#34908a':'#55a04e']);
  c.troca('morre');
  if(c.rei){b.fim=true;return}
  const faltam=b.lat.filter(o=>o.viva).length;spawnLevelUpNotice(mundo().w/2,mundo().h/2-60,faltam?'UMA CABEÇA A MENOS':'A MAIOR FICOU SEM PROTEÇÃO',0);
 }
 const tira=(l,f)=>{for(let i=l.length-1;i>=0;i--)if(f(l[i]))l.splice(i,1)};
 const raioDoAnel=a=>mist(26,a.ate,1-(1-u01(a.ms/CFG.martela.corre))**1.6);
 function tick(dt){
  const ms=dt*1000;
  for(const q of cuspes){q.ms+=ms;if(!q.fim&&q.ms>=q.dur){q.fim=true;const r=CFG.cospe.raio;spawnParts(q.x,q.y,'#bdf5e2',10,74);espirra(q.x,q.y,7,54);pocas.push({x:q.x,y:q.y,ms:0,r:r*.92,s:q.x%7,dono:q.dono});for(const h of herois())if(g.MXSinais.noElipse(h,q.x,q.y,r,r*.7))danoChefe(q.dono,h,q.dono.damage*CFG.cospe.dano)}}
  tira(cuspes,q=>q.fim);
  for(const p of pocas)p.ms+=ms;while(pocas.length&&pocas[0].ms>CFG.cospe.poca)pocas.shift();
  for(const h of herois()){const p=pocas.find(q=>g.MXSinais.noElipse({x:h.x,y:h.y+12,radius:0},q.x,q.y,q.r,q.r*.62));if(p){h.slowed=true;h.slowTimer=max(h.slowTimer||0,180);danoChefe(p.dono,h,p.dono.damage*.1*dt,true)}}
  // Anel da cabeçada: corre pelo convés e pega cada herói uma vez só.
  for(const a of aneis){
   a.ms+=ms;const r=raioDoAnel(a);if(F(a.ms/50)!==F((a.ms-ms)/50)){const an=rnd(0,PI*2);lascas(a.x+cos(an)*r,a.y+sin(an)*r*.72,2,30)}
   for(const h of herois())if(!a.bateu.has(h)&&g.MXSinais.noAnel(h,a.x,a.y,r,CFG.martela.larg)){a.bateu.add(h);danoChefe(a.dono,h,a.dono.damage*CFG.martela.danoAnel);const d=hypot(h.x-a.x,h.y-a.y)||1;h.x+=(h.x-a.x)/d*26;h.y+=(h.y-a.y)/d*26;if(typeof clampCampaignEntity==='function')clampCampaignEntity(h,h.radius)}
  }
  tira(aneis,a=>a.ms>=CFG.martela.corre);
  for(const q of quedas){
   q.ms+=ms;const c=CFG.destrocos;
   if(!q.fim&&q.ms>=c.aviso){q.fim=true;triggerScreenShake(6,180);som('hit');spawnParts(q.x,q.y,'#a37248',9,78);lascas(q.x,q.y,12,80);marcas.push({x:q.x,y:q.y,ms:0,r:.8});for(const h of herois())if(g.MXSinais.noElipse(h,q.x,q.y,c.raio,c.raio*.7))danoChefe(q.dono,h,q.dono.damage*c.dano)}
  }
  tira(quedas,q=>q.fim);
  for(const m of marcas)m.ms+=ms;tira(marcas,m=>m.ms>2600);
  for(const q of gotas)q.ms+=ms;tira(gotas,q=>q.ms>q.dur);if(gotas.length>260)gotas.splice(0,gotas.length-260);
  if(onda){
   const o=CFG.onda,b=mundo();onda.ms+=ms;
   if(onda.ms>o.arma){
    onda.x+=onda.de*o.vel*dt;if(F(onda.ms/90)!==F((onda.ms-ms)/90))triggerScreenShake(3,110);
    for(const h of herois())if(!onda.bateu.has(h)&&A(h.x-onda.x)<o.larg+h.radius*.5&&!onda.vaos.some(v=>A(h.y-v)<o.vao)){onda.bateu.add(h);const d=ultima;if(d)danoChefe(d,h,d.damage*o.dano);h.x+=onda.de*46;if(typeof clampCampaignEntity==='function')clampCampaignEntity(h,h.radius)}
    if(onda.de>0?onda.x>b.r+60:onda.x<b.l-60)onda=null;
   }
  }
  for(const r of restos){r.ms+=ms;r.c.passo(dt,r.t+r.ms)}while(restos.length&&restos[0].ms>1900)restos.shift();
 }
 /* Tábuas quebradas onde a hidra bateu. */
 function pintaMarca(c,m){
  const k=min(1,(2600-m.ms)/700),r=m.r*30;c.save();c.globalAlpha=k*.9;
  for(let i=0;i<7;i++){const a=i*.9+m.x,d=r*(.25+.55*((i*37%11)/11)),x=m.x+cos(a)*d,y=m.y+sin(a)*d*.6;box(c,x-9*m.r-2,y-3,18*m.r+4,6,'#0a0708')}
  box(c,m.x-r*.6,m.y-r*.24,r*1.2,r*.5,'#0a0708');
  for(let i=0;i<9;i++){const a=i*.698+m.y,d=r*(.62+.4*((i*29%7)/7)),x=m.x+cos(a)*d,y=m.y+sin(a)*d*.62,l=7+i%3*4;box(c,x-l/2,y-2,l,5,'#2c1b14');box(c,x-l/2,y-3,l-1,3,i%2?'#8a5a38':'#6b442c');box(c,x-l/2,y-3,l-3,1,'#c08a58')}
  c.restore();
 }
 /* Pedaços do mastro que despencam: verga quebrada, barril, roldana e caixote. */
 function pintaQueda(c,x,y,q,giro){
  const v=F(giro)&3,m=v&1;
  if(q===1){const im=g.MXShipGround?.imagem('barril_'+v);if(im?.naturalWidth){c.save();c.imageSmoothingEnabled=false;c.drawImage(im,R(x-26),R(y-20),52,40);c.restore();return}}
  if(q===0){for(let i=-5;i<=5;i++){const X=x+(m?i*8:i*(v?5:-5)),Y=y+(m?i*1.5:i*6);box(c,X-7,Y-7,15,14,'#160d0b');box(c,X-5,Y-5,11,10,'#6b442c');box(c,X-5,Y-5,11,4,'#a06c43');if(i===-2||i===3)box(c,X-5,Y-6,4,12,'#d9c79a')}return}
  if(q===2){box(c,x-17,y-17,34,34,'#160d0b');box(c,x-14,y-14,28,28,'#7a4f33');box(c,x-14,y-14,28,6,'#b07c4d');box(c,x-6,y-6,12,12,'#1a2230');box(c,x-3,y-3,6,6,'#9fb3c4');box(c,x+(m?10:-14),y-14,4,28,'#d9c79a');return}
  box(c,x-20,y-18,40,36,'#160d0b');box(c,x-17,y-15,34,30,'#6b442c');for(let i=0;i<3;i++)box(c,x-17,y-15+i*10,34,8,i%2?'#7d5335':'#8f6140');box(c,x-17,y-15,34,2,'#c08a58');box(c,m?x-17:x+11,y-15,6,30,'#a87446');
 }
 function chao(c,t){
  for(const m of marcas)pintaMarca(c,m);
  const vivas=atual()?.cabecas.filter(o=>!['espera','morta'].includes(o.est))||[];
  if(vivas.length)arte().sombra(c,vivas.map(o=>[o.p,o.h]),atual()._t||t);
  for(const p of pocas){
   const k=min(1,p.ms/160,(CFG.cospe.poca-p.ms)/600);c.globalAlpha=.75*k;
   for(let j=-5;j<=5;j++){const w=p.r*(.5+.5*k)*Math.sqrt(1-(j/5.6)**2)+sin(j*1.7+p.s)*4;box(c,p.x-w,p.y+j*3.6,R(w*2),4,A(j)>4?'#5fc7ae':'#1f6d6b')}
   for(let i=0;i<6;i++){const q=(t*.0009+i*.21)%1;c.globalAlpha=.8*k*sin(q*PI);box(c,p.x-p.r*.7+(i*19%(p.r*1.4)),p.y-9+(i*11%18),6,2,'#d8fff0')}
   c.globalAlpha=1;
  }
  for(const q of cuspes)if(q.ms>0)g.MXSinais.elipse(c,q.x,q.y,CFG.cospe.raio,CFG.cospe.raio*.7,q.ms/q.dur);
  for(const q of quedas)if(q.ms>0){const d=CFG.destrocos,k=q.ms/d.aviso;g.MXSinais.elipse(c,q.x,q.y,d.raio,d.raio*.7,k);c.globalAlpha=.2+.45*k;for(let j=-3;j<=3;j++){const l=d.raio*.6*k*(1-(j/4)**2);box(c,q.x-l,q.y+j*4,l*2,4,'#05080f')}c.globalAlpha=1}
  if(onda&&onda.ms<=CFG.onda.arma+700){
   // Brechas seguras acesas e o resto do convés riscado na direção da onda.
   const b=mundo(),k=u01(onda.ms/CFG.onda.arma),f=u01((CFG.onda.arma+700-onda.ms)/400);c.save();
   for(let y=b.t+10;y<b.b;y+=22){const s=onda.vaos.some(v=>A(y-v)<CFG.onda.vao),n=(t*.12+y*3)%60;c.globalAlpha=(s?.6:.38+.3*k)*f;for(let x=b.l+8;x<b.r-20;x+=60){const X=x+(onda.de>0?n:60-n);if(s){box(c,X,y,12,3,'#8ff0e6')}else{box(c,X,y,18,3,'#ff7a5c');box(c,X+(onda.de>0?18:-4),y-2,4,7,'#ff7a5c')}}}
   for(const v of onda.vaos)for(const s of [-1,1]){c.globalAlpha=.9*f;for(let x=b.l;x<b.r;x+=22)box(c,x,v+s*CFG.onda.vao,13,3,'#c9fff6')}
   c.restore();
  }
  const b=atual();if(b)for(const o of b.cabecas)o.avisos(c,t);
 }
 /* Tábuas que saltam em anel: cada uma sobe, gira e cai enquanto o choque passa. */
 function pintaAnel(c,a,frente){
  const k=u01(a.ms/CFG.martela.corre),r=raioDoAnel(a),n=44;c.save();c.globalAlpha=min(1,(1-k)*2.4);
  for(let i=0;i<n;i++){const an=i/n*PI*2,s=sin(an);if((s>=0)!==frente)continue;
   for(let j=0;j<3;j++){const q=r-j*13-(i%3)*3;if(q<14)continue;const h=[15,9,3][j]*(1-k*.6)*(.7+.3*sin(i*2.7)),x=a.x+cos(an)*q,y=a.y+s*q*.72,l=[15,12,8][j];
    box(c,x-l/2,y-h-2,l,8+h*.5,'#1a100d');box(c,x-l/2+1,y-h-1,l-2,4,j?'#7d5335':'#b98350');if(!j&&i%2)box(c,x-2,y-h-7,5,3,'#ffd9a0')}}
  c.restore();
 }
 function ents(c,t){
  const l=[],b=atual();
  if(b)for(const o of b.lat)l.push({y:o.corpo().y,fn(){o.desenhar(c,b._t||t);if(o.acessivel&&o.hp<o.maxHp)drawHPBar(o.hx,o.topo,o.hp/o.maxHp,74)}});
  for(const r of restos)l.push({y:r.c.by+10,fn(){r.c.desenhar(c,r.t+r.ms)}});
  for(const a of aneis){l.push({y:a.y-raioDoAnel(a)*.5,fn(){pintaAnel(c,a,false)}},{y:a.y+raioDoAnel(a)*.6,fn(){pintaAnel(c,a,true)}})}
  if(onda&&onda.ms>CFG.onda.arma){
   const m=mundo(),o=CFG.onda,d=onda.de;
   for(let y=m.t-6;y<m.b+8;y+=14){
    if(onda.vaos.some(v=>A(y-v)<o.vao-4))continue;
    l.push({y:y+8,fn(){
     const s=sin(t*.012+y*.09),h=42+s*7+(y*7%11),x=onda.x+s*5;
     for(let i=0;i<7;i++){const u=i/6;box(c,x-d*(o.larg*(1-u)+u*u*-16)-(d>0?0:20),y-h*u,R(24-u*4),R(h/6)+4,['#0d3a44','#12505a','#1d7a7b','#2f9a92','#4fc2ae','#9fe8d4','#eafff8'][i])}
     box(c,x+d*18-(d>0?0:10),y-h+3,10,5,'#ffffff');if((y/14|0)%2)box(c,x+d*30,y-h*.6+s*8,4,4,'#d8fff0');
    }});
   }
  }
  return l;
 }
 function sobre(c){
  for(const q of cuspes)if(q.ms>0){const k=q.ms/q.dur;for(let i=6;i>=0;i--){const j=max(0,k-i*.035),x=mist(q.ox,q.x,j),y=mist(q.oy,q.y,j)-sin(j*PI)*92,s=i?max(3,10-i):15;box(c,x-s/2,y-s/2,s,s,i?(i%2?'#4fc2ae':'#9fe8d4'):'#1f6d6b');if(!i){box(c,x-5,y-6,8,7,'#79d6b4');box(c,x-4,y-5,3,3,'#eafff8')}}}
  for(const q of quedas)if(q.ms>CFG.destrocos.aviso-520){const k=u01((q.ms-CFG.destrocos.aviso+520)/520);pintaQueda(c,q.x,q.y-10-(1-k*k)*470,q.tipo,q.vira+q.ms*.009)}
  for(const q of gotas)if(q.ms>0){const k=q.ms/q.dur,s=max(2,R(q.s*(1-k*.5)));box(c,q.x+q.dx*k-s/2,q.y+q.dy*k-sin(k*PI)*q.h-s/2,s,s,q.q)}
 }
 function hud(){
  const b=atual();if(!b)return {detail:'Algo muito grande se mexe embaixo do convés.',progress:0};
  const mortas=b.lat.filter(c=>!c.viva).length,q=alvoDoCanhao(),pct=(mortas+(1-b.hp/b.maxHp))/3;
  if(q)return {detail:`Cabeça caída! Canhão agora · ${Math.max(0,Math.ceil(((q.rei?CFG.cambaleia:CFG.caida)-q.ms)/1000))}s`,progress:pct};
  return {detail:mortas<2?`Derrube as menores · ${mortas}/2 · e acabe com elas no canhão`:'A maior está sem defesa. Bata até ela cair!',progress:pct};
 }
 function alvos(){const b=atual();return b?b.lat.filter(c=>c.acessivel).map(c=>c.alvo):[]}
 function limpa(){for(const l of [cuspes,pocas,restos,aneis,quedas,marcas,gotas])l.length=0;onda=null}
 function reset(){limpa();ultima=null}
 g.BossHydra=BossHydra;
 g.MXHidra={CFG,Cabeca,tick,chao,ents,sobre,hud,alvos,alvoDoCanhao,acertoDoCanhao,reset,atual,img:n=>arte().img(n),retrato:(...a)=>arte().retrato(...a),efeitos:{cuspes,pocas,aneis,quedas,marcas,gotas}};
})(globalThis);
