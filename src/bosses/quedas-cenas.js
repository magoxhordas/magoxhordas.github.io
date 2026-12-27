/* As cenas de queda, uma por chefe. Marcos: [segundo, som, timbre, força do tremor]. */
(function(g){
 'use strict';
 const Q=g.MXDerrota,C=Q.cenas,{round:R,floor:F,sin,cos,PI,max,min,abs:A,hypot}=Math;
 const faixa=(k,a,b)=>max(0,min(1,(k-a)/(b-a))),suave=k=>k*k*(3-2*k),mist=(a,b,k)=>a+(b-a)*k;
 /* Cena desenhada quadro a quadro. pe: do centro do chefe até o chão; esc: a mesma escala da luta. */
 const desenhada=(id,dura,pe,esc,marcos,extra={})=>({folhas:[id],dura,marcos,monta:b=>({x:b.x,y:b.y+(typeof pe==='function'?pe(b):pe),esc:typeof esc==='function'?esc(b):esc,vira:Boolean(b.petId&&b.facingLeft)}),
  pinta:(c,o,t)=>Q.quadro(c,id,t,o.x,o.y,o.esc,{vira:o.vira}),...extra});

 C.boss_skel_king=desenhada('skeleton_king',3.12,b=>b.radius*.82+3,b=>b.skingEscala,
  [[0,'queda','pancada',8],[.32,'windup','boss_skel_king',0],[.72,'queda','sopro',0],[1.12,'queda','ossos',0],[1.46,'queda','ossos',9],[1.62,'queda','metal',3],[1.86,'queda','ossos',5],[2.3,'queda','coroa',2],[2.52,'queda','coroa',0]]);
 C.boss_aracne=desenhada('aracne',3.05,34,b=>b.aracneEscala,
  [[0,'queda','pancada',8],[.4,'queda','pata',0],[.62,'queda','pata',2],[.84,'queda','pata',3],[1.4,'rupture','boss_aracne',10],[1.7,'queda','pata',0],[1.9,'queda','pata',0],[2.12,'queda','rasga',4],[2.3,'queda','ninhada',0],[2.55,'queda','ninhada',0]]);
 C.boss_frost=desenhada('frost',3,42,b=>b.golemEscala,
  [[0,'queda','pancada',8],[.26,'windup','boss_frost',0],[.62,'queda','trinca',4],[.8,'queda','trinca',5],[.98,'queda','trinca',7],[1.24,'queda','trinca',7],[1.3,'queda','gelo',5],[1.58,'queda','gelo',13],[1.8,'rupture','boss_frost',9],[2.02,'queda','metal',4]]);
 C.boss_balrog=desenhada('balrog',3.15,29,b=>b.balrogEscala,
  [[0,'queda','pancada',8],[.34,'windup','boss_balrog',4],[.56,'queda','sopro',4],[.84,'queda','sopro',5],[1.08,'queda','sopro',6],[1.32,'queda','estouro',22],[1.5,'rupture','boss_balrog',14],[2.2,'queda','metal',9],[2.62,'queda','sopro',0]],{zoom:1.18,alto:72});
 C.boss_brute=desenhada('brute',3.05,b=>b.radius*.55,b=>b.bruteEscala,
  [[0,'queda','pancada',8],[.4,'queda','pata',0],[.66,'windup','boss_brute',0],[1.12,'queda','bonk',10],[1.68,'queda','pancada',4],[2.34,'rupture','boss_brute',14],[2.5,'queda','pancada',4]]);

 /* ── Mini chefes desenhados quadro a quadro ── */
 // O pé das lanças da Caçadora fica 16 pixels da arte abaixo do ponto em que ela é desenhada.
 C.hunter_spider=desenhada('hunter_spider',3.05,16+16*1.5,1.5,
  [[0,'queda','pancada',7],[.34,'queda','rasga',0],[.62,'queda','pata',0],[.86,'queda','pata',0],[1.12,'queda','sopro',3],[1.66,'queda','trinca',0],[1.86,'queda','trinca',2],[2.1,'queda','pancada',9],[2.14,'queda','ossos',0],[2.52,'queda','ossos',3],[2.6,'queda','pata',0]]);
 C.boss_white_wolf=desenhada('white_wolf',3.24,18+4*2,2,
  [[0,'queda','pancada',8],[.5,'windup','boss_white_wolf',0],[.62,'queda','vento',0],[1.36,'queda','pancada',9],[1.56,'queda','vento',0],[1.96,'queda','alma',0],[2.24,'queda','pata',0],[2.52,'queda','sopro',0],[2.7,'queda','alma',0]],{zoom:1.35,alto:60});

 /* ── As cinco criaturas, só no Modo Chefão: na campanha elas são domadas ── */
 const fera=(id,dura,marcos)=>{C['fera_'+id]=desenhada('fera_'+id,dura,44,2,[[0,'queda','pancada',6],...marcos],{alto:60})};
 fera('ignis',2.8,[[.3,'windup','ignis',0],[.8,'queda','sopro',0],[1.1,'queda','sopro',0],[1.66,'queda','pata',0],[1.96,'queda','pata',0],[2.34,'queda','sopro',0]]);
 fera('zefiro',2.6,[[.3,'windup','zefiro',0],[.62,'queda','vento',0],[1.08,'queda','pancada',6],[1.16,'queda','vento',0]]);
 fera('aurora',2.5,[[.5,'queda','alma',0],[.95,'queda','gelo',0],[1.3,'queda','alma',0]]);
 fera('umbra',2.46,[[.3,'windup','umbra',0],[.7,'queda','sopro',0],[1.55,'queda','coroa',0],[1.72,'queda','coroa',0],[1.89,'queda','coroa',0],[2.14,'queda','agua',0]]);
 fera('aegis',2.7,[[.42,'queda','metal',2],[.7,'queda','metal',0],[1.2,'rupture','aegis',5],[1.44,'queda','coroa',0],[1.8,'queda','trinca',0],[2.16,'queda','coroa',2]]);

 /* ── Ferramentas das cenas feitas com o corpo do próprio chefe ── */
 const rnd=(a,b)=>a+Math.random()*(b-a),box=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),R(w),R(h))};
 const limites=()=>g.MXWorld?.bounds||{l:40,r:(g.MXWorld?.w||W)-40,t:200,b:(g.MXWorld?.h||H)-40};
 const som=(n,timbre)=>g.Audio?.reforged?.(n,timbre),treme=n=>triggerScreenShake(n,120+n*22);
 /* Uma vez só, quando a cena passa daquele instante. */
 const vez=(o,t,q,f)=>{if(t>=q&&!o.feito.has(q)){o.feito.add(q);f()}};
 const base=(x,y,mais)=>({x,y,graos:[],feito:new Set(),...mais});
 /* Grãos soltos: areia, tábua, água e brasa. Abrem, sobem, caem e encolhem. */
 function solta(o,x,y,n,forca,cs,{alto=1,dura=.6}={}){for(let i=0;i<n;i++)o.graos.push({x,y,dx:rnd(-1,1)*forca,dy:rnd(-.5,.6)*forca,h:rnd(.4,1.1)*forca*alto,t:-rnd(0,.06),dura:rnd(.5,1)*dura,s:2+F(rnd(0,3))*2,c:cs[i%cs.length]})}
 function anda(o,dt){let n=0;for(const q of o.graos){q.t+=dt;if(q.t<q.dura)o.graos[n++]=q}o.graos.length=n}
 function pintaGraos(c,o){for(const q of o.graos)if(q.t>0){const k=q.t/q.dura,s=max(2,R(q.s*(1-k*.45)));box(c,q.x+q.dx*k-s/2,q.y+q.dy*k-sin(k*PI)*q.h-s/2,s,s,q.c)}}
 function mancha(c,x,y,rx,ry,alfa,cor='#0c0508'){if(alfa<=0||rx<2)return;c.save();c.globalAlpha*=alfa;for(let j=-ry;j<=ry;j+=4){const l=rx*Math.sqrt(max(0,1-(j/(ry+2))**2));box(c,x-l,y+j,l*2,4,cor)}c.restore()}
 /* Voo com peso, o mesmo das folhas: sobe `alto`, cai em (x1,y1) e quica. */
 function voo(s,{dur,x0,y0,x1,y1,alto,quica=0,rola=0,a1=0}){
  const ra=Math.sqrt(alto),rb=Math.sqrt(max(0,alto+y1-y0)),a=(ra+rb)**2,v=-2*ra*(ra+rb),pulo=quica?.15*Math.sqrt(quica/2):0;
  if(s<dur){const k=max(0,s/dur);return {x:mist(x0,x1,k),y:y0+v*k+a*k*k,ang:a1*.8*k}}
  const u=pulo?min(1,(s-dur)/pulo):1;return {x:x1+rola*(1-(1-u)**2),y:y1-4*quica*u*(1-u),ang:a1*(.8+.2*u),bateu:true};
 }
 Q.util={rnd,box,limites,som,treme,vez,base,solta,anda,pintaGraos,mancha,voo,faixa,suave,mist};
 const AREIA=['#f6d489','#d9a552','#a8722f','#6d451d'],TABUA=['#a37248','#5d4030','#e2b070'],AGUA=['#bdf5e2','#5fc7ae','#eafff8'],TINTA=['#150820','#2a0f3a','#4a1a52','#94346b'];

 /* ── Verme Devorador: ergue-se, urra, tomba e devolve tudo o que engoliu. A areia fica com ele ── */
 const CUSPE=[1.78,1.95,2.11,2.27,2.42,2.7];
 function cabecaDoVerme(o,t){
  const a=suave(faixa(t,0,.32)),env=faixa(t,0,.2)*(1-faixa(t,.86,1.02)),q=faixa(t,1,1.42)**2.1,h=o.h0,L=o.lado,bate=faixa(t,1.42,1.74),cospe=CUSPE.reduce((m,s)=>t>=s&&t<s+.12?1-(t-s)/.12:m,0),some=faixa(t,2.86,3.42)**2;
  const alto=mist(max(h.z,30),156,a)+A(sin(t*9))*10*env;
  return {x:mist(mist(h.x,0,a)+sin(t*12.5)*46*env,L*158,q)-L*cospe*12,y:mist(mist(h.y,6,a),26,q),z:mist(alto,18,q)+sin(bate*PI)*16*(1-bate)+cospe*7-some*96,dx:mist(sin(t*12.5+1)*.3,L,q),dy:mist(.45,.2,q),dz:mist(.75,-.28+cospe*.25,q),ab:t<1.42||cospe>0?1.3:t<1.7?1:.45,some};
 }
 C.boss_sandworm={dura:3.5,zoom:1.2,alto:66,folhas:['engolidos'],enfeite:true,
  marcos:[[0,'queda','pancada',8],[.12,'rupture','boss_sandworm',12],[.62,'windup','boss_sandworm',8]],
  monta(b){
   const l=limites(),x=max(l.l+44,min(l.r-44,b.x)),y=max(l.t+34,min(l.b-60,b.y));let lado=cos(b.ang)<0?-1:1;if(x+lado*250>l.r)lado=-1;if(x+lado*250<l.l)lado=1;
   return base(x,y,{lado,h0:b.semCorpo?{x:0,y:8,z:40}:{...b.cab},jorros:[],itens:[],mx:x+lado*78});
  },
  jorra(o,x,y,esc){o.jorros.push({x,y,esc,t:0});solta(o,x,y,R(14*esc),84*esc,AREIA)},
  passo(o,dt,t){
   anda(o,dt);for(const j of o.jorros)j.t+=dt;const L=o.lado;
   vez(o,t,.04,()=>this.jorra(o,o.x,o.y+8,1.2));vez(o,t,.5,()=>this.jorra(o,o.x-L*20,o.y+10,.8));
   vez(o,t,1.42,()=>{this.jorra(o,o.x+L*158,o.y+30,1.35);this.jorra(o,o.x+L*84,o.y+26,1);treme(16);som('rupture','boss_sandworm');som('queda','pancada')});
   CUSPE.forEach((s,i)=>vez(o,t,s,()=>{
    const h=cabecaDoVerme(o,t),x=o.x+h.x+L*34,y=o.y+h.y-h.z-4,ult=i===5;
    o.itens.push({i:[0,4,1,2,3,5][i],t0:s,dur:ult?.24:.42,x0:x,y0:y,x1:o.x+L*(ult?216:212+i*21-(i===4?34:0)),y1:o.y+[38,14,50,28,60,34][i],alto:ult?8:46+i*5,quica:ult?4:11,rola:L*(ult?2:9),a1:L*(ult?PI*.25:PI*(2+i%3*.5))});
    solta(o,x,y,ult?5:10,ult?22:46,['#6fc422','#2f6b12','#c5ee6a',...AREIA],{alto:.7});som('queda',ult?'pata':i===2||i===3?'metal':i===4?'bonk':'ossos');treme(ult?1:3);
   }));
   vez(o,t,2.9,()=>{som('queda','sopro');this.jorra(o,o.x+L*110,o.y+30,.8)});vez(o,t,3.2,()=>this.jorra(o,o.x+L*150,o.y+34,.7));
   if(t>2.86&&t<3.4&&F(t*22)!==F((t-dt)*22))solta(o,o.x+L*rnd(0,180),o.y+rnd(14,34),3,34,AREIA);
  },
  pinta(c,o,t){
   const s=g.SandwormSprites,h=cabecaDoVerme(o,t),L=o.lado;if(!s?.pronto())return;
   mancha(c,o.x,o.y+12,54,18,.34*(1-h.some),'#120804');if(t<1.44)mancha(c,o.x+h.x,o.y+h.y+12,34,12,.22,'#120804');
   const itens=frente=>{for(const q of o.itens){const v=voo(t-q.t0,q);if((q.y1>o.y+30)!==frente)continue;if(v.bateu)mancha(c,v.x,q.y1+10,16,5,.3,'#120804');Q.quadro(c,'engolidos',(((R(v.ang/(PI/4))%8)+8)%8+q.i*8),v.x,v.y,2)}};
   itens(false);
   const nos=BossSandworm.prototype.pescoco.call(null,h,o.x,o.y);for(const p of nos)p.z-=h.some*78;
   s.corpo(c,nos,{fim:{d:{x:h.dx,y:h.dy,z:h.dz},ab:h.ab}});
   if(h.some<.96){s.areia(c,'gola',t*7.6,o.x,o.y+4,1.05,1-h.some);if(t>1.42)s.areia(c,'gola',t*7.6,o.x+L*146,o.y+34,1.1,1-h.some)}
   itens(true);
   for(const j of o.jorros)if(j.t<.62)s.areia(c,'jorro',j.t/.62*8,j.x,j.y,j.esc,1-max(0,j.t-.42)/.2);
   pintaGraos(c,o);
  }};

 /* ── Hidra dos Afogados: chicoteia, crava o queixo no convés e o casco a puxa de volta. Segura-se pela borda, e escorrega ── */
 function coluna(c,x,y,k,alto){ // a água que sobe pelo rombo
  if(k<=0||k>=1)return;const h=alto*sin(k*PI)**.7,w=42*(1-k*.5);
  for(let i=0;i<h;i+=8){const u=i/h,l=w*(1-u*.35)+sin(i*.21+k*22)*4;box(c,x-l-2,y-i-8,l*2+4,8,'#0d3a44');box(c,x-l,y-i-8,l*2,8,u>.8?'#eafff8':u>.55?'#9fe8d4':'#2f9a92');box(c,x-l*.5+sin(i*.3)*3,y-i-8,l*.6,8,u>.6?'#ffffff':'#79d6c0')}
 }
 C.boss_hydra={dura:3.85,zoom:1.12,alto:84,pode:b=>b.nasceu,
  marcos:[[0,'queda','pancada',9],[.1,'queda','estouro',14],[.52,'rupture','boss_hydra',12],[.95,'windup','boss_hydra',6]],
  monta(b){
   const h=b.cab,l=limites(),L=h.bx+230>l.r?-1:h.bx-230<l.l?1:h.h.x<h.bx?-1:1;h.est='adeus';h.ms=0;h.p.bojo=-1;
   return base(h.bx,h.by,{c:h,lado:L,h0:{...h.h},fundo:max(l.t+60,min(l.b-30,h.by+92)),mx:h.bx+L*46});
  },
  passo(o,dt,t){
   anda(o,dt);const {c,h0,lado:L}=o,h=c.h,bx=c.bx,by=c.by,X=bx+L*158,Y=o.fundo,az=L>0?.22:PI-.22,gira=(a,f)=>{let d=a-h.az;while(d>PI)d-=PI*2;while(d<-PI)d+=PI*2;h.az+=d*min(1,dt*f)};
   h.olho=t<1.6?'dor':'xis';c.p.afunda=t>3.12;let solto=0;
   if(t<.5){const k=suave(t/.5);h.x=mist(h0.x,bx-L*84,k);h.y=mist(h0.y,by-4,k);h.z=mist(h0.z,c.T.alt+16,k)+sin(k*PI)*26;h.pit=mist(h0.pit,-.85,k);h.ab=1;gira(az,7)}
   else if(t<1.3){const s=t-.5,e=min(1,s/.12)*(1-faixa(t,1.18,1.3)*.4);h.x=mist(bx-L*84,bx,faixa(t,.5,.66))+sin(s*11.5)*64*e;h.y=by+2+cos(s*8)*8;h.z=c.T.alt+22+cos(s*17)*13*e;h.pit=-.6+sin(s*23)*.12;h.ab=.75+.25*sin(s*31);gira(az+sin(s*11.5)*.5,12);if(F(t*18)!==F((t-dt)*18))solta(o,h.x+L*40,h.y-h.z,3,52,AGUA)}
   else if(t<1.6){const k=faixa(t,1.3,1.58)**2;h.x=mist(bx+sin(.8*11.5)*38,X,k);h.y=mist(by,Y,k);h.z=mist(c.T.alt+24,34,k)+sin(k*PI)*18;h.pit=mist(-.6,.2,k);h.ab=1;gira(az,16);solto=k*.7}
   else{
    const pu=suave(faixa(t,2.1,2.32))*.46+suave(faixa(t,2.46,2.74))*.54,q=faixa(t,1.6,1.94),fica=faixa(t,2.74,3.1),vai=faixa(t,3.12,3.5);solto=1-vai*.3;gira(az,10);
    h.x=mist(mist(X,bx+L*66,pu),bx+L*8,suave(vai));h.y=mist(mist(Y,by+34,pu),by+4,vai);h.z=34+sin(q*PI)*20*(1-q*.4)+sin(fica*PI*5)*2.5-vai*vai*230;h.pit=.18-(pu*.2+suave(fica)*.42)-vai*.5;h.ab=t<1.72?1:.42+.3*sin(fica*PI);
    if(fica>0&&vai<=0)h.x+=sin(t*70)*1.6;
    // O queixo risca o convés enquanto o casco puxa.
    if((t>2.1&&t<2.32||t>2.46&&t<2.74)&&F(t*34)!==F((t-dt)*34)){solta(o,h.x+L*26,h.y+8,4,46,TABUA);o.riscos??=[];o.riscos.push([h.x+L*22,h.y+8])}
   }
   vez(o,t,.12,()=>{solta(o,h.x,h.y-h.z,26,110,['#ffe27a','#ff9a3c','#8a97a5','#7d1424','#3aa898'])});
   vez(o,t,1.58,()=>{treme(18);som('queda','pancada');som('rupture','boss_hydra');solta(o,X+L*20,Y+8,34,110,TABUA);solta(o,X,Y,10,70,AGUA)});
   vez(o,t,2.1,()=>som('queda','rasga'));vez(o,t,2.46,()=>{som('queda','rasga');treme(4)});vez(o,t,2.74,()=>{som('queda','trinca');treme(5)});
   vez(o,t,3.12,()=>som('queda','sopro'));vez(o,t,3.24,()=>{som('queda','agua');treme(11);solta(o,bx,by+6,46,120,AGUA,{alto:1.5,dura:.8})});
   c.p.passo(min(.05,dt),h,t*1000,solto);
  },
  pinta(c,o,t){
   for(const [x,y] of o.riscos||[]){box(c,x-9,y-1,18,4,'#1a100d');box(c,x-7,y+1,12,2,'#c08a58')}
   if(t>1.58&&t<3.12)mancha(c,o.c.h.x,o.c.h.y+12,52,16,.34);
   if(t<3.34)o.c.desenhar(c,t*1000);
   coluna(c,o.x,o.y+8,faixa(t,3.2,3.84),170);pintaGraos(c,o);
  }};

 /* ── Kraken: os braços desabam um a um, o corpo escorre pela escotilha e o último tentáculo ainda dá tchau ── */
 const DESABA=[3,6,1,4,0,7,2,5];
 C.boss_kraken={dura:3.6,zoom:1.24,alto:58,pode:b=>b.br,
  marcos:[[0,'queda','pancada',8],[.08,'queda','agua',6],[.3,'windup','boss_kraken',0]],
  monta(b){return base(b.x,b.y,{br:b.br,linha:b.linha()})},
  passo(o,dt,t){
   anda(o,dt);const T=g.MXTentaculo,k=faixa(t,1.62,2.24),d=min(.05,dt);
   vez(o,t,.02,()=>solta(o,o.x,o.y-34,46,140,TINTA,{dura:.8}));
   if(T)for(const b of o.br.l){
    const t0=.28+DESABA.indexOf(b.i)*.15,s=t-t0;b.fora=1-suave(k)*.98;b.z=mist(8,-28,k);b.corte=t>1.5?{x:o.x,y:o.y+18,rx:62,ry:22}:undefined;
    const solto=T.poses.solto(b.ang,t*5,b.i);
    b.passo(d,s<0?solto:s<.2?T.poses.espeta(b.ang,t,b.i,.2):T.poses.murcho(b.ang),{rigidez:s<0?90:s<.2?210:260,freio:s<.2?.6:.42});
    vez(o,t,t0+.4,()=>{const p=b.ponta?.();if(p)solta(o,p.x,p.y+4,7,48,TABUA);som('queda',b.i%2?'pancada':'pata');treme(5)});
   }
   vez(o,t,1.62,()=>{som('queda','agua');solta(o,o.x,o.y+20,24,80,[...AGUA,...TINTA])});
   if(t>2.3&&T){
    const u=o.ult??=new T.Tentaculo({x:o.x+4,y:o.y+20,z:-24,len:158,grosso:15,a:0,fora:.02}),sobe=suave(faixa(t,2.32,2.62)),desce=suave(faixa(t,3.2,3.42)),aceno=faixa(t,2.6,2.7)*(1-faixa(t,3.1,3.2));
    u.fora=max(.02,sobe*(1-desce));u.pele=T.PELE;u.corte={x:o.x,y:o.y+18,rx:62,ry:22};
    u.passo(d,v=>[0,PI/2-.12+sin(t*13)*.75*aceno*v**.8+(1-aceno)*.5*v*sobe],{rigidez:300,freio:.62});
    vez(o,t,2.34,()=>{som('queda','agua');solta(o,o.x,o.y+18,12,60,AGUA)});vez(o,t,2.72,()=>som('queda','pata'));vez(o,t,2.95,()=>som('queda','pata'));
    vez(o,t,3.36,()=>{som('queda','agua');solta(o,o.x,o.y+18,26,84,AGUA,{alto:1.3});treme(4)});
   }
  },
  pinta(c,o,t){
   const T=g.MXTentaculo,k=faixa(t,1.62,2.24),{tras,frente}=o.br.ordem(),agua=faixa(t,1.4,1.7)*(1-faixa(t,3.42,3.6));if(!T)return;
   if(k<1)T.sombra(c,o.br.l,.4);mancha(c,o.x,o.y+18,58,20,agua,'#04070d');
   for(let i=0;agua>0&&i<18;i++){const a=i*.349,q=(t*2+i*.21)%1;box(c,o.x+cos(a)*(56+q*14)*agua-3,o.y+20+sin(a)*(19+q*6)*agua-2,7-q*4,3,i%2?'#d8fff0':'#94346b')}
   if(k<1){
    for(const b of o.br.l)b.pele=tras.includes(b)?T.FUNDO:T.PELE;T.desenhar(c,tras);
    BossKraken.prototype.corpo.call(null,c,o.x+sin(t*(t<1.6?26:44))*(t<.4?4:2.4)*(1-k),o.y+22-g.MXKraken.CFG.braco.sobeCorpo+suave(faixa(t,.3,1.4))*13,o.linha,t<.3?17:18,.01+k*k*236);T.desenhar(c,frente);
   }
   if(o.ult&&o.ult.fora>.03)T.desenhar(c,[o.ult]);pintaGraos(c,o);
  }};

 /* ── Quebra-Dunas: volta a ser duna, e a duna devolve o martelo ── */
 C.boss_dune_breaker={dura:3.35,zoom:1.32,alto:62,
  marcos:[[0,'queda','pancada',8],[.72,'rupture','boss_dune_breaker',12],[1.05,'queda','sopro',0],[1.35,'queda','sopro',0]],
  monta(b){return base(b.x,b.y+g.MXRino.CFG.pe,{...b.lado_()})},
  passo(o,dt,t){
   anda(o,dt);vez(o,t,.7,()=>solta(o,o.x,o.y,28,100,AREIA));
   if(t>1&&t<1.75&&F(t*15)!==F((t-dt)*15))solta(o,o.x+rnd(-56,56),o.y-rnd(0,34),4,38,AREIA,{alto:1.4});
   vez(o,t,2.02,()=>{som('queda','sopro');solta(o,o.x,o.y-34,22,64,AREIA,{alto:1.8})});
   vez(o,t,2.7,()=>{som('queda','pancada');som('queda','metal');treme(9);solta(o,o.x+4,o.y-22,26,92,AREIA,{alto:1.1})});
  },
  pinta(c,o,t){
   mancha(c,o.x,o.y+8,60,14,.3,'#2a1606');const v=voo(t-2.02,{dur:.68,x0:o.x-6,y0:o.y-26,x1:o.x+4,y1:o.y-58,alto:128}),solto=t>=2.02,cravou=t>=2.7;
   const martelo=()=>{const d=t-2.7,b=cravou?sin(d*38)*4*max(0,1-d/.4):0;c.save();c.translate(R(v.x),R(v.y+(cravou?22:0)));if(cravou)c.rotate(b*.03);c.translate(-R(v.x),-R(v.y+(cravou?22:0)));
    // Cravado: a cabeça na areia, o cabo para cima, sem o risco do giro.
    if(cravou){c.beginPath();c.rect(v.x-36,v.y-80,160,160);c.clip()}g.MXRino.peca(c,1,cravou?6:F((t-2.02)*20),v.x,v.y,2);c.restore()};
   // Saindo e já cravado ele fica atrás da crista; no alto, na frente.
   if(solto&&(cravou||t<2.14))martelo();
   g.MXRino.quadro(c,'morte',min(13,t*8),o.dir,o.vira,o.x+(t<.26?sin(t*120)*4:0),o.y);
   if(solto&&!cravou&&t>=2.14)martelo();pintaGraos(c,o);
  }};

 /* ── Borralho: esfria, racha e vira entulho. Do entulho sai a última chaminha: olha para um lado, para o outro, vê quem está ali ── */
 C.boss_borralho={dura:3.85,zoom:1.45,alto:52,folhas:['chaminha'],enfeite:true,
  marcos:[[0,'queda','pancada',7],[.5,'queda','sopro',0],[.76,'queda','trinca',2],[.92,'queda','trinca',3],[1.08,'queda','trinca',4],[1.26,'rupture','boss_borralho',11],[1.5,'queda','ossos',3],[1.72,'queda','ossos',0],[2.16,'queda','pata',0],[2.5,'hover','',0],[2.76,'hover','',0],[3.02,'queda','coroa',0],[3.34,'queda','sopro',0]],
  monta(b){return base(b.x,b.y+g.MXBorralho.CFG.pe,{azul:b.azul,...b.lado_()})},
  passo(o,dt,t){
   anda(o,dt);if(t>.6&&t<1.7&&F(t*9)!==F((t-dt)*9))solta(o,o.x+rnd(-30,30),o.y-rnd(20,60),2,16,['#8d8a96','#5c5868','#38343f'],{alto:3,dura:.8});
   vez(o,t,1.26,()=>solta(o,o.x,o.y-40,26,92,['#8d8a96','#5c5868','#a79d97','#38343f']));
   vez(o,t,2.16,()=>solta(o,o.x,o.y-38,10,40,o.azul?['#a8ecff','#4fb8ff','#2a6fe0']:['#ffd24a','#ff962a','#e8501c']));
  },
  pinta(c,o,t){
   mancha(c,o.x,o.y+4,38,9,.3);g.MXBorralho.quadro(c,'morte',min(13,t/.15),o.dir,o.vira,o.x+(t>.7&&t<1.25?sin(t*120)*2:0),o.y,{azul:o.azul});
   if(t>2.16){
    const s=t-2.16,pulo=s<.32?sin(s/.32*PI)*30:s<.44?-sin((s-.32)/.12*PI)*3:0,susto=t>3.02&&t<3.14?sin((t-3.02)/.12*PI)*9:0;
    const p=t<2.5?F(t*12)%4:t<2.76?4+F(t*9)%2:t<3.02?6+F(t*9)%2:t<3.28?8+F(t*16)%2:t<3.35?10:t<3.42?11:12+min(3,F((t-3.42)/.1));
    if(t<3.82)Q.quadro(c,'chaminha',p+(o.azul?16:0),o.x+2,o.y-g.MXBorralho.CFG.esc*27-pulo-susto+(s<.1?14*(1-s/.1):0),2);
   }
   pintaGraos(c,o);
  }};

 /* ── Quimera: o bode cai, a juba apaga e o leão tomba. Sobra a serpente da cauda, que olha em volta,
    entende que ficou sozinha, tenta fugir (está presa no corpo) e desmaia de propósito ── */
 const COBRA=[[1.36,34,8,.3],[1.9,34,8,.3],[2.16,30,-64,PI/2],[2.3,20,-62,PI],[2.56,18,-62,PI],[2.68,44,-60,0],[2.92,46,-60,0],[3.04,14,-50,PI*.8],[3.3,14,-50,PI*.8],[3.42,28,-66,PI/2],[3.6,28,-66,PI/2],[3.82,132,-20,-.1],[3.92,18,-54,PI/2],[4.12,30,-74,PI/2],[4.24,26,-76,PI/2],[4.46,74,10,.2],[4.6,72,10,.2]];
 function serpenteViuva(t){
  for(let i=1;i<COBRA.length;i++)if(t<COBRA[i][0]){const [a,x,y,g0]=COBRA[i-1],[b,X,Y,g1]=COBRA[i],k=suave(faixa(t,a,b));return {x:mist(x,X,k),y:mist(y,Y,k),ang:mist(g0,g1,k)}}
  const [,x,y,ang]=COBRA.at(-1);return {x,y,ang};
 }
 C.boss_chimera={dura:4.9,zoom:1.42,alto:58,
  marcos:[[0,'queda','pancada',9],[.24,'windup','boss_chimera',0],[.44,'queda','bonk',4],[.7,'queda','sopro',0],[1.02,'queda','pancada',13],[1.1,'rupture','boss_chimera',0],[1.4,'queda','sopro',0],[2.02,'grecia','sibilo',0],[3.06,'queda','coroa',0],[3.62,'queda','rasga',0],[3.92,'queda','bonk',3],[4.46,'queda','pata',3],[4.5,'plateia','vaia',0]],
  monta(b){return base(b.x,b.y+g.MXQuimera.CFG.pe,{vira:b.facing>0,mx:b.x+(b.facing>0?-18:18)})},
  passo(o,dt,t){
   anda(o,dt);const s=o.vira?1:-1,nova=q=>F(t*q)!==F((t-dt)*q);
   if(t<1.1&&nova(16))solta(o,o.x+s*rnd(12,46),o.y-rnd(40,96)*(1-t*.5),2,26,['#ffd24a','#ff962a','#e8501c'],{alto:2,dura:.7});
   if(t>1&&t<3.4&&nova(7))solta(o,o.x+s*rnd(20,48),o.y-rnd(18,34),2,12,['#6c6470','#4a4450','#8f8790'],{alto:4,dura:1});
   vez(o,t,1.02,()=>solta(o,o.x+s*10,o.y,30,96,['#8a80a4','#5f5580','#b4a8c8'],{alto:.8}));
   vez(o,t,3.92,()=>solta(o,o.x-s*30,o.y-20,8,34,['#7fd68c','#38a677']));vez(o,t,4.46,()=>solta(o,o.x-s*104,o.y+6,14,44,['#8a80a4','#5f5580','#b4a8c8'],{alto:.8}));
  },
  pinta(c,o,t){
   const d=o.vira?-1:1,i=min(13,t/.12),x=o.x+(t<.28?sin(t*120)*4:t>3.62&&t<3.84?d*3:0),r=g.MXQuimera.ponto('rabo','morte',13,'side',o.vira,x,o.y),viva=i>=11,h=serpenteViuva(t);
   mancha(c,o.x+d*8,o.y+4,70,14,.34);
   if(viva&&g.MXSerpe){
    // De pé, o corpo dela sai para fora e sobe em S; correndo, estica até não dar mais.
    const X=r.x+d*h.x,Y=o.y+h.y-(h.y<0?6:0)+(t>2.2&&t<3.6?sin(t*5)*2:0),alto=faixa(-h.y,4,60),treme_=t>3.4&&t<3.62?sin(t*90)*2:0,cx=r.x+d*mist(h.x*.5,46,alto),cy=mist(o.y+4,o.y-2,alto),P=[];
    for(let n=0;n<=18;n++){const u=n/18,v=1-u;P.push([v*v*r.x+2*v*u*cx+u*u*X+sin(u*7+t*4)*2.4*sin(u*PI)+treme_*u,v*v*r.y+2*v*u*cy+u*u*Y,mist(8,6.4,u)])}
    mancha(c,X,o.y+8,14,4,.24);g.MXSerpe.corpo(c,P,{pele:'verde'});const ang=o.vira?PI-h.ang:h.ang;g.MXSerpe.cabeca(c,X+treme_,Y-2,ang,{boca:t>4.3?1:t>3.62&&t<3.92?2:0,esc:1.8});
    if(t>3.06&&t<3.36){const p=(t-3.06<.08?6:0);box(c,X-3,Y-52-p,7,18,'#1a1020');box(c,X-1,Y-50-p,3,10,'#fff2a8');box(c,X-1,Y-38-p,3,3,'#fff2a8')}
    if(t>3.38&&t<3.64)for(const [a,b] of [[-20,-20],[18,-26],[24,-10]])box(c,X+a,Y+b+(t-3.38)*40,3,5,'#9fe0ff');
   }
   g.MXQuimera.quadro(c,'morte',i,'side',o.vira,x,o.y);pintaGraos(c,o);
  }};
})(globalThis);
