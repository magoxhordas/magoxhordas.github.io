/* Feras: os golpes das cinco criaturas selvagens.
   São vinte golpes e vinte regras: nenhum repete a mecânica de outro, nem a de um chefe.
   Aqui mora só a regra (tempo, posição e dano); o desenho fica em feras-fx.js e lê os
   mesmos números. O chão é achatado: ACH encurta a distância na vertical, e quem conta
   para o acerto é o pé do herói. Nada anda com o jogo pausado ou com a fera congelada. */
(function(g){
 'use strict';
 const {PI,sin,cos,atan2,hypot,min,max,floor:F,abs:A,sqrt}=Math,TAU=PI*2,ACH=.72,PATA=36;
 const rnd=(a,b)=>a+Math.random()*(b-a),u01=k=>max(0,min(1,k)),mist=(a,b,k)=>a+(b-a)*k,suave=k=>{k=u01(k);return k*k*(3-2*k)};
 const volta=a=>{while(a>PI)a-=TAU;while(a<-PI)a+=TAU;return a};
 const mistura=l=>{for(let i=l.length-1;i>0;i--){const j=F(rnd(0,i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 const limites=()=>g.MXWorld?.bounds||{l:40,r:(g.MXWorld?.w||W)-40,t:205,b:(g.MXWorld?.h||H)-24};
 const dentro=(x,y,m=34)=>{const b=limites();return {x:max(b.l+m,min(b.r-m,x)),y:max(b.t+m*.7,min(b.b-m*.5,y))}};
 const cabe=(b,x,y)=>clampCampaignEntity({x,y,radius:b.radius},b.radius);
 const herois=()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
 const pe=p=>p.y+10,longe=(p,q)=>hypot(p.x-q.x,(p.y-q.y)/ACH);
 const alvo=b=>{let m=null,d=1e9;for(const p of herois()){const k=hypot(p.x-b.x,p.y-b.y);if(k<d){d=k;m=p}}return m||player};
 const mudo=()=>!!g.MXWorld?.cfg?.motion;
 const som=(b,n)=>g.Audio?.reforged?.(n,b.petId);
 const treme=(f,ms)=>{if(!mudo()&&g.MXWorld?.cfg?.shake!==false)triggerScreenShake(f,ms)};
 const fala=(p,t)=>spawnLevelUpNotice(p.x,p.y-52,t,p.idx||0);

 /* ── Acertos ── */
 const naElipse=(p,x,y,rx,ry=rx*ACH)=>hypot((p.x-x)/(rx+7),(pe(p)-y)/(ry+5))<=1;
 const noTrecho=(p,x,y,u,v,larg)=>{const X=p.x-x,Y=(pe(p)-y)/ACH,a=u-x,b=(v-y)/ACH,k=u01((X*a+Y*b)/(a*a+b*b||1));return hypot(X-a*k,Y-b*k)<=larg+7};
 /* O teto vem antes da dificuldade e da armadura: um golpe não apaga a vida de uma vez. */
 function fere(b,c,p,k,forte=false){
  if(p.dead)return 0;
  const antes=p.hp;danoChefe(b,p,min(b.damage*k,p.maxHp*((forte?.2:.145)+(c?.furia?.03:0))));
  return max(0,antes-p.hp);
 }
 const arde=(b,p,k)=>p.dead?0:danoChefe(b,p,min(b.damage*k,p.maxHp*.05),true);
 const empurra=(p,x,y,n)=>{if(p.dead||p._dashActive)return;if(n>=20&&g.MXDevorador)return void g.MXDevorador.lanca(p,x*n,y*n,220,false);p.x+=x*n;p.y+=y*n;clampCampaignEntity(p,p.radius)};
 // Uma mesma coisa no chão só machuca o mesmo herói de tempos em tempos.
 const pode=(s,p,nome,ms)=>{const m=s.trava[nome]??=new WeakMap();if((m.get(p)??-1)>s.t)return false;m.set(p,s.t+ms);return true};

 /* ── Estado de cada fera ── */
 const estados=new WeakMap();
 function estado(b){
  let s=estados.get(b);
  if(!s)estados.set(b,s={t:0,espera:900,saco:[],c:null,graos:[],fogo:[],trava:{},milhas:0,x:b.x,y:b.y,z:0});
  return s;
 }
 const vivo=b=>b&&!b.dead&&!b.tamed&&b.hp>0;
 const atual=b=>vivo(b)?estados.get(b)?.c||null:null;
 const espalha=(s,x,y,n,forca,cores,alto=1)=>{if(mudo()||g.MXWorld?.cfg?.particles===false)return;for(let i=0;i<n&&s.graos.length<220;i++)s.graos.push({x,y,dx:rnd(-1,1)*forca,dy:rnd(-.5,.6)*forca,ms:-rnd(0,50),dur:rnd(300,660),s:2+F(rnd(0,3))*2,h:rnd(.4,1.1)*forca*alto,c:cores[i%cores.length]})};
 const COR={ignis:['#ffe27a','#ffa42b','#ff541c','#a82a16'],zefiro:['#f4fbff','#a3ffff','#31d7ff','#2462a2'],aurora:['#ffffff','#cefff9','#76cdf4','#4c6ce5'],umbra:['#ffd6ff','#dc62f6','#8a42d8','#3a1f70'],aegis:['#fff8b5','#ffdb60','#ffa938','#c15329']};

 function vira(b,x,y){
  const dx=x-b.x,dy=y-b.y;if(A(dx)>6)b.facingLeft=dx<0;
  if(g.MXDuels)b.dir=g.MXDuels.face(dx,dy,b.dir);
 }
 /* Anda até o ponto. Devolve o quanto falta. */
 function anda(b,x,y,v,dt){
  const dx=x-b.x,dy=y-b.y,d=hypot(dx,dy),n=min(d,v*dt);
  if(d>.5){b.x+=dx/d*n;b.y+=dy/d*n}
  b.isMoving=n>.2;return d-n;
 }
 const pose=(c,linha,q)=>{c.pose={linha,q:max(0,min(7.9,q))}};
 const arma=(c,linha,k)=>pose(c,linha,u01(k)*2.9);            // encolhe até a hora do golpe
 const solta=(c,linha,ms,ritmo=62)=>pose(c,linha,3+ms/ritmo); // estica e volta
 /* Fim do golpe: a fera respira e abre a guarda. Tonta, fica mais tempo e sofre 25% a mais. */
 function descansa(b,c,ms,tonto=false){
  if(c.fim)return;
  c.last=c.time;c.fim=c.time+ms;c.tonto=tonto;c.pose=null;c.oculto=c.solto=false;b.isMoving=false;
  if(tonto){som(b,'critical');treme(6,200);fala(b,'TONTEOU!');espalha(estado(b),b.x,b.y-20,18,80,COR[b.petId],1.4)}
 }

 /* ════════ OS GOLPES ════════
    ini prepara, faz anda um quadro. `barra` (0 a 1) enche a faixa com o nome do golpe. */
 const G={};

 /* ── IGNIS, o cérbero ── */
 G.memoria={fera:'ignis',nome:'Uma cabeça de cada vez',dica:'DECORE A ORDEM DAS MORDIDAS',
  texto:'As três cabeças acendem uma por uma e depois mordem o chão na mesma ordem. Com pouca vida, os números somem.',
  ini(b,c){
   c.cx=b.x;c.cy=b.y+PATA;c.raio=310;c.base=atan2((pe(c.alvo)-c.cy)/ACH,c.alvo.x-c.cx);c.ordem=[];
   const n=c.furia?4:3;
   while(c.ordem.length<n){const k=F(rnd(0,3));if(k!==c.ordem.at(-1)&&(c.ordem.length>2||!c.ordem.includes(k)))c.ordem.push(k)}
   c.passo=c.furia?410:480;c.T0=450;c.T1=c.T0+n*c.passo+380;c.cada=c.furia?640:740;c.feitos=0;c.visto=-1;c.mudo=c.furia;c.mordeu=-1e9;
  },
  setor(c,p){
   const dx=p.x-c.cx,dy=(pe(p)-c.cy)/ACH,d=hypot(dx,dy);if(d>c.raio+8)return -1;
   const a=volta(atan2(dy,dx)-c.base),k=((Math.round(a/(TAU/3))%3)+3)%3;
   return A(volta(a-k*TAU/3))<PI/3-min(.3,7/max(1,d))?k:-1; // na risca entre dois pedaços o herói está a salvo
  },
  faz(b,c){
   const n=c.ordem.length,i=F((c.time-c.T0)/c.passo);c.barra=c.time/c.T1;
   if(i>c.visto&&i>=0&&i<n){c.visto=i;som(b,'pulse')}
   const na=c.time-c.T0-c.visto*c.passo;
   if(c.time<c.T0)arma(c,3,c.time/c.T0);else if(c.visto<n&&na<c.passo)solta(c,3,na*.8);else arma(c,2,(c.time-c.T0-n*c.passo)/300);
   while(c.feitos<n&&c.time>=c.T1+c.feitos*c.cada){
    const k=c.ordem[c.feitos++];c.mordeu=c.time;c.boca=k;som(b,'rupture');treme(6,170);
    const a=c.base+k*TAU/3;espalha(c.s,c.cx+cos(a)*150,c.cy+sin(a)*150*ACH,20,120,COR.ignis,1.3);
    for(const p of herois())if(G.memoria.setor(c,p)===k)fere(b,c,p,.6);
   }
   if(c.time-c.mordeu<420)solta(c,2,c.time-c.mordeu);
   if(c.feitos>=n&&c.time>c.mordeu+430)descansa(b,c,950);
  }};

 G.buscar={fera:'ignis',nome:'Vai buscar!',dica:'ELE CORRE ATRÁS DO OSSO',
  texto:'Joga um osso em brasa perto de você e dispara para pegar, deixando um rastro de fogo. Repete até cansar.',
  ini(b,c){c.vez=0;c.total=c.furia?4:3;c.fase='mira';c.ms=0;c.osso=null},
  joga(b,c){
   const p=alvo(b),a=atan2(p.y-b.y,p.x-b.x),o=cabe(b,p.x+cos(a)*78+rnd(-24,24),p.y+sin(a)*56);
   c.osso={x0:b.x+(p.x<b.x?-40:40),y0:b.y-8,x:o.x,y:o.y,voo:c.furia?500:620,chegou:false};
   c.de={x:b.x,y:b.y};c.fase='voo';c.ms=0;vira(b,o.x,o.y);som(b,'cast');
  },
  faz(b,c,dt,ms){
   c.ms+=ms;c.barra=(c.vez+u01(c.ms/900))/c.total;c.solto=c.fase==='corre';
   if(c.fase==='mira'){vira(b,c.alvo.x,c.alvo.y);arma(c,3,c.ms/560);if(c.ms>620)G.buscar.joga(b,c)}
   else if(c.fase==='voo'){
    const o=c.osso;if(c.ms<260)solta(c,3,c.ms);else arma(c,2,(c.ms-260)/300);
    if(c.ms>=o.voo){o.chegou=true;som(b,'hit');espalha(c.s,o.x,o.y+PATA,10,60,COR.ignis);for(const p of herois())if(naElipse(p,o.x,o.y+PATA,38))fere(b,c,p,.4);c.fase='corre';c.ms=-130;c.pegou=new Set();c.solta=0}
   }else if(c.fase==='corre'){
    if(c.ms<0)return;
    const o=c.osso,x=b.x,y=b.y,falta=anda(b,o.x,o.y,c.furia?760:650,dt);pose(c,2,3.4+F(c.ms/70)%3);
    c.solta+=hypot(b.x-x,b.y-y);
    while(c.solta>=26){c.solta-=26;if(c.s.fogo.length>120)c.s.fogo.shift();c.s.fogo.push({x:b.x+rnd(-7,7),y:b.y+PATA+rnd(-5,5),ms:0,dura:c.furia?3400:2600,i:F(rnd(0,9))})}
    for(const p of herois())if(!c.pegou.has(p)&&naElipse(p,b.x,b.y+PATA-8,46,34)){c.pegou.add(p);if(fere(b,c,p,.6)){const a=atan2(o.x-c.de.x,-(o.y-c.de.y))+(p.idx?PI:0);empurra(p,cos(a),sin(a),34)}}
    if(falta<4){c.fase='pega';c.ms=0;c.osso=null;c.vez++;som(b,'paw');treme(4,120)}
   }else{b.isMoving=false;solta(c,4,c.ms);if(c.ms>300)c.vez<c.total?G.buscar.joga(b,c):descansa(b,c,1300)}
  }};

 G.pegadas={fera:'ignis',nome:'Pegadas em brasa',dica:'AS PATAS ESTOURAM NA ORDEM',
  texto:'Um cão invisível caminha atrás de você. Cada pegada que ele deixa estoura logo depois.',
  ini(b,c){
   c.pegs=[];c.n=c.furia?24:28;c.trilhas=[];const l=herois(),q=c.furia||l.length>1?2:1;
   for(let i=0;i<q;i++){const p=l[i%l.length],a=atan2((pe(p)-b.y-PATA)/ACH,p.x-b.x)+(l.length>1?0:i?1.15:q>1?-1.15:0);c.trilhas.push({p,a,x:b.x+cos(a)*46,y:b.y+PATA+sin(a)*30,lado:1})}
   c.dados=0;c.passo=c.furia?84:94;c.pavio=640;
  },
  faz(b,c,dt,ms){
   c.barra=u01(c.time/600);if(c.time<600)arma(c,4,c.time/600);else pose(c,4,3+((c.time-600)/75)%5);
   while(c.dados<c.n&&c.time>=600+c.dados*c.passo){
    c.dados++;if(c.dados%3===0)som(b,'paw');
    for(const q of c.trilhas){
     const p=q.p.dead?alvo(b):q.p,dif=volta(atan2((pe(p)-q.y)/ACH,p.x-q.x)-q.a),n=A(dif)>.8?21:39;q.a+=max(-.44,min(.44,dif));q.lado*=-1; // passo curto na curva, senão ele só dá voltas
     const x=q.x+cos(q.a)*n,y=q.y+sin(q.a)*n*ACH,o=dentro(x,y,24);if(A(o.x-x)+A(o.y-y)>6)q.a+=.7;q.x=o.x;q.y=o.y;
     c.pegs.push({x:q.x-sin(q.a)*13*q.lado,y:q.y+cos(q.a)*13*q.lado*ACH,a:q.a,ms:0});
    }
   }
   for(const o of c.pegs){
    o.ms+=ms;if(o.foi||o.ms<c.pavio)continue;o.foi=true;
    if(c.pegs.indexOf(o)%4===0){som(b,'rupture');treme(3,80)}espalha(c.s,o.x,o.y,5,44,COR.ignis,1.5);
    for(const p of herois())if(naElipse(p,o.x,o.y,33)&&pode(c.s,p,'pegada',430))fere(b,c,p,.5);
   }
   c.pegs=c.pegs.filter(o=>o.ms<c.pavio+420);
   if(c.dados>=c.n&&!c.pegs.length)descansa(b,c,1000);
  }};

 G.lava={fera:'ignis',nome:'O chão é lava',dica:'PISE NAS PEDRAS FRIAS',
  texto:'As placas do chão esquentam e transbordam. As pedras frias salvam, mas mudam de lugar a cada batida.',
  CEL:[68,48],COLS:9,LINS:7,
  ini(b,c){
   const {CEL:[w,h],COLS,LINS}=G.lava,q=limites(),mx=w*COLS/2,my=h*LINS/2,p=c.alvo;
   c.x0=max(q.l+mx,min(q.r-mx,p.x))-mx;c.y0=max(q.t+my+6,min(q.b+16-my,pe(p)))-my;
   c.n=c.furia?5:3;c.cada=c.furia?850:980;c.feitos=0;c.mapas=[];
   const i=F((p.x-c.x0)/w),j=F((pe(p)-c.y0)/h),r=(i+j)&1,z=F(rnd(0,3)),f=[(a,d)=>((a+d)&1)===r,(a,d)=>((a+d)&1)!==r,(a,d)=>(a+2*d+z)%3!==0,(a,d)=>(a+d*2+z+1)%3!==0,(a,d)=>((a>>1)+d&1)===(z&1)];
   for(let k=0;k<c.n;k++)c.mapas.push(f[k]);
  },
  quente:(c,k,i,j)=>i>=0&&j>=0&&i<G.lava.COLS&&j<G.lava.LINS&&c.mapas[k](i,j),
  /* Meio pé em pedra fria já salva. */
  queima(c,k,p){const [w,h]=G.lava.CEL;return [[0,0],[9,0],[-9,0],[0,6],[0,-6]].every(([a,d])=>G.lava.quente(c,k,F((p.x+a-c.x0)/w),F((pe(p)+d-c.y0)/h)))},
  faz(b,c){
   const k=c.feitos,T=k*c.cada+1050;c.k=min(k,c.n-1);c.calor=u01(1-(T-c.time)/(k?c.cada-330:1050));c.barra=c.calor;
   const m=c.time-(T-c.cada);
   if(c.feitos<c.n)arma(c,4,c.calor);
   if(k&&m<330)solta(c,4,m,80);
   if(k<c.n&&c.time>=T){
    c.feitos++;c.estourou=c.time;som(b,'rupture');treme(8,240);
    for(const p of herois())if(G.lava.queima(c,k,p))fere(b,c,p,.6);
   }
   if(c.feitos>=c.n&&c.time>c.estourou+420)descansa(b,c,1000);
  }};

 /* ── ZÉFIRO, a roca ── */
 G.varal={fera:'zefiro',nome:'Varal de raios',dica:'SAIA DE ENTRE AS PENAS',
  texto:'Crava penas no chão e um raio corre de uma para a outra. Quem ficar no meio do fio leva o choque.',
  ini(b,c){
   const n=c.furia?8:6,p=c.alvo,a=rnd(0,TAU);c.penas=[];
   for(let i=0;i<n;i++){const z=a+i*TAU/n+rnd(-.16,.16),d=rnd(135,215),o=dentro(p.x+cos(z)*d,pe(p)+sin(z)*d*ACH);c.penas.push({x:o.x,y:o.y,cai:440+i*85})}
   c.pronto=440+n*85+280;c.voltas=c.furia?3:2;c.vez=0;c.fios=[];G.varal.liga(c);c.T=c.pronto+(c.furia?620:740);
  },
  liga(c){const n=c.penas.length,m=c.vez%2?1:F(n/2),l=[];let k=c.vez;for(let i=0;i<n;i++){const q=(k+m+(m*2===n&&i%2?1:0))%n;l.push([k%n,q]);k=q}c.fios=l},
  faz(b,c){
   const m=c.time-c.T,cada=c.furia?95:115,n=c.fios.length;c.z=mist(0,62,suave(c.time/500));c.barra=u01(c.time/c.T);
   if(c.time<c.pronto){for(const o of c.penas)if(!o.foi&&c.time>=o.cai){o.foi=true;som(b,'paw');vira(b,o.x,o.y)}pose(c,4,(c.time/70)%7)}
   else if(m<0)arma(c,3,1+m/700);else solta(c,3,m,90);
   if(m<0)return;
   for(let i=0;i<n;i++){
    const f=c.fios[i],q=m-i*cada;if(q<0||q>240)continue;
    if(!f[2]){f[2]=1;if(i%2===0)som(b,'rupture')}
    const [u,v]=[c.penas[f[0]],c.penas[f[1]]];
    for(const p of herois())if(noTrecho(p,u.x,u.y,v.x,v.y,13)&&pode(c.s,p,'fio',560))fere(b,c,p,.55);
   }
   if(m>n*cada+330){if(++c.vez<c.voltas){G.varal.liga(c);c.T=c.time+(c.furia?600:720)}else descansa(b,c,1000)}
  }};

 G.pararaios={fera:'zefiro',nome:'Para-raios',dica:'LEVE O RAIO ATÉ UMA PENA',
  texto:'Uma nuvem carregada gruda em você. Corra até uma pena cravada antes do raio cair: ele volta na águia e a derruba.',
  ini(b,c){c.vez=0;c.total=2;G.pararaios.marca(b,c)},
  marca(b,c){
   const p=alvo(b),s=Math.random()<.5?-1:1,q=limites();c.inicio=c.time;c.dura=c.furia?2300:2700;c.caiu=0;c.volta=null;c.presos=herois();
   const lado=l=>{let x=p.x+l*rnd(165,215);if(x<q.l+40||x>q.r-40)x=p.x-l*rnd(110,150);const o=dentro(x,pe(p)+rnd(-90,90));return {x:o.x,y:o.y}};
   c.penas=c.furia?[lado(s)]:[lado(s),lado(-s)];c.giro=atan2(b.y-p.y,b.x-p.x);som(b,'windup');
  },
  ALC:60,
  faz(b,c,dt){
   const m=c.time-c.inicio,p=alvo(b);c.carga=u01(m/c.dura);c.barra=c.carga;c.z=mist(c.vez?46:0,46,suave(m/400));c.solto=true;
   if(!c.caiu){
    c.giro+=dt*(1.1+c.carga);const o=cabe(b,p.x+cos(c.giro)*225,p.y+sin(c.giro)*150);anda(b,o.x,o.y,300,dt);vira(b,p.x,p.y);b.isMoving=false;pose(c,4,(c.time/64)%7);
    if(m<c.dura)return;
    c.caiu=c.time;c.raios=[];som(b,'rupture');treme(9,260);
    for(const h of c.presos){
     if(h.dead)continue;const pena=c.penas.find(o=>longe({x:h.x,y:pe(h)},o)<G.pararaios.ALC);
     if(pena){c.volta=pena;c.raios.push([pena.x,pena.y]);b._lastDamageOwner=h;continue}
     c.raios.push([h.x,pe(h)]);for(const o of herois())if(naElipse(o,h.x,pe(h),44)&&pode(c.s,o,'raio',300))fere(b,c,o,.95,true);
    }
   }else{
    const q=c.time-c.caiu;
    if(c.volta){if(q>170&&!c.levou){c.levou=true;b.takeDmg(b.maxHp*.025);c.z=0;descansa(b,c,2400,true)}else solta(c,5,q)}
    else{solta(c,3,q);if(q>520)++c.vez<c.total?G.pararaios.marca(b,c):descansa(b,c,1000)}
   }
  }};

 G.olho={fera:'zefiro',nome:'Olho da tempestade',dica:'FIQUE DENTRO DO OLHO',
  texto:'A tempestade cobre tudo, menos um olho calmo que passeia pela arena. Ande junto com ele.',
  ini(b,c){c.raio=c.furia?88:106;c.dura=c.furia?7000:6200;c.aviso=1300;c.ox=c.alvo.x;c.oy=pe(c.alvo);const o=dentro(c.ox,c.oy,70);c.ox=o.x;c.oy=o.y;c.vx=c.vy=0;c.giro=rnd(0,TAU);G.olho.rumo(c)},
  rumo(c){const b=limites();for(let i=0;i<9;i++){c.ax=rnd(b.l+90,b.r-90);c.ay=rnd(b.t+70,b.b-40);if(longe({x:c.ax,y:c.ay},{x:c.ox,y:c.oy})>190)break}},
  faz(b,c,dt){
   const m=c.time-c.aviso;c.forca=suave(c.time/c.aviso)*(1-suave((m-c.dura)/300));c.barra=m<0?c.time/c.aviso:1-m/c.dura;
   c.giro+=dt*(m<0?1.2:2.1);const o=cabe(b,c.ox+cos(c.giro)*175,c.oy+sin(c.giro)*105-30);anda(b,o.x,o.y,430,dt);vira(b,b.x-sin(c.giro),b.y);b.dir='left';b.facingLeft=sin(c.giro)>0;b.isMoving=false;
   c.z=74*suave(c.time/700)*(1-suave((m-c.dura+500)/500));c.solto=true;pose(c,4,(c.time/60)%7);
   if(m<0)return;
   const v=(c.furia?104:84)*suave(m/700),dx=c.ax-c.ox,dy=c.ay-c.oy,d=hypot(dx,dy)||1;
   c.vx+=(dx/d*v-c.vx)*min(1,dt*2);c.vy+=(dy/d*v*.8-c.vy)*min(1,dt*2);if(m<c.dura){c.ox+=c.vx*dt;c.oy+=c.vy*dt}if(d<36)G.olho.rumo(c);
   if(m<c.dura){for(const p of herois())if(longe({x:p.x,y:pe(p)},{x:c.ox,y:c.oy})>c.raio+9&&pode(c.s,p,'chuva',560)){arde(b,p,.2);(c.queda??=[]).push({x:p.x,y:pe(p),ms:c.time});som(b,'hit')}}
   else if(m>c.dura+320)descansa(b,c,1200);
  }};

 G.oito={fera:'zefiro',nome:'Rasante em oito',dica:'FIQUE NO MEIO DE UM LAÇO',
  texto:'Desenha um oito em volta de você e passa voando por cima da linha. O meio de cada laço é seguro.',
  ini(b,c){c.vez=0;c.total=c.furia?3:2;c.fase='mira';c.ms=c.p=c.k=0;G.oito.risca(b,c)},
  risca(b,c){
   const p=alvo(b),q=limites(),A0=min(225,(q.r-q.l)/2-70),B0=112;c.A=A0;c.B=B0;c.tomba=c.vez%2?-.16:.14;
   c.cx=max(q.l+A0+24,min(q.r-A0-24,p.x));c.cy=max(q.t+B0*ACH+22,min(q.b-B0*ACH+4,pe(p)));
   c.lado=b.x<c.cx?-1:1;c.sent=Math.random()<.5?-1:1;c.pts=[];for(let i=0;i<=72;i++)c.pts.push(G.oito.ponto(c,i/72));c.passou=new WeakMap();
  },
  ponto(c,k){const u=PI/2+k*TAU,x=c.A*sin(u)*c.lado,y=c.B*sin(2*u)*c.sent,ca=cos(c.tomba),sa=sin(c.tomba);return {x:c.cx+x*ca-y*sa,y:c.cy+(x*sa+y*ca)*ACH}},
  faz(b,c,dt,ms){
   c.ms+=ms;c.solto=true;const aviso=(c.furia?760:920)+(c.vez?0:180),dura=c.furia?1350:1650;
   if(c.fase==='mira'){
    c.k=u01(c.ms/aviso);c.barra=c.k;c.z=mist(c.z||0,26,min(1,dt*5));const o=G.oito.ponto(c,0);anda(b,o.x,o.y-PATA,620,dt);vira(b,c.cx,c.cy);b.isMoving=false;
    c.ms<aviso-260?pose(c,4,(c.time/64)%7):arma(c,2,1-(aviso-c.ms)/260);
    if(c.ms>=aviso){c.fase='voa';c.ms=0;som(b,'rupture')}
   }else{
    const k=c.ms/dura,o=G.oito.ponto(c,min(1,k)),x=b.x,y=b.y;b.x=o.x;b.y=o.y-PATA;c.p=k;pose(c,2,4+F(c.time/90)%2);if(A(o.x-x)>.5)b.facingLeft=o.x<x;b.dir=b.facingLeft?'left':'right';
    if(F(k*9)!==c.som){c.som=F(k*9);som(b,'cast')}
    for(const p of herois())if((noTrecho(p,x,y+PATA,o.x,o.y,34))&&pode(c.s,p,'rasante',620)&&fere(b,c,p,.5)){const a=atan2(p.y-o.y,p.x-o.x);empurra(p,cos(a),sin(a),26)}
    if(k>=1){if(++c.vez<c.total){c.fase='mira';c.ms=0;c.p=0;G.oito.risca(b,c)}else descansa(b,c,1200)}
   }
  }};

 /* ── AURORA, a loba do inverno ── */
 G.estatua={fera:'aurora',nome:'Estátua!',dica:'NÃO SE MEXA QUANDO ELA OLHAR',
  texto:'De costas, ela deixa você correr dos pingentes. Quando vira e abre os olhos, quem se mexer congela.',
  ini(b,c){c.vez=0;c.total=c.furia?4:3;c.fase='costas';c.ms=0;c.dur=1150;c.pingos=[];c.olhar=0;G.estatua.pinga(c)},
  pinga(c){for(const p of herois())for(let i=0;i<(c.furia?2:1);i++){const o=dentro(p.x+(i?rnd(-1,1)*90:0),pe(p)+(i?rnd(-1,1)*55:0),20);c.pingos.push({x:o.x,y:o.y,ms:-i*170,cai:820})}},
  faz(b,c,dt,ms){
   c.ms+=ms;c.barra=u01(c.ms/c.dur);const de=c.fase;b.dir=de==='costas'?'up':'down';
   for(const o of c.pingos){o.ms+=ms;if(!o.foi&&o.ms>=o.cai){o.foi=true;som(b,'hit');espalha(c.s,o.x,o.y,8,50,COR.aurora,1.3);for(const p of herois())if(naElipse(p,o.x,o.y,34))fere(b,c,p,.45)}}
   c.pingos=c.pingos.filter(o=>o.ms<o.cai+380);
   if(de==='costas'){c.olhar=0;pose(c,9,c.time/132%8);if(c.ms>=c.dur){c.fase='aviso';c.ms=0;c.dur=c.furia?380:470;som(b,'pulse')}}
   else if(de==='aviso'){c.olhar=c.ms/c.dur*.9;pose(c,7,c.time/132%8);if(c.ms>=c.dur){c.fase='olha';c.ms=0;c.dur=c.furia?1050:850;c.antes=new Map();c.pego=new Set();som(b,'rupture');treme(3,90)}}
   else{
    c.olhar=1;pose(c,7,0);
    for(const p of herois()){
     const o=c.antes.get(p),v=o&&dt>0?hypot(p.x-o.x,p.y-o.y)/dt:0,m=v>30?(o?.m||0)+ms:0;c.antes.set(p,{x:p.x,y:p.y,m});
     if(c.ms<150||m<70||c.pego.has(p))continue;c.pego.add(p);
     if(fere(b,c,p,.7)){p.frozen=true;p.frozenTimer=600;fala(p,'MEXEU!')}
     espalha(c.s,p.x,p.y,16,70,COR.aurora,1.5);
    }
    if(c.ms>=c.dur){if(++c.vez>=c.total)descansa(b,c,1200);else{c.fase='costas';c.ms=0;c.dur=rnd(c.furia?900:1000,c.furia?1300:1550);G.estatua.pinga(c)}}
   }
  }};

 G.floco={fera:'aurora',nome:'Floco gigante',dica:'FIQUE ENTRE OS BRAÇOS',
  texto:'Um floco de neve do tamanho da arena cresce do meio para fora, galho por galho. Há espaço entre os braços.',
  RAIO:222,
  ini(b,c){c.flocos=[];c.n=c.furia?3:2;c.feitos=0;c.prox=0},
  nasce(c){
   const p=alvo({x:c.alvo.x,y:c.alvo.y}),o=dentro(p.x,pe(p),60),R=G.floco.RAIO,a0=c.feitos%2?PI/6:0,l=[];
   for(let i=0;i<6;i++){
    const a=a0+i*PI/3,ca=cos(a),sa=sin(a);l.push({x:0,y:0,u:ca*R,v:sa*R,d:0,e:R,w:15});
    for(const [em,len] of [[.44,58],[.72,42]])for(const s of [-1,1]){const q=a+s*PI/3,x=ca*R*em,y=sa*R*em,u=x+cos(q)*len,v=y+sin(q)*len;l.push({x,y,u,v,d:R*em,e:R*em+len*.75,w:10})}
   }
   c.flocos.push({x:o.x,y:o.y,l,ms:-(c.feitos?860:1080),frente:0,foi:new Set()});c.feitos++;
  },
  faz(b,c,dt,ms){
   if(c.feitos<c.n&&c.time>=c.prox){G.floco.nasce(c);c.prox=c.time+(c.furia?1180:1420);c.ataque=c.time+(c.feitos>1?860:1080);som(b,'windup')}
   const m=c.time-c.ataque;c.barra=u01(1+m/1080);m<0?arma(c,3,1+m/900):solta(c,3,m,85);
   for(const f of c.flocos){
    f.ms+=ms;if(f.ms<0)continue;if(!f.som){f.som=1;som(b,'rupture');treme(6,260)}
    f.frente=f.ms*.46;
    for(const p of herois()){
     if(f.foi.has(p))continue;const X=p.x-f.x,Y=(pe(p)-f.y)/ACH,d=hypot(X,Y);if(d>f.frente+8||d<f.frente-90)continue;
     if(f.l.some(q=>f.frente>=q.d&&noTrecho({x:X,y:Y*ACH-10},q.x,q.y*ACH,q.u,q.v*ACH,q.w))){f.foi.add(p);if(fere(b,c,p,.6)&&!p.frozen){p.slowed=true;p.slowTimer=max(p.slowTimer||0,700)}}
    }
   }
   c.flocos=c.flocos.filter(f=>f.ms<1250);
   if(c.feitos>=c.n&&!c.flocos.length)descansa(b,c,900);
  }};

 G.bola={fera:'aurora',nome:'Bola de neve',dica:'FAÇA A BOLA BATER NELA',
  texto:'A bola persegue você e só cresce. Quanto maior, pior ela faz curva: leve a bola até a loba.',
  ini(b,c){c.bolas=[];c.n=c.furia?2:1;c.feitos=0;c.dura=6400},
  faz(b,c,dt,ms){
   const p0=alvo(b);c.barra=c.time<720?c.time/720:1-(c.time-720)/c.dura;
   if(c.time<720)arma(c,4,c.time/720);
   else if(c.feitos<c.n&&c.time>=720+c.feitos*1300){const a=atan2(p0.y-b.y,p0.x-b.x);c.bolas.push({x:b.x+cos(a)*66,y:b.y+PATA+sin(a)*40,a,r:13,ms:0,rola:0});c.feitos++;c.empurrou=c.time;som(b,'cast');vira(b,p0.x,p0.y)}
   if(c.time>=720){const q=c.time-c.empurrou;if(q<420)solta(c,4,q);else{c.pose=null;b.isMoving=false;vira(b,p0.x,p0.y)}} // fica plantada: é o alvo da própria bola
   const q=limites();
   for(const o of c.bolas){
    o.ms+=ms;const p=alvo({x:o.x,y:o.y}),k=u01(o.ms/4600);o.r=mist(13,c.furia?54:46,k);
    o.a+=max(-1,min(1,volta(atan2((pe(p)-o.y)/ACH,p.x-o.x)-o.a)/.3))*mist(2.6,1.05,k)*dt;
    const v=mist(66,c.furia?250:222,k),x=o.x,y=o.y;o.x+=cos(o.a)*v*dt;o.y+=sin(o.a)*v*dt*ACH;o.rola+=v*dt/o.r;(o.rastro??=[]).push([x,y,o.r]);if(o.rastro.length>90)o.rastro.shift();
    const parede=o.x<q.l-8||o.x>q.r+8||o.y<q.t||o.y>q.b+20;
    if(parede&&o.r<30){o.a=atan2((pe(p)-o.y),p.x-o.x);o.x=max(q.l,min(q.r,o.x));o.y=max(q.t+4,min(q.b+14,o.y))}else if(parede)o.fim='parede';
    for(const h of herois())if(naElipse(h,o.x,o.y,o.r*.95)){o.fim='heroi';if(fere(b,c,h,.8,true)){empurra(h,cos(o.a),sin(o.a),70);if(!h.frozen){h.slowed=true;h.slowTimer=max(h.slowTimer||0,900)}}}
    if(!o.fim&&o.ms>1100&&hypot((b.x-o.x)/(o.r+56),(b.y+PATA-8-o.y)/(o.r*.7+42))<1)o.fim='loba';
    for(const z of c.bolas)if(z!==o&&!z.fim&&o.ms>500&&hypot(z.x-o.x,(z.y-o.y)/ACH)<z.r+o.r)z.fim=o.fim='bola';
    if(o.ms>c.dura)o.fim='tempo';
    if(o.fim){som(b,'rupture');treme(7,220);espalha(c.s,o.x,o.y-o.r*.6,26,o.r*3,COR.aurora,1.2)}
   }
   if(c.bolas.some(o=>o.fim==='loba')){c.bolas=[];b.takeDmg(b.maxHp*.03);descansa(b,c,2400,true);return}
   c.bolas=c.bolas.filter(o=>!o.fim);
   if(c.feitos>=c.n&&!c.bolas.length)descansa(b,c,1000);
  }};

 G.lago={fera:'aurora',nome:'Lago congelado',dica:'O CHÃO ESCORREGA: FUJA DOS BURACOS',
  texto:'O chão vira gelo liso e cheio de buracos. Você desliza, o uivo empurra e o gelo racha onde você parar.',
  ini(b,c){
   const q=limites(),p=c.alvo;c.rx=350;c.ry=178;c.cx=max(q.l+c.rx-40,min(q.r-c.rx+40,p.x));c.cy=max(q.t+c.ry-24,min(q.b-c.ry+44,pe(p)));c.dura=c.furia?6600:5600;c.aviso=1000;c.buracos=[];
   const n=c.furia?7:5;for(let t=0;t<400&&c.buracos.length<n;t++){
    const a=rnd(0,TAU),d=sqrt(rnd(.06,.82)),o={x:c.cx+cos(a)*d*c.rx,y:c.cy+sin(a)*d*c.ry,r:rnd(27,36),i:F(rnd(0,99))},l=limites();
    if(o.y<l.t+16||o.x<l.l+30||o.x>l.r-30||o.y>l.b||herois().some(h=>longe({x:h.x,y:pe(h)},o)<92)||c.buracos.some(z=>longe(z,o)<112))continue;c.buracos.push(o);
   }
   c.v=new Map();c.sopros=0;c.vento=null;
  },
  dentro:(c,p)=>hypot((p.x-c.cx)/c.rx,(pe(p)-c.cy)/c.ry)<.97,
  faz(b,c,dt,ms){
   const m=c.time-c.aviso;c.gelo=suave(c.time/c.aviso)*(1-suave((m-c.dura)/420));c.barra=m<0?c.time/c.aviso:1-m/c.dura;
   if(m<0){arma(c,3,c.time/c.aviso);for(const p of herois())c.v.set(p,{x:p.x,y:p.y,vx:0,vy:0});return}
   if(m>c.dura){if(m>c.dura+430)descansa(b,c,1200);return}
   // Uivo: avisa o lado com as setas, sopra por meio segundo e descansa.
   if(!c.vento||c.time>c.vento.ate+(c.furia?420:760)){const p=alvo(b),z=c.sopros++%2?rnd(-.5,.5):PI+rnd(-.5,.5);c.vento={a:p.x>c.cx+c.rx*.5?PI:p.x<c.cx-c.rx*.5?0:z,de:c.time+620,ate:c.time+1220};
    // O gelo não aguenta quem fica parado: racha embaixo do pé e abre depois.
    if(c.buracos.length<13)for(const h of herois()){const o={x:h.x,y:pe(h),r:30,i:F(rnd(0,99)),abre:c.time+980};if(G.lago.dentro(c,h)&&!c.buracos.some(z=>longe(z,o)<62)){c.buracos.push(o);som(b,'hit')}}}
   const w=c.vento,sopra=c.time>=w.de&&c.time<w.ate;if(sopra&&!w.som){w.som=1;som(b,'cast')}
   sopra?solta(c,3,(c.time-w.de)*.45):c.time<w.de?arma(c,3,1-(w.de-c.time)/620):pose(c,0,c.time/132%8);
   for(const p of herois()){
    const o=c.v.get(p)||{x:p.x,y:p.y,vx:0,vy:0};c.v.set(p,o);
    if(dt>0&&G.lago.dentro(c,p)&&!p.frozen){
     let qx=(p.x-o.x)/dt,qy=(p.y-o.y)/dt;
     if(p._dashActive){o.vx=qx*.42;o.vy=qy*.42}
     else{
      const f=min(1,dt*2.9);if(hypot(qx,qy)>420)qx=qy=0;o.vx+=(qx-o.vx)*f;o.vy+=(qy-o.vy)*f;
      if(sopra){o.vx+=cos(w.a)*500*dt;o.vy+=sin(w.a)*350*dt}
      p.x=o.x+o.vx*dt;p.y=o.y+o.vy*dt;clampCampaignEntity(p,p.radius);
     }
     for(const h of c.buracos)if(!p._dashActive&&!(h.abre>c.time)&&naElipse(p,h.x,h.y,h.r-9)&&pode(c.s,p,'buraco',1100)){
      fere(b,c,p,.6);som(b,'rupture');espalha(c.s,h.x,h.y,16,64,COR.aurora,1.7);
      const a=atan2(c.cy-h.y,c.cx-h.x),z=dentro(h.x+cos(a)*(h.r+34),h.y-10+sin(a)*(h.r+26));p.x=z.x;p.y=z.y;o.vx=o.vy=0;p.inv=true;p.invT=max(p.invT||0,500);
     }
    }else o.vx=o.vy=0;
    o.x=p.x;o.y=p.y;
   }
  }};

 /* ── UMBRA, a pantera ── */
 G.sombra={fera:'umbra',nome:'Sombra atrasada',dica:'NÃO CRUZE O SEU CAMINHO',
  texto:'Sua sombra se solta e repete seus passos com atraso. Encostar nela dói, então não volte por onde veio.',
  ini(b,c){c.trilha=new Map();c.dura=c.furia?7200:6400;c.atrasos=c.furia?[1000,2000]:[1150]},
  onde(c,p,atraso){
   const l=c.trilha.get(p);if(!l||c.time<atraso+80)return null;const T=c.time-atraso;let i=l.length-1;while(i>0&&l[i].t>T)i--;
   const a=l[i],z=l[min(l.length-1,i+1)],k=z.t>a.t?u01((T-a.t)/(z.t-a.t)):0;return {...a,x:mist(a.x,z.x,k),y:mist(a.y,z.y,k)};
  },
  faz(b,c,dt){
   c.barra=c.time<1150?c.time/1150:1-(c.time-1150)/(c.dura-1150);
   for(const p of herois()){const l=c.trilha.get(p)||[];c.trilha.set(p,l);l.push({x:p.x,y:p.y,t:c.time,dir:p.dir,mov:!!p.isMoving,passo:p.frameTick||0});while(l.length>2&&l[1].t<c.time-2600)l.shift()}
   if(c.time<560)arma(c,3,c.time/560);else if(c.time<1000){solta(c,3,c.time-560);if(!c.som){c.som=1;som(b,'rupture')}}
   else{c.pose=null;const p=alvo(b),a=c.time*.0009+b.phase,o=cabe(b,p.x+cos(a)*235,p.y+sin(a)*150);anda(b,o.x,o.y,b.speed*1.5,dt);vira(b,p.x,p.y)}
   for(const p of herois())for(const at of c.atrasos){
    const o=G.sombra.onde(c,p,at);if(!o||c.time<at+420)continue;
    for(const h of herois())if(hypot(h.x-o.x,(h.y-o.y)/ACH)<21&&pode(c.s,h,'sombra',1250)&&fere(b,c,h,.45)){som(b,'hit');espalha(c.s,o.x,o.y,14,60,COR.umbra,1.4)}
   }
   if(c.time>c.dura){for(const p of herois())for(const at of c.atrasos){const o=G.sombra.onde(c,p,at);if(o)espalha(c.s,o.x,o.y,14,60,COR.umbra,1.4)}descansa(b,c,1000)}
  }};

 G.apagao={fera:'umbra',nome:'Apagou a luz',dica:'OS OLHOS MOSTRAM DE ONDE ELA VEM',
  texto:'Fica tudo escuro. Os olhos azuis abrem no lugar de onde a pantera vai saltar; os olhos rosa são só para assustar.',
  ini(b,c){c.vez=0;c.total=c.furia?6:4;c.fase='apaga';c.ms=0;c.escuro=0;c.falsos=[]},
  abre(b,c){
   const p=alvo(b),q=limites(),lugar=()=>{let o=null;for(let i=0;i<14;i++){const a=rnd(0,TAU),d=rnd(215,275);o=cabe(b,p.x+cos(a)*d,p.y+sin(a)*d*.78);if(hypot(o.x-p.x,o.y-p.y)>175&&!(c.falsos.some(f=>hypot(f.x-o.x,f.y-o.y)<120)))break}return o};
   c.falsos=[];const o=lugar();b.x=o.x;b.y=o.y;c.falsos.push(o);if(c.furia)for(let i=0;i<2;i++)c.falsos.push(lugar());c.falsos.shift();
   const a=atan2(p.y-b.y,p.x-b.x),z=cabe(b,p.x+cos(a)*165,p.y+sin(a)*125);c.bote={x0:b.x,y0:b.y,x:z.x,y:z.y,a:atan2(z.y-b.y,z.x-b.x)};c.fase='olhos';c.ms=c.salta=0;c.dur=c.furia?600:700;c.pegou=new Set();vira(b,z.x,z.y);som(b,'pulse');
  },
  faz(b,c,dt,ms){
   c.ms+=ms;c.solto=c.fase!=='apaga'||c.ms>400;c.barra=c.fase==='apaga'?u01(c.ms/760):1-c.vez/c.total;
   if(c.fase==='apaga'){c.escuro=suave(c.ms/620);arma(c,3,c.ms/520);c.oculto=c.ms>560;if(c.ms>760)G.apagao.abre(b,c)}
   else if(c.fase==='olhos'){c.oculto=true;if(c.ms>=c.dur){c.fase='salta';c.ms=0;som(b,'rupture')}}
   else if(c.fase==='salta'){
    const q=c.bote,k=u01(c.ms/250),x=b.x,y=b.y;c.oculto=true;c.salta=k;b.x=mist(q.x0,q.x,k);b.y=mist(q.y0,q.y,k);
    for(const p of herois())if(!c.pegou.has(p)&&noTrecho(p,x,y+PATA-10,b.x,b.y+PATA-10,32)){c.pegou.add(p);if(fere(b,c,p,.5))espalha(c.s,p.x,p.y-10,14,70,COR.umbra,1.3)}
    if(k>=1){c.fase='some';c.ms=0;c.vez++}
   }else if(c.fase==='some'){c.oculto=true;if(c.ms>(c.furia?130:240)){if(c.vez<c.total)G.apagao.abre(b,c);else{c.fase='volta';c.ms=0}}}
   else{c.oculto=false;c.escuro=1-suave(c.ms/380);if(c.ms>400)descansa(b,c,1300)}
  }};

 G.luas={fera:'umbra',nome:'Três luas',dica:'AS LUAS CAEM UMA DE CADA VEZ',
  texto:'As pontas das três caudas se soltam e giram em volta de você. Uma por vez, elas cortam pelo meio.',
  RAIO:138,
  ini(b,c){
   c.grupos=herois().map(p=>({p,x:p.x,y:pe(p),l:[0,1,2].map(i=>({a:i*TAU/3,est:'gira',ms:0,x:b.x,y:b.y-60,r:0}))}));
   c.giro=rnd(0,TAU);c.vez=0;c.total=c.furia?9:6;c.prox=1250;c.cada=c.furia?500:640;c.sent=Math.random()<.5?-1:1;
  },
  faz(b,c,dt,ms){
   c.giro+=dt*1.9*c.sent;c.barra=c.time<1250?c.time/1250:1-c.vez/c.total;c.time<520?arma(c,4,c.time/520):c.time<900?solta(c,4,c.time-520):(c.pose=null);if(c.time>=900)vira(b,alvo(b).x,alvo(b).y);
   const junta=c.furia&&c.vez>=c.total-3;let voando=false;
   if(c.vez<c.total&&c.time>=c.prox){
    c.vez+=junta?3:1;c.prox=c.time+(junta?1200:c.cada);som(b,'pulse');
    for(const q of c.grupos){if(q.p.dead)continue;const l=q.l.filter(o=>o.est==='gira');for(const o of junta?l:l.slice(0,1)){o.est='mira';o.ms=0}}
   }
   for(const q of c.grupos){
    const p=q.p;if(!p.dead){q.x+=(p.x-q.x)*min(1,dt*5);q.y+=(pe(p)-q.y)*min(1,dt*5)}
    q.l.forEach((o,i)=>{
     o.ms+=ms;const R=G.luas.RAIO,a=c.giro+o.a,gx=q.x+cos(a)*R,gy=q.y+sin(a)*R*ACH;
     if(o.est==='gira'){const k=min(1,dt*(c.time<1000?4.5:9));o.x+=(gx-o.x)*k;o.y+=(gy-o.y)*k;return}
     voando=true;
     if(o.est==='mira'){if(!o.dx){const d=hypot(q.x-o.x,(q.y-o.y)/ACH)||1;o.dx=(q.x-o.x)/d;o.dy=(q.y-o.y)/d;o.x0=o.x;o.y0=o.y}if(o.ms>(junta?560:430)){o.est='corta';o.ms=0;som(b,'cast')}return}
     const x=o.x,y=o.y;o.x+=o.dx*720*dt;o.y+=o.dy*720*dt;
     for(const h of herois())if(noTrecho(h,x,y,o.x,o.y,15)&&pode(c.s,h,'lua',420))fere(b,c,h,.42);
     if(hypot(o.x-o.x0,(o.y-o.y0)/ACH)>R*2+50){o.est='gira';o.dx=0;o.a=atan2((o.y-q.y)/ACH,o.x-q.x)-c.giro}
    });
   }
   if(c.vez>=c.total&&!voando&&c.time>c.prox-150)descansa(b,c,1100);
  }};

 G.toca={fera:'umbra',nome:'Toca de gato',dica:'A PATA SAI DO BURACO QUE BRILHA',
  texto:'Some dentro de um buraco e abre outros à sua volta. A pata sai de um por vez; acertar a pata é acertar a pantera.',
  ini(b,c){
   const p=c.alvo,l=[],a=rnd(0,TAU);c.casa={x:b.x,y:b.y+PATA,ms:0};
   for(let i=0;i<6;i++){const d=i%2?142:56,o=dentro(p.x+cos(a+i*TAU/6)*d,pe(p)+sin(a+i*TAU/6)*d*ACH,40);if(l.every(z=>longe(z,o)>58))l.push({x:o.x,y:o.y})}
   c.furos=l;c.vez=0;c.total=c.furia?10:7;c.fase='entra';c.ms=0;c.dur=c.furia?560:680;c.qual=-1;
  },
  escolhe(b,c){const p=alvo(b),l=c.furos.map((o,i)=>[longe({x:p.x,y:pe(p)},o),i]).filter(([,i])=>i!==c.qual).sort((x,y)=>x[0]-y[0]);c.qual=(Math.random()<.7?l[0]:l[F(rnd(0,l.length))])[1];const o=c.furos[c.qual];b.x=o.x;b.y=o.y-PATA;const z=cabe(b,b.x,b.y);b.x=z.x;b.y=z.y;c.fase='brilha';c.ms=0;c.bateu=false;som(b,'pulse')},
  faz(b,c,dt,ms){
   c.ms+=ms;c.solto=true;c.barra=c.fase==='entra'?u01(c.ms/700):1-c.vez/c.total;c.abre=suave((c.fase==='entra'?c.ms:999)/600);
   if(c.fase==='entra'){c.some=suave((c.ms-260)/380);pose(c,2,c.ms/160);if(c.ms>720)G.toca.escolhe(b,c)}
   else if(c.fase==='brilha'){c.oculto=true;if(c.ms>=c.dur){c.fase='pata';c.ms=0}}
   else if(c.fase==='pata'){
    c.oculto=true;const o=c.furos[c.qual];
    if(!c.bateu&&c.ms>=110){c.bateu=true;c.vez++;som(b,'rupture');treme(5,130);espalha(c.s,o.x,o.y,12,64,COR.umbra);for(const p of herois())if(naElipse(p,o.x,o.y,52)&&fere(b,c,p,.42)){const a=atan2(pe(p)-o.y,p.x-o.x);empurra(p,cos(a),sin(a),24)}}
    if(c.ms>430)if(c.vez<c.total)G.toca.escolhe(b,c);else{c.fase='sai';c.ms=0;c.oculto=false}
   }else{c.some=1-suave(c.ms/300);pose(c,2,3+c.ms/90);if(c.ms>380){c.some=0;descansa(b,c,1400)}}
  }};

 /* ── AEGIS, o leão ── */
 G.relogio={fera:'aegis',nome:'Relógio de sol',dica:'ANDE JUNTO COM OS PONTEIROS',
  texto:'Um ponteiro rápido e um lento giram em volta do leão. Com pouca vida entra o terceiro e a hora volta para trás.',
  ini(b,c){
   const a=atan2((pe(c.alvo)-b.y-PATA)/ACH,c.alvo.x-b.x);c.cx=b.x;c.cy=b.y+PATA;c.aviso=1150;c.dura=c.furia?7200:5600;c.parou=0;
   c.maos=[{a:a+PI*.62,v:.86,n:345},{a:a+PI*1.38,v:.44,n:235},...(c.furia?[{a:a+PI,v:.86,n:345}]:[])];c.rumo=1;
  },
  faz(b,c,dt){
   const m=c.time-c.aviso;c.forca=suave(m/260)*(1-suave((m-c.dura)/240));c.barra=m<0?c.time/c.aviso:1-m/c.dura;
   m<0?arma(c,3,c.time/c.aviso):pose(c,3,4+sin(c.time*.012)*.6);
   if(m<0)return;if(!c.som){c.som=1;som(b,'rupture');treme(5,200)}
   // Fúria: passada a metade, os ponteiros param, piscam e voltam.
   if(c.furia&&!c.parou&&m>c.dura*.56){c.parou=c.time;som(b,'windup')}
   const pausa=c.parou&&c.time-c.parou<620;c.virando=pausa;if(c.parou&&!pausa)c.rumo=-1;
   if(m<c.dura){
    if(!pausa)for(const q of c.maos)q.a+=q.v*dt*c.rumo*(c.furia?1.12:1)*suave(m/500);
    for(const p of herois())for(const q of c.maos)if(noTrecho(p,c.cx+cos(q.a)*40,c.cy+sin(q.a)*40*ACH,c.cx+cos(q.a)*q.n,c.cy+sin(q.a)*q.n*ACH,10)&&pode(c.s,p,'luz',720)){fere(b,c,p,.5);som(b,'hit');break}
   }else if(m>c.dura+260)descansa(b,c,1200);
  }};

 G.escudo={fera:'aegis',nome:'Dê a volta',dica:'ATAQUE PELAS COSTAS',
  texto:'Marcha com um escudo de luz na frente que apara quase tudo. Bata bastante pelas costas para quebrar o escudo.',
  MEIO:1.12,
  ini(b,c){c.a=atan2((pe(c.alvo)-b.y-PATA)/ACH,c.alvo.x-b.x);c.dura=c.furia?7200:6600;c.fase='ergue';c.ms=0;c.costas=0;c.meta=b.maxHp*.045;c.ergue=0},
  /* Devolve quanto do dano passa. Usa a posição de quem bateu. */
  apara(b,c,p){return A(volta(atan2((pe(p)-b.y-PATA)/ACH,p.x-b.x)-c.a))<G.escudo.MEIO},
  faz(b,c,dt,ms){
   c.ms+=ms;const p=alvo(b),quer=atan2((pe(p)-b.y-PATA)/ACH,p.x-b.x);c.barra=c.fase==='marcha'?u01(c.costas/c.meta):c.fase==='ergue'?u01(c.ms/650):u01(c.ms/700);
   const olha=()=>{b.facingLeft=cos(c.a)<0;b.dir=A(sin(c.a))>.7?(sin(c.a)<0?'up':'down'):b.facingLeft?'left':'right'};
   if(c.costas>=c.meta&&c.fase!=='ergue'){c.quebrou=c.time;espalha(c.s,b.x+cos(c.a)*60,b.y,34,150,COR.aegis,1.2);som(b,'rupture');descansa(b,c,2500,true);return}
   if(c.fase==='ergue'){c.ergue=suave(c.ms/600);c.a+=max(-2.2*dt,min(2.2*dt,volta(quer-c.a)));olha();arma(c,4,c.ms/650);if(c.ms>650){c.fase='marcha';c.ms=0;som(b,'windup')}}
   else if(c.fase==='marcha'){
    const g0=c.furia?.82:.62;c.a+=max(-g0*dt,min(g0*dt,volta(quer-c.a)));olha();c.pose=null;
    const v=c.furia?112:92,o=cabe(b,b.x+cos(c.a)*50,b.y+sin(c.a)*50*ACH);if(longe({x:p.x,y:pe(p)},{x:b.x,y:b.y+PATA})>70)anda(b,o.x,o.y,v,dt);else b.isMoving=false;
    for(const h of herois())if(G.escudo.apara(b,c,h)&&longe({x:h.x,y:pe(h)},{x:b.x,y:b.y+PATA})<92){if(pode(c.s,h,'escudo',1100)&&fere(b,c,h,.32))som(b,'hit');empurra(h,cos(c.a),sin(c.a)*ACH,190*dt)}
    if(c.ms>c.dura){c.fase='bate';c.ms=0}
   }else{
    b.isMoving=false;olha();c.onda=u01((c.ms-700)/260);c.ms<700?arma(c,2,c.ms/700):solta(c,2,c.ms-700);
    if(c.ms>=700&&!c.bateu){c.bateu=true;som(b,'rupture');treme(9,260);for(const h of herois())if(longe({x:h.x,y:pe(h)},{x:b.x,y:b.y+PATA})<205&&A(volta(atan2((pe(h)-b.y-PATA)/ACH,h.x-b.x)-c.a))<.95&&fere(b,c,h,.8,true))empurra(h,cos(c.a),sin(c.a),64)}
    if(c.ms>1080)descansa(b,c,1100);
   }
  }};

 G.sol={fera:'aegis',nome:'Sol a pino',dica:'ESCONDA-SE NA SOMBRA DA COLUNA',
  texto:'O leão acumula luz e solta um clarão na arena inteira. Só a sombra das colunas protege, e elas vão rachando.',
  LARG:27,COMP:250,
  ini(b,c){
   const p=c.alvo,a=atan2(p.y-b.y,p.x-b.x);c.colunas=[];c.vez=0;c.total=c.furia?3:2;c.dura=c.furia?2100:2500;c.ms=0;c.fase='carga';
   const n=c.furia?2:3;for(let t=0;t<300&&c.colunas.length<n;t++){const z=a+rnd(-1.5,1.5)*(t>120?2:1),d=rnd(105,200),o=dentro(p.x+cos(z)*d,pe(p)+sin(z)*d*ACH,52);if(longe(o,{x:b.x,y:b.y+PATA})<118||longe(o,{x:p.x,y:pe(p)})<62||c.colunas.some(q=>longe(q,o)<105))continue;c.colunas.push({x:o.x,y:o.y,ms:-c.colunas.length*110,racha:0})}
   if(!c.colunas.length){const o=dentro(p.x+90,pe(p),52);c.colunas.push({x:o.x,y:o.y,ms:0,racha:0})}
  },
  salvo(b,c,p){
   const lx=b.x,ly=b.y+PATA;
   return c.colunas.some(q=>{if(q.racha>1)return false;const dx=q.x-lx,dy=(q.y-ly)/ACH,d=hypot(dx,dy)||1,X=p.x-lx,Y=(pe(p)-ly)/ACH,f=(X*dx+Y*dy)/d,o=A((Y*dx-X*dy)/d);return f>d-4&&f<d+G.sol.COMP&&o<G.sol.LARG*(1+(f-d)/G.sol.COMP*.7)+5});
  },
  faz(b,c,dt,ms){
   c.ms+=ms;for(const q of c.colunas)q.ms+=ms;c.barra=c.fase==='carga'?u01(c.ms/c.dura):1;
   if(c.fase==='carga'){
    c.carga=u01(c.ms/c.dura);arma(c,3,c.carga);if(!c.avisou&&c.ms>c.dura-620){c.avisou=true;som(b,'windup')}
    if(c.ms>=c.dura){
     c.fase='clarao';c.ms=0;c.vez++;c.carga=0;som(b,'rupture');treme(10,320);
     for(const p of herois())if(!G.sol.salvo(b,c,p)&&fere(b,c,p,.95,true)){const a=atan2(p.y-b.y,p.x-b.x);empurra(p,cos(a),sin(a),46)}
     const q=c.colunas.filter(o=>o.racha<2);if(q.length>1)q[F(rnd(0,q.length))].racha=2;for(const o of c.colunas)if(o.racha<1)o.racha=1;
     for(const o of c.colunas)if(o.racha>1&&!o.caiu){o.caiu=c.time;espalha(c.s,o.x,o.y-20,20,70,['#f0dca0','#b98a4e','#7d5530'],1.6)}
    }
   }else if(c.fase==='clarao'){
    solta(c,3,c.ms,95);
    if(c.ms>620){if(c.vez>=c.total)return descansa(b,c,1300);
     // Dá a volta para a sombra mudar de lado.
     const p=alvo(b),a=atan2(b.y-p.y,b.x-p.x)+(Math.random()<.5?-1:1)*rnd(1.6,2.3),o=cabe(b,p.x+cos(a)*235,p.y+sin(a)*165);c.ir=o;c.fase='anda';c.ms=0}
   }else{c.solto=true;const f=anda(b,c.ir.x,c.ir.y,560,dt);c.pose={linha:2,q:3.4+F(c.ms/80)%3};if(A(c.ir.x-b.x)>6)b.facingLeft=c.ir.x<b.x;if(f<4||c.ms>900){c.solto=false;c.fase='carga';c.ms=0;c.avisou=false;b.isMoving=false;vira(b,alvo(b).x,alvo(b).y)}}
  }};

 G.selos={fera:'aegis',nome:'Selos do rei',dica:'PISE EM TODOS OS SELOS',
  texto:'O leão enche o peito para um rugido que alcança a arena inteira. Pise em todos os selos antes: o rugido engasga.',
  ini(b,c){
   const p=c.alvo,n=c.furia?4:3,a=rnd(0,TAU);c.selos=[];
   for(let i=0,t=0;i<n&&t<200;t++){const z=a+i*TAU/n+rnd(-.35,.35),d=rnd(96,c.furia?142:132),o=dentro(p.x+cos(z)*d,pe(p)+sin(z)*d*ACH,44);if(t<150&&(c.selos.some(q=>longe(q,o)<96)||longe(o,{x:p.x,y:pe(p)})<70||longe(o,{x:b.x,y:b.y+PATA-20})<74))continue;c.selos.push({x:o.x,y:o.y,em:0});i++}
   c.dura=c.furia?6800:5600;
  },
  faz(b,c,dt){
   const falta=c.selos.filter(o=>!o.em);
   if(!c.rugiu){
    c.carga=u01((c.time-300)/c.dura);c.barra=c.carga;
    for(const o of falta)if(c.time>380&&herois().some(p=>naElipse(p,o.x,o.y,27))){o.em=c.time;som(b,'pulse');espalha(c.s,o.x,o.y,12,46,COR.aegis,1.8)}
    // O rei guarda o selo apagado mais perto dele.
    const q=falta.sort((x,y)=>longe(x,{x:b.x,y:b.y+PATA})-longe(y,{x:b.x,y:b.y+PATA}))[0];
    if(q&&c.time>500&&c.carga<.8){const o=cabe(b,q.x,q.y-PATA-26);c.pose=null;if(anda(b,o.x,o.y,c.furia?74:58,dt)<3)b.isMoving=false;vira(b,alvo(b).x,alvo(b).y)}else{b.isMoving=false;arma(c,3,(c.carga-.8)/.2)}
    for(const p of herois())if(c.time>600&&naElipse(p,b.x,b.y+PATA-8,44,30)&&pode(c.s,p,'corpo',950))fere(b,c,p,.38);
    if(!c.selos.some(o=>!o.em)){c.rugiu=c.time;c.engasgou=true;descansa(b,c,2500,true);return}
    if(c.carga>=1){c.rugiu=c.time;c.sobra=falta.length;som(b,'rupture');treme(11,420);for(const p of herois())if(fere(b,c,p,.4+.25*c.sobra,true)){const a=atan2(p.y-b.y,p.x-b.x);empurra(p,cos(a),sin(a),80)}}
   }else{solta(c,3,c.time-c.rugiu,95);if(c.time-c.rugiu>760)descansa(b,c,1000)}
  }};

 const ORDEM={};for(const [k,v] of Object.entries(G))(ORDEM[v.fera]??=[]).push(k);

 /* ── Um quadro da fera ── */
 function comeca(b,s,nome){
  const k=G[nome],c=s.c={id:b.petId,golpe:nome,name:k.nome,dica:k.dica,color:b.def?.color||'#ffffff',s,time:0,barra:0,last:Infinity,fim:0,counters:new Set(),furia:b.hp<=b.maxHp*.4,alvo:alvo(b),pose:null,z:0,oculto:false,solto:false};
  vira(b,c.alvo.x,c.alvo.y);b.isMoving=false;k.ini(b,c);som(b,'windup');return c;
 }
 /* O primeiro golpe da luta é o que está escrito na ficha; depois sorteia, e só repete quando os quatro já saíram. */
 function proximo(b,s){
  if(G[b._forca])return b._forca;
  const l=ORDEM[b.petId];if(!s.ultimo){s.saco=mistura(l.slice(1));return s.ultimo=l[0]}
  if(!s.saco.length){s.saco=mistura([...l]);if(s.saco.at(-1)===s.ultimo)s.saco.reverse()}
  return s.ultimo=s.saco.pop();
 }
 function step(b,dt,px,py){
  if(!ORDEM[b.petId])return false;const s=estado(b),ms=dt*1000;
  if(dt<=0)return !!s.c;
  const d=hypot(b.x-s.x,b.y-s.y);if(d<32)s.milhas+=d;s.x=b.x;s.y=b.y;
  for(const o of s.graos)o.ms+=ms;s.graos=s.graos.filter(o=>o.ms<o.dur);
  if(g.MXDuels?.congelado(b,s,dt))return true;
  s.t+=ms;
  for(const o of s.fogo)o.ms+=ms;s.fogo=s.fogo.filter(o=>o.ms<o.dura);
  if(s.fogo.length)for(const p of herois())if(!p._dashActive&&s.fogo.some(o=>o.ms>180&&naElipse(p,o.x,o.y,12))&&pode(s,p,'fogo',480))arde(b,p,.2);
  // Postura rompida (ressonância): corta o golpe, menos quando ela está no escuro ou na toca.
  if(b._rvBroken>(g.MXWorld?.elapsed||0)&&!s.c?.oculto){
   if(s.c&&!s.c.fim)descansa(b,s.c,1400);
   if(!s.c){s.espera=max(900,s.espera);b.flashTimer=max(0,(b.flashTimer||0)-ms);b.isMoving=false;return true}
  }
  if(!s.c){
   s.espera-=ms;
   if(s.espera>0||g.BossModifierSystem?.deslocando?.(b)||hypot(px-b.x,py-b.y)>470)return false;
   comeca(b,s,proximo(b,s));
  }
  const c=s.c;c.time+=ms;b.flashTimer=max(0,(b.flashTimer||0)-ms);b.motionAmount=(b.motionAmount||0)*Math.exp(-dt*12);
  if(!c.fim)G[c.golpe].faz(b,c,dt,ms);
  else if(c.time>=c.fim){s.c=null;s.espera=c.furia?620:980;b.isMoving=false}
  s.x=b.x;s.y=b.y; // salto e sumiço não contam como passo
  return true;
 }
 /* Dano que entra na fera: o escudo do leão apara pela frente e quem está tonto sofre mais. */
 function dano(b,a){
  const c=atual(b);if(!c)return a;
  if(c.tonto)return a*1.25;
  if(c.golpe==='escudo'&&!c.fim&&c.ergue>.5){
   const p=b._lastDamageOwner&&!b._lastDamageOwner.dead?b._lastDamageOwner:alvo(b);
   if(G.escudo.apara(b,c,p)){if(pode(c.s,p,'tinido',420)){som(b,'hit');c.tinido=c.time;fala(b,'APAROU!')}return a*.1}
   c.costas+=a;
  }
  return a;
 }
 const API={step,atual,dano,GOLPES:G,ORDEM,ACH,PATA,COR,estado:b=>estados.get(b),cancela:b=>estados.delete(b),
  comeca:(b,nome)=>comeca(b,estado(b),nome),
  nomes:id=>(ORDEM[id]||[]).map(k=>G[k].nome),ficha:id=>(ORDEM[id]||[]).map(k=>[G[k].nome,G[k].texto]),
  solta:b=>!!atual(b)?.solto,oculta:b=>!!atual(b)?.oculto,passos:b=>F((estados.get(b)?.milhas||0)/7),
  util:{rnd,u01,mist,suave,volta,limites,herois,pe,alvo}};
 g.MXFeras=API;
})(globalThis);
