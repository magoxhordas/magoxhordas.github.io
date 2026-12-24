/* Golpes próprios dos dois colossos: o Gigante de Gelo (onda 15) e o Balrog (onda 25).
   Gigante: bola de neve que rola e quica, deslize de curling e jaula de cristal com um vão.
   Balrog: corda de fogo para pular, fenda que persegue e explode, e três arautos dos quais só um é real.
   Quem chama a vez de cada golpe é boss-duels.js. Tudo o que o golpe cria mora dentro dele (c.d): se ele
   é interrompido, nada fica para trás na arena. */
(function(g){
 'use strict';
 const {round:R,floor:F,ceil:C,abs:A,min,max,sin,cos,hypot,atan2,sqrt,PI}=Math,TAU=PI*2;
 const u01=k=>max(0,min(1,k)),mist=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a);
 const suave=k=>{k=u01(k);return k*k*(3-2*k)};
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const CFG=Object.freeze({
  // pe: do centro da colisão até a sola · plano: achatamento do chão visto de cima.
  pe:Object.freeze({boss_frost:42,boss_balrog:29}),plano:.72,
  bola:{arma:1080,vel:330,velF:400,trechos:2,trechosF:3,total:840,totalF:1180,de:17,ate:36,longe:66,dano:.5,gelo:480,joga:46,estouro:80,danoFim:.5,folga:620},
  curling:{arma:980,vel:520,velF:600,trechos:3,trechosF:4,total:1180,totalF:1640,rx:48,ry:34,dano:.6,joga:92,tonto:1250},
  jaula:{arma:860,pavio:1950,pavioF:1600,raio:106,postes:14,vao:2,poste:13,danoPoste:.25,dano:.75,segunda:620},
  corda:{arma:950,volta:1550,voltas:2,voltasF:3,de:44,alc:236,atraso:.62,dano:.55,anda:62},
  fenda:{arma:800,caca:2300,vel:182,vira:2.35,passo:15,espera:260,cada:22,sobe:430,raio:27,dano:.6,abre:.62},
  arautos:{some:430,chega:900,mira:640,entre:520,raio:156,alc:320,larg:22,dano:.55,vem:.6}
 });
 const NOMES={boss_frost:['Bola de neve','Pedra de curling','Jaula de cristal'],boss_balrog:['Corda de fogo','Rachadura gulosa','Três arautos']};
 const GOLPES={boss_frost:['bola','curling','jaula'],boss_balrog:['corda','fenda','arautos']};
 const AVISOS={bola:'❄ GUERRA DE BOLA DE NEVE!',curling:'❄ CURLING! SAIA DA PISTA!',jaula:'❄ JAULA DE CRISTAL · ACHE O VÃO!',
  corda:'🔥 PULA CORDA, NANICO!',fenda:'🔥 A RACHADURA TEM FOME · CORRA!',arautos:'🔥 TRÊS ARAUTOS · SÓ UM TEM SOMBRA!'};
 const GELO=['#f4fdff','#a6e6ff','#5bb6ec','#1b4a7c'],LAVA=['#fff5b8','#ffce45','#fd7a22','#c7290f','#4a0d14'];
 const limites=()=>g.MXWorld?.bounds||{l:40,r:(g.MXWorld?.w||W)-40,t:200,b:(g.MXWorld?.h||H)-40};
 const dentro=(x,y,m=26)=>{const b=limites();return {x:max(b.l+m,min(b.r-m,x)),y:max(b.t+m*.8,min(b.b-m*.75,y))}};
 const herois=()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
 const S=()=>g.MXSinais,P=()=>g.MXPixelFx,calmo=()=>g.MXWorld?.cfg?.motion,som=(n,c)=>g.Audio?.reforged?.(n,c.id);
 const treme=(f,ms)=>{if(typeof triggerScreenShake==='function')triggerScreenShake(f,ms)};
 // Mesmo teto dos outros golpes extras: nenhum impacto sozinho leva mais de 17,5% da vida.
 const fere=(b,c,p,k)=>danoChefe(b,p,min(b.damage*k,p.maxHp*(c.rage?.175:.145)));
 const esquiva=p=>p._dashActive||p.inv;
 const empurra=(p,x,y,n)=>{if(n>=20&&g.MXDevorador)return void g.MXDevorador.lanca(p,x*n,y*n,220,false);p.x+=x*n;p.y+=y*n;if(typeof clampCampaignEntity==='function')clampCampaignEntity(p,p.radius)};
 const congela=(p,ms)=>{p.frozen=true;p.frozenTimer=max(p.frozenTimer||0,ms)};
 function espalha(c,x,y,n,forca,cor,alto=1){
  if(g.MXWorld?.cfg?.particles===false||calmo())return;const l=c.d.graos;
  for(let i=0;i<n&&l.length<150;i++)l.push({x,y,dx:rnd(-1,1)*forca,dy:rnd(-.5,.6)*forca,ms:-rnd(0,50),dur:rnd(300,660),s:2+F(rnd(0,3))*2,h:rnd(.4,1.1)*forca*alto,c:cor[i%cor.length]});
 }

 /* ── Montagem ── */
 function plano(b,px,py,id,i,base){
  const nome=GOLPES[id][i],k=CFG[nome],c=Object.assign(base,{nova:nome,name:NOMES[id][i],hits:[],d:{graos:[]}}),d=c.d,f=c.rage;
  if(nome==='bola'){
   const o=dentro(b.x+c.ux*k.longe,b.y+34+c.uy*k.longe*.6,34);d.rota=g.MXBorralho.rota(o.x,o.y,atan2(py+8-o.y,px-o.x),f?k.trechosF:k.trechos,f?k.totalF:k.total,38);
   d.vel=f?k.velF:k.vel;d.total=d.rota.reduce((s,q)=>s+q.d,0);c.beats=[k.arma,k.arma+d.total/d.vel*1000];c.folga=k.folga;d.pegos=new Set();
  }else if(nome==='curling'){
   d.rota=g.MXBorralho.rota(b.x,b.y,c.a,f?k.trechosF:k.trechos,f?k.totalF:k.total,56);
   d.vel=f?k.velF:k.vel;d.total=d.rota.reduce((s,q)=>s+q.d,0);c.beats=[k.arma,k.arma+d.total/d.vel*1000];c.folga=k.tonto;d.pegos=new Set();
  }else if(nome==='jaula'){
   const pavio=f?k.pavioF:k.pavio;d.jaulas=[jaula(px,py,0,pavio,b)];c.beats=[k.arma,k.arma+pavio];
   if(f){const t=k.arma+pavio+80;d.jaulas.push({espera:t,pavio});c.beats.push(t+k.segunda,t+k.segunda+pavio)}
  }else if(nome==='corda'){
   d.lado=Math.random()<.5?-1:1;d.voltas=f?k.voltasF:k.voltas;d.cordas=f?[0,PI]:[0];d.ini=c.a+PI*(f?.5:1);d.ang=d.ini;
   c.beats=[k.arma,k.arma+d.voltas*k.volta];
  }else if(nome==='fenda'){
   d.trilhas=(f?[-k.abre,k.abre]:[0]).map(s=>({x:b.x+cos(c.a+s)*34,y:b.y+30+sin(c.a+s)*20,a:c.a+s,resto:0,pts:[],mordeu:new Set()}));d.fere=new Set();
   d.explode=k.arma+k.caca+k.espera;c.beats=[k.arma,d.explode,d.explode+F(k.caca/1000*k.vel/k.passo)*k.cada+k.sobe*.5];
  }else{
   const n=3,ordem=[0,1,2].sort(()=>Math.random()-.5);d.real=F(Math.random()*n);d.ordem=ordem;d.golpes=[];d.spots=null;
   for(let j=0;j<n;j++)d.golpes.push({t:k.chega+k.mira+j*k.entre,quem:[ordem[j]]});
   if(f)d.golpes.push({t:k.chega+k.mira+n*k.entre+220,quem:[0,1,2]});
   c.beats=d.golpes.map(q=>q.t);
  }
  c.first=c.beats[0];c.last=c.beats.at(-1);
  if(typeof spawnLevelUpNotice==='function')spawnLevelUpNotice(b.x,b.y-104,AVISOS[nome],0);
  return c;
 }
 /* Postes em volta do herói, com um vão. O vão nunca fica virado para a borda da arena. */
 function jaula(x,y,t0,pavio,b){
  const k=CFG.jaula,n=k.postes,lim=limites(),o={x:max(lim.l+k.raio,min(lim.r-k.raio,x)),y:max(lim.t+k.raio*CFG.plano,min(lim.b-k.raio*CFG.plano*.9,y))};
  const livre=a=>{const q=dentro(o.x+cos(a)*(k.raio+60),o.y+sin(a)*(k.raio+60)*CFG.plano,18);return hypot(q.x-o.x,(q.y-o.y)/CFG.plano)};
  let melhor=0,nota=-1;for(let i=0;i<n;i++){const a=(i+.5)*TAU/n,v=livre(a)+(b?hypot(o.x+cos(a)*k.raio-b.x,o.y+sin(a)*k.raio*CFG.plano-b.y)*.12:0)+Math.random()*70;if(v>nota){nota=v;melhor=i}}
  const postes=[];for(let i=0;i<n;i++){const j=((i-melhor)%n+n)%n;if(j<k.vao)continue;const a=(i+.5-(k.vao-1)/2)*TAU/n;postes.push({x:o.x+cos(a)*k.raio,y:o.y+sin(a)*k.raio*CFG.plano,i,v:(i*7)%3})}
  const av=(melhor+.5)*TAU/n;return {x:o.x,y:o.y,t0,arma:t0?k.segunda:k.arma,pavio,postes,vao:{x:o.x+cos(av)*k.raio,y:o.y+sin(av)*k.raio*CFG.plano},pegos:new Set()};
 }
 /* Onde está quem percorre a rota depois de andar `d`: posição, ângulo e trecho. */
 function naRota(rota,d){for(let i=0;i<rota.length;i++){const q=rota[i];if(d<=q.d||i===rota.length-1){const e=min(d,q.d);return {x:q.x+cos(q.a)*e,y:q.y+sin(q.a)*e,a:q.a,i}}d-=q.d}return rota[0]}

 /* ── Passo a passo: `antes` é o relógio do golpe no quadro anterior ── */
 function avanca(b,c,antes){
  const ms=c.time-antes,l=c.d.graos;for(let i=l.length-1;i>=0;i--)if((l[i].ms+=ms)>=l[i].dur)l.splice(i,1);
  VEZ[c.nova](b,c,c.time,antes,ms/1000);
 }
 const cruza=(antes,m,t)=>antes<t&&m>=t;
 const VEZ={
  bola(b,c,m,antes,dt){
   const k=CFG.bola,d=c.d;
   if(m<k.arma){if(F(m/60)!==F(antes/60)){const o=d.rota[0],a=rnd(0,TAU);espalha(c,o.x+cos(a)*46,o.y+sin(a)*20,1,14,GELO,.5)}return}
   if(cruza(antes,m,k.arma)){som('hit',c);treme(6,170);espalha(c,d.rota[0].x,d.rota[0].y-12,16,70,GELO)}
   if(d.fim)return;
   const e=min(d.total,(m-k.arma)/1000*d.vel),q=naRota(d.rota,e),r=mist(k.de,k.ate,e/d.total);
   if(d.trecho!=null&&q.i!==d.trecho){d.pegos.clear();som('hit',c);treme(7,190);espalha(c,q.x,q.y,18,90,GELO)}
   d.trecho=q.i;d.b={...q,r,giro:e/(r*.9)};
   if(F(m/50)!==F(antes/50))espalha(c,q.x-cos(q.a)*r*.6,q.y+4,1,26,GELO,.5);
   for(const p of herois())if(!d.pegos.has(p)&&!esquiva(p)&&S().noElipse(p,q.x,q.y,r*.95,r*.72)){d.pegos.add(p);fere(b,c,p,k.dano);const s=(p.x-q.x)*-sin(q.a)+(p.y-q.y)*cos(q.a)<0?-1:1;empurra(p,-sin(q.a)*s,cos(q.a)*s,k.joga);congela(p,k.gelo)}
   if(e>=d.total){
    d.fim=m;som('rupture',c);treme(10,280);espalha(c,q.x,q.y-10,40,150,GELO,1.2);
    for(const p of herois())if(!esquiva(p)&&S().noElipse(p,q.x,q.y,k.estouro,k.estouro*CFG.plano))fere(b,c,p,k.danoFim);
   }
  },
  curling(b,c,m,antes){
   const k=CFG.curling,d=c.d;if(m<k.arma)return;
   if(cruza(antes,m,k.arma)){som('dash',c);treme(6,160)}
   if(d.fim)return;
   const e=min(d.total,(m-k.arma)/1000*d.vel),q=naRota(d.rota,e);b.x=q.x;b.y=q.y;b.flashTimer=0;
   if(d.trecho!=null&&q.i!==d.trecho){d.pegos.clear();som('hit',c);treme(9,220);espalha(c,q.x,q.y+20,20,110,GELO)}
   d.trecho=q.i;d.andou=e;
   if(F(m/34)!==F(antes/34))espalha(c,q.x-cos(q.a)*34,q.y+38,2,52,GELO,.6);
   for(const p of herois())if(!d.pegos.has(p)&&!esquiva(p)&&S().noElipse(p,q.x,q.y+22,k.rx,k.ry)){d.pegos.add(p);fere(b,c,p,k.dano);const s=(p.x-q.x)*-sin(q.a)+(p.y-q.y-22)*cos(q.a)<0?-1:1;empurra(p,cos(q.a)*.5-sin(q.a)*s*.85,sin(q.a)*.5+cos(q.a)*s*.85,k.joga)}
   if(e>=d.total){d.fim=m;som('rupture',c);treme(11,300);espalha(c,b.x,b.y+30,26,120,GELO);if(typeof spawnLevelUpNotice==='function')spawnLevelUpNotice(b.x,b.y-104,'FICOU TONTO · BATA NELE!',0)}
  },
  jaula(b,c,m,antes){
   const k=CFG.jaula,d=c.d;
   for(let i=0;i<d.jaulas.length;i++){
    let q=d.jaulas[i];
    if(q.espera!=null){if(m<q.espera)continue;const p=herois()[0]||b;q=d.jaulas[i]=jaula(p.x,p.y,q.espera,q.pavio,b);som('windup',c)}
    const sobe=q.t0+q.arma,fim=sobe+q.pavio;
    if(cruza(antes,m,sobe)){som('hit',c);treme(7,220);for(const o of q.postes){espalha(c,o.x,o.y,3,40,GELO);for(const p of herois())if(!q.pegos.has(p)&&!esquiva(p)&&hypot(p.x-o.x,(p.y-o.y)/CFG.plano)<k.poste+p.radius*.5){q.pegos.add(p);fere(b,c,p,k.danoPoste)}}}
    if(m>=sobe&&m<fim)for(const o of q.postes)for(const p of herois()){ // poste é parede; a esquiva passa por ele
     if(p._dashActive)continue;const dx=p.x-o.x,dy=(p.y-o.y)/CFG.plano,l=hypot(dx,dy),n=k.poste+p.radius*.62;
     if(l<n){const a=l>.5?atan2(dy,dx):atan2((q.y-o.y),q.x-o.x);p.x=o.x+cos(a)*n;p.y=o.y+sin(a)*n*CFG.plano;if(typeof clampCampaignEntity==='function')clampCampaignEntity(p,p.radius)}
    }
    if(cruza(antes,m,fim)){
     som('rupture',c);treme(13,360);for(const o of q.postes)espalha(c,o.x,o.y-16,6,110,GELO,1.1);
     for(const p of herois())if(!esquiva(p)&&S().noElipse(p,q.x,q.y,k.raio+4,(k.raio+4)*CFG.plano)){fere(b,c,p,k.dano);congela(p,500)}
    }
   }
  },
  corda(b,c,m,antes,dt){
   const k=CFG.corda,d=c.d;if(m<k.arma)return;
   if(cruza(antes,m,k.arma)){som('dash',c);treme(5,140)}
   if(m>c.last){if(!d.fim){d.fim=m;som('hit',c)}return}
   if(c.rage){const p=herois().sort((a,z)=>hypot(a.x-b.x,a.y-b.y)-hypot(z.x-b.x,z.y-b.y))[0];if(p){const l=hypot(p.x-b.x,p.y-b.y);if(l>70){b.x+=(p.x-b.x)/l*k.anda*dt;b.y+=(p.y-b.y)/l*k.anda*dt;const o=dentro(b.x,b.y,50);b.x=o.x;b.y=o.y}}}
   const giro=t=>d.ini+d.lado*TAU*max(0,t-k.arma)/k.volta,de=giro(antes);d.ang=giro(m);
   if(F(m/k.volta*2)!==F(antes/k.volta*2))som('dash',c);
   for(const p of herois()){
    const dx=p.x-b.x,dy=(p.y-b.y-CFG.pe[c.id]+6)/CFG.plano,l=hypot(dx,dy);if(l<k.de-6||l>k.alc+p.radius*.5||esquiva(p))continue;
    const folga=(p.radius*.45+5)/l,alvo=atan2(dy,dx)+d.lado*atraso(l);
    // A corda passou por cima do herói entre um quadro e outro?
    for(const s of d.cordas){let v=(alvo-de-s)*d.lado;v=((v+folga)%TAU+TAU)%TAU-folga;if(v>=-folga&&v<=(d.ang-de)*d.lado+folga&&!(d.livre?.get(p)>m)){(d.livre??=new Map()).set(p,m+420);fere(b,c,p,k.dano);empurra(p,dx/l,dy/l*CFG.plano,24);espalha(c,p.x,p.y,8,50,LAVA);break}}
   }
  },
  fenda(b,c,m,antes,dt){
   const k=CFG.fenda,d=c.d;if(m<k.arma)return;
   if(cruza(antes,m,k.arma)){som('hit',c);treme(9,240);espalha(c,b.x,b.y+32,24,90,LAVA)}
   if(m<k.arma+k.caca){
    for(const q of d.trilhas){
     const p=herois().sort((a,z)=>hypot(a.x-q.x,a.y-q.y)-hypot(z.x-q.x,z.y-q.y))[0];
     if(p){let v=atan2(p.y+8-q.y,p.x-q.x)-q.a;v=atan2(sin(v),cos(v));q.a+=max(-k.vira*dt,min(k.vira*dt,v))}
     // Vai aos trancos: a rachadura abre em zigue-zague.
     const passo=k.vel*dt,o=dentro(q.x+cos(q.a)*passo,q.y+sin(q.a)*passo*.9,14);q.x=o.x;q.y=o.y;q.resto+=passo;
     while(q.resto>=k.passo){q.resto-=k.passo;const n=q.pts.length,z=(n%2?1:-1)*(3+(n*5)%6);q.pts.push({x:q.x-sin(q.a)*z,y:q.y+cos(q.a)*z,t:m,n});espalha(c,q.x,q.y,1,26,LAVA,.5)}
     for(const p of herois())if(!q.mordeu.has(p)&&!esquiva(p)&&S().noElipse(p,q.x,q.y,20,15)){q.mordeu.add(p);fere(b,c,p,.25)}
    }
    if(F(m/420)!==F(antes/420)){som('step',c);treme(3,90)}
    return;
   }
   if(!d.marcado){d.marcado=true;const n=max(...d.trilhas.map(q=>q.pts.length));c.beats[2]=c.last=max(d.explode+1,d.explode+n*k.cada+k.sobe*.5);if(typeof spawnLevelUpNotice==='function')spawnLevelUpNotice(b.x,b.y-104,'A RACHADURA ARROTOU!',0)}
   for(const q of d.trilhas)for(const o of q.pts){
    const t=d.explode+o.n*k.cada;
    if(cruza(antes,m,t)){o.sobe=t;espalha(c,o.x,o.y,2,46,LAVA);if(o.n%7===0){som('hit',c);treme(6,130)}}
    if(o.sobe&&m-o.sobe<k.sobe*.62)for(const p of herois())if(!d.fere.has(p)&&!esquiva(p)&&S().noElipse(p,o.x,o.y,k.raio,k.raio*CFG.plano)){d.fere.add(p);fere(b,c,p,k.dano)}
   }
  },
  arautos(b,c,m,antes){
   const k=CFG.arautos,d=c.d;
   if(antes<=0)espalha(c,b.x,b.y-20,20,60,LAVA);
   if(!d.spots&&m>=k.some){
    const p=herois()[0]||b,lim=limites();let melhor=null;
    // Procura a volta em que os três cabem na arena e nenhum corpo fica na frente do herói.
    for(let v=0;v<12;v++){const a0=v/12*TAU/3,l=[0,1,2].map(i=>{const a=a0+i*TAU/3,x=p.x+cos(a)*k.raio,y=p.y-14+sin(a)*k.raio*.8,o=dentro(x,y,52);return {...o,erro:hypot(o.x-x,o.y-y)+(A(o.x-p.x)<84&&o.y>p.y-20&&o.y<p.y+128?240:0)}}),e=l.reduce((s,q)=>s+q.erro,0)+Math.random()*8;if(!melhor||e<melhor.e)melhor={e,l}}
    d.spots=melhor.l;const q=d.spots[d.real];b.x=q.x;b.y=q.y;som('dash',c);for(const o of d.spots)espalha(c,o.x,o.y+20,14,60,LAVA);
   }
   if(!d.spots)return;
   for(const q of d.golpes){
    if(!q.mira&&m>=q.t-k.mira){const p=herois()[0]||b;q.mira=q.quem.map(i=>{const o=d.spots[i],y=o.y+CFG.pe[c.id]-8;return {i,x:o.x,y,a:atan2(p.y+8-y,p.x-o.x)}});for(const o of q.mira)d.spots[o.i].vira=cos(o.a)<0;som('dash',c)}
    if(cruza(antes,m,q.t)){
     q.foi=true;som('hit',c);treme(8,190);const pegos=new Set();
     for(const o of q.mira){for(let e=60;e<k.alc;e+=50)espalha(c,o.x+cos(o.a)*e,o.y+sin(o.a)*e,2,34,LAVA);
      for(const p of herois())if(!pegos.has(p)&&!esquiva(p)&&S().naFaixa(p,o.x,o.y,o.a,k.alc,k.larg)){pegos.add(p);fere(b,c,p,k.dano);empurra(p,cos(o.a),sin(o.a),30)}}
    }
   }
   if(!d.cinza&&m>c.last+160){d.cinza=m;d.spots.forEach((o,i)=>{if(i!==d.real)espalha(c,o.x,o.y,16,44,['#6d6470','#4a4350','#fd7a22'])})}
  }
 };
 /* A ponta da corda chega atrasada: quanto mais longe da mão, mais para trás. */
 const atraso=l=>CFG.corda.atraso*(max(0,l-CFG.corda.de)/CFG.corda.alc)**1.25;

 /* ── Pinturas guardadas: cada peça é pintada uma vez e reaproveitada ── */
 const pecas={};
 function peca(nome,w,h,pinta){
  if(pecas[nome]!==undefined)return pecas[nome];if(typeof document==='undefined')return null;
  const t=document.createElement('canvas');t.width=w;t.height=h;const c=t.getContext('2d');if(!c)return pecas[nome]=null;pinta(c);return pecas[nome]=t;
 }
 /* Bola de neve com cara de boneco: cenoura, carvão e um galho espetado. A cara gira, a luz não. */
 function pintaBola(passo){
  const r=17;return peca('bola'+passo,r*2+10,r*2+10,c=>{
   const o=r+5,a=passo/8*TAU,no=(x,y)=>[o+x*cos(a)-y*sin(a),o+x*sin(a)+y*cos(a)];
   {const [x,y]=no(-r+3,-6),[u,v]=no(-r-4,-10);P().line(c,x,y,u,v,2,'#4a2f1c')}
   for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=hypot(x,y);if(d>r+.3)continue;const l=(-x*.6-y*.8)/r,n=((x*7+y*13)%5+5)%5;c.fillStyle=d>r-1?'#1b4a7c':l>.42?'#ffffff':l>.02?(n===0?'#ffffff':'#e4f6ff'):l>-.42?(n===0?'#e4f6ff':'#b7e2f7'):'#7fb9de';c.fillRect(o+x,o+y,1,1)}
   for(const [x,y] of [[-5,-5],[5,-5],[-7,5],[-3,8],[2,8],[6,5]]){const [u,v]=no(x,y);c.fillStyle='#17202f';c.fillRect(R(u)-1,R(v)-1,3,3);c.fillStyle='#4a5a74';c.fillRect(R(u)-1,R(v)-1,1,1)}
   {const [x,y]=no(0,0),[u,v]=no(9,2);P().line(c,x,y,u,v,4,'#b34a12');P().line(c,x,y-1,u,v-1,2,'#ff9a3c')}
  });
 }
 /* Cristal da jaula: três faces (luz, corpo e sombra), trincas, dois brotos e um monte de neve no pé. */
 const POSTE=[[33,7,2],[38,8,-3],[28,6,3]];
 function lasca(c,x0,pe,h,w,inclina,q){
  for(let j=0;j<h;j++){
   const u=j/h,s=u>.7?(1-u)/.3:.8+.2*(u/.7),e=max(0,R(w*s)),X=R(x0+inclina*u),Y=pe-j,quina=R(e*(.1+.35*u));
   c.fillStyle=q[0];c.fillRect(X-e-1,Y,e*2+3,1);c.fillStyle=q[2];c.fillRect(X-e,Y,e*2+1,1);
   c.fillStyle=q[3];c.fillRect(X-e,Y,max(1,e-quina),1);c.fillStyle=q[1];c.fillRect(X+R(e*.45),Y,e-R(e*.45)+1,1);
   if(e>2&&j%2===0&&u<.72){c.fillStyle=q[2];c.fillRect(X-quina-1,Y,1,1)}
  }
  c.fillStyle=q[4];for(let j=R(h*.18);j<h*.66;j++){const u=j/h;if(j%7<5)c.fillRect(R(x0+inclina*u)-R(w*(.8+.2*u))+1,pe-j,1,1)}
  c.fillStyle=q[1];for(let i=0;i<4;i++)c.fillRect(R(x0-w*.3+i),R(pe-h*.34+(i%2)-i),1,1);
  c.fillStyle=q[4];c.fillRect(R(x0+inclina)-1,pe-h+2,1,2);
 }
 const pintaPoste=(v,aceso)=>peca('poste'+v+(aceso?'a':''),34,48,c=>{
  const [h,w,l]=POSTE[v],q=aceso?['#2f7fb8','#7fd0f5','#c3efff','#eefcff','#ffffff']:['#10294a','#2a6ca6','#4f9fd6','#8fd3f5','#e8fbff'];
  lasca(c,8,44,R(h*.5),3,-3,q);lasca(c,26,44,R(h*.38),3,3,q);lasca(c,17,45,h,w,l,q);
  for(let x=3;x<31;x++){const m=R(2.2+1.6*sin(x*.9+v)+1.2*sin(x*2.3));if(m<1)continue;c.fillStyle='#7fb9de';c.fillRect(x,46-m+1,1,m);c.fillStyle='#eaf8ff';c.fillRect(x,46-m,1,max(1,m-1))}
 });
 /* Labareda: três línguas que balançam, em oito quadros. */
 const pintaFogo=i=>peca('fogo'+i,26,44,c=>{
  const lingua=(x0,h,w,fase,cor)=>{for(let j=0;j<h;j++){const u=j/h,e=w*sqrt(1-u)*(1-.25*u),x=x0+sin(u*4.2+fase)*3.2*u;c.fillStyle=cor;c.fillRect(R(x-e),42-j,max(1,R(e*2)),1)}};
  const f=i/8*TAU,b=n=>sin(f+n*2.1);
  for(const [k,cor] of [[1,'#8a1a12'],[.86,LAVA[3]],[.7,LAVA[2]],[.48,LAVA[1]],[.26,LAVA[0]]]){lingua(7,(24+4*b(0))*k,5*k,f+1,cor);lingua(19,(21+4*b(1))*k,5*k,f+3,cor);lingua(13,(38+3*b(2))*k,7.5*k,f,cor)}
  c.fillStyle=LAVA[1];c.fillRect(R(9+b(3)*4),R(6+b(1)*3),1,2);c.fillStyle=LAVA[2];c.fillRect(R(18+b(0)*3),R(11+b(2)*4),1,2);
 });
 /* Silhueta de brasa do arauto: o quadro do sprite recoberto de fogo, um por pose. */
 const brasas=new Map(),pintaFornalha=()=>peca('fornalha',64,64,c=>{
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){const v=(y-8)/46+(((x&1)^(y&1))?.055:-.055)+((x*5+y*3)%7===0?.04:0);c.fillStyle=v<.24?'#ffce45':v<.5?'#fd7a22':v<.78?'#c7290f':'#5e0b1d';c.fillRect(x,y,1,1)}
 });
 function brasa(im){
  let t=brasas.get(im);if(t!==undefined)return t;const fogo=pintaFornalha();if(!fogo)return null;
  t=document.createElement('canvas');t.width=t.height=64;const c=t.getContext('2d');if(!c){brasas.set(im,null);return null}
  c.drawImage(im,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=.55;c.drawImage(fogo,0,0);brasas.set(im,t);return t;
 }

 /* ── Desenho no chão, embaixo de todo mundo ── */
 function under(ctx,b,c){CHAO[c.nova](ctx,b,c,c.time)}
 function pista(ctx,rota,larg,k,total){let falta=total*min(1,k*1.5);for(const q of rota){if(q.d<8||falta<=0)continue;const l=min(q.d,falta);S().faixa(ctx,q.x,q.y,q.a,l,larg,k);falta-=q.d}}
 function risco(ctx,rota,ate,largo,alfa,cores){ // marca que fica no chão por onde ele passou
  ctx.save();let d=max(0,ate-420);for(;d<ate;d+=9){const q=naRota(rota,d),k=1-(ate-d)/420,n=F(d/9);ctx.globalAlpha=alfa*k;const o=((n*37)%11-5)/5*largo*.35;box(ctx,q.x-sin(q.a)*o-8,q.y+cos(q.a)*o*.8-3,16,6,cores[n%cores.length]);if(n%3===0)box(ctx,q.x+sin(q.a)*largo*.8-3,q.y-cos(q.a)*largo*.6-1,6,3,cores[0])}ctx.restore();
 }
 const CHAO={
  bola(ctx,b,c,m){
   const k=CFG.bola,d=c.d;
   if(m<k.arma)return pista(ctx,d.rota,24,m/k.arma,d.total);
   const e=min(d.total,(m-k.arma)/1000*d.vel);ctx.save();if(d.fim)ctx.globalAlpha=max(0,1-(m-d.fim)/500);risco(ctx,d.rota,e,26,.75,['#ffffff','#d3f0fd','#a6dcf5']);ctx.restore();
   const q=naRota(d.rota,d.total),falta=(d.total-e)/d.vel*1000;if(!d.fim&&falta<760)S().elipse(ctx,q.x,q.y,k.estouro,k.estouro*CFG.plano,1-falta/760);
   if(d.b&&!d.fim)sombra(ctx,d.b.x,d.b.y+d.b.r*.55,d.b.r*.95,d.b.r*.34);
  },
  curling(ctx,b,c,m){
   const k=CFG.curling,d=c.d;
   if(m<k.arma)return pista(ctx,d.rota.map(q=>({...q,y:q.y+30})),k.ry,m/k.arma,d.total);
   ctx.save();ctx.translate(0,36);if(d.fim)ctx.globalAlpha=max(0,1-(m-d.fim)/900);risco(ctx,d.rota,d.andou||0,40,.8,['#f4fdff','#a6e6ff','#7fcdf2']);ctx.restore();
  },
  jaula(ctx,b,c,m){
   const k=CFG.jaula;
   for(const q of c.d.jaulas){
    if(q.espera!=null)continue;const sobe=q.t0+q.arma,fim=sobe+q.pavio;if(m<q.t0||m>fim)continue;
    if(m<sobe){const u=(m-q.t0)/q.arma;ctx.save();ctx.globalAlpha=.5+.5*u;for(const o of q.postes){P().ring(ctx,o.x,o.y,15*(1.5-.5*u),10*(1.5-.5*u),F(m/80)%2&&u>.7?'#ffffff':'#7fdcff',2,.4,u*2,6);box(ctx,o.x-1,o.y-R(u*5),3,2+R(u*5),'#d8f7ff')}ctx.restore()}
    else{const u=(m-sobe)/q.pavio;S().elipse(ctx,q.x,q.y,k.raio-16,(k.raio-16)*CFG.plano,u)}
    // Setas saindo pelo vão, para mostrar a porta.
    const a=atan2((q.vao.y-q.y)/CFG.plano,q.vao.x-q.x),u=(m/420)%1;ctx.save();
    for(let i=0;i<3;i++){const v=(u+i/3)%1,l=k.raio-34+v*78,x=q.x+cos(a)*l,y=q.y+sin(a)*l*CFG.plano;ctx.globalAlpha=sin(PI*v);for(let j=0;j<4;j++)for(const s of [-1,1])box(ctx,x-cos(a)*j*3-sin(a)*s*j*3-2,y-sin(a)*j*3*CFG.plano+cos(a)*s*j*3-2,4,4,'#eafcff')}
    ctx.restore();
   }
  },
  corda(ctx,b,c,m){
   const k=CFG.corda,d=c.d,y=b.y+CFG.pe[c.id]-6;if(m>c.last+200)return;
   const u=m/k.arma;ctx.save();ctx.globalAlpha=m<k.arma?.4+.5*u:.5;P().ring(ctx,b.x,y,k.alc,k.alc*CFG.plano,F(m/90)%2&&u>.7&&u<1?'#fff0c8':'#ff6f58',3,.4,m*.0006*d.lado);ctx.restore();
   if(m<k.arma){ // mostra de onde a corda sai e para que lado gira
    for(const s of d.cordas){const a=d.ini+s;ctx.save();ctx.globalAlpha=.35+.5*u;for(let e=k.de;e<k.alc*min(1,u*1.4);e+=13)box(ctx,b.x+cos(a)*e-3,y+sin(a)*e*CFG.plano-1,7,3,'#ffb27a');
     for(let i=1;i<5;i++){const v=a+d.lado*(.16*i+(m/300%1)*.16);box(ctx,b.x+cos(v)*k.alc*.94-2,y+sin(v)*k.alc*.94*CFG.plano-2,5,4,'#ffe06a')}ctx.restore()}
   }else if(!d.fim)for(const s of d.cordas)for(let e=k.de;e<k.alc;e+=16){const a=d.ang+s-d.lado*atraso(e);ctx.save();ctx.globalAlpha=.28;box(ctx,b.x+cos(a)*e-5,y+sin(a)*e*CFG.plano+5,12,5,'#1a0508');ctx.restore()}
  },
  fenda(ctx,b,c,m){
   const k=CFG.fenda,d=c.d;
   if(m<k.arma){const u=m/k.arma;for(const q of d.trilhas)S().faixa(ctx,q.x,q.y,q.a,90,16,u);return}
   for(const q of d.trilhas){
    let a=null;for(const o of q.pts){
     const quente=m>=k.arma+k.caca,fria=o.sobe?u01((m-o.sobe-k.sobe)/500):0;if(fria>=1){a=o;continue}
     ctx.save();ctx.globalAlpha=1-fria;const l=a||o,pisca=quente&&F(m/70)%2;
     P().line(ctx,l.x,l.y,o.x,o.y,10,'#1a0508');P().line(ctx,l.x,l.y,o.x,o.y,6,pisca?'#ffce45':'#c7290f');P().line(ctx,l.x,l.y,o.x,o.y,2,pisca?'#fff5b8':'#fd7a22');
     const s=o.n%2?1:-1,r=5+(o.n*3)%8;box(ctx,o.x+s*r-2,o.y-s*3,5,3,'#1a0508');box(ctx,o.x+s*(r+4)-1,o.y-s*6,3,2,'#1a0508');
     if(quente&&!o.sobe&&o.n%2===0){ctx.globalAlpha=.75;P().ring(ctx,o.x,o.y,k.raio,k.raio*CFG.plano,pisca?'#fff0c8':'#ff6f58',2,.55,o.n,7)}
     ctx.restore();a=o;
    }
    if(m<k.arma+k.caca){const j=F(m/90)%2*2;for(const [x,y,w,h,z] of [[-13,-7,26,14,'#1a0508'],[-10,-5,20,10,'#c7290f'],[-6,-3,12,6,'#ffce45']])box(ctx,q.x+x,q.y+y-j/2,w,h+j,z);
     for(let i=0;i<4;i++){box(ctx,q.x-10+i*6,q.y-7-j,3,5,'#3a1c18');box(ctx,q.x-8+i*6,q.y+3+j,3,5,'#3a1c18')}} // os dentes de pedra da fenda
   }
  },
  arautos(ctx,b,c,m){
   const k=CFG.arautos,d=c.d;if(!d.spots){return}
   d.spots.forEach((o,i)=>{if(i===d.real||d.cinza)return;if(m<k.chega){const u=(m-k.some)/(k.chega-k.some);P().ring(ctx,o.x,o.y+CFG.pe[c.id],40*u,12*u,'#ff8e24',3,.4,m*.004)}});
   for(const q of d.golpes)if(q.mira&&!q.foi)for(const o of q.mira)S().faixa(ctx,o.x,o.y,o.a,k.alc,k.larg,u01(1-(q.t-m)/k.mira));
  }
 };
 function sombra(c,x,y,rx,ry,k=.36){c.save();c.globalAlpha*=k;c.fillStyle='#0b1220';for(let j=-ry;j<=ry;j+=3){const l=rx*sqrt(max(0,1-(j/(ry+1.5))**2));c.fillRect(R(x-l),R(y+j),R(l*2),3)}c.restore()}

 /* ── O que fica de pé, na ordem de profundidade ── */
 function ents(ctx,b,t){
  const c=g.MXDuels?.current(b);if(!c?.nova)return [];const d=c.d,m=c.time,l=[];
  if(c.nova==='bola'){
   const k=CFG.bola;
   if(m<k.arma){const o=d.rota[0],r=k.de*suave(m/k.arma/.8);l.push({y:o.y+2,fn(){if(r<4)return;sombra(ctx,o.x,o.y+r*.55,r*.95,r*.34);bola(ctx,o.x,o.y-r*.3,r,0)}})}
   else if(d.b&&!d.fim)l.push({y:d.b.y+2,fn:()=>bola(ctx,d.b.x,d.b.y-d.b.r*.3,d.b.r,d.b.giro)});
  }else if(c.nova==='jaula')for(const q of d.jaulas){
   if(q.espera!=null)continue;const k=CFG.jaula,sobe=q.t0+q.arma,fim=sobe+q.pavio;if(m<sobe-60||m>fim)continue;
   const u=(m-sobe)/q.pavio,alto=suave((m-sobe+60)/190),bate=max(60,260*(1-u));
   for(const o of q.postes)l.push({y:o.y,fn(){const aceso=u>.25&&(m/bate+o.i*.28)%1<.36,im=pintaPoste(o.v,aceso);if(!im)return;const h=max(1,R(48*alto)),z=u>.8?(F(m/40+o.i)%2?2:-2):0;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(im,0,0,34,h,R(o.x)-34+z,R(o.y)+8-h*2,68,h*2);ctx.restore()}});
  }else if(c.nova==='corda'){
   const y=b.y+CFG.pe[c.id]-6;if(m>=CFG.corda.arma-120&&!d.fim)for(const s of d.cordas){l.push({y:y-60,fn:()=>corda(ctx,b,c,s,-1)},{y:y+60,fn:()=>corda(ctx,b,c,s,1)})}
  }else if(c.nova==='fenda')for(const q of d.trilhas)for(const o of q.pts){if(o.sobe&&m-o.sobe<CFG.fenda.sobe)l.push({y:o.y+2,fn:()=>coluna(ctx,o,(m-o.sobe)/CFG.fenda.sobe)})}
  else if(c.nova==='arautos'&&d.spots&&!d.cinza)d.spots.forEach((o,i)=>{if(i!==d.real)l.push({y:o.y,fn:()=>arauto(ctx,b,c,o,i,true)})});
  return l;
 }
 function bola(ctx,x,y,r,giro){const im=pintaBola(((F(giro/TAU*8)%8)+8)%8);if(!im)return;const l=R(r*2/34*44/2)*2;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(im,R(x-l/2),R(y-l/2),l,l);ctx.restore()}
 /* A corda em chamas: `metade` separa o que passa por trás do que passa pela frente dele. */
 function corda(ctx,b,c,s,metade){
  const k=CFG.corda,d=c.d,m=c.time,y0=b.y+CFG.pe[c.id]-6,estica=suave((m-k.arma+120)/260),solta=u01((c.last-m)/160);ctx.save();
  for(const [eco,alfa] of [[2,.2],[1,.38],[0,1]]){
   ctx.globalAlpha=alfa*solta;const pts=[],n=30;
   for(let i=0;i<=n;i++){const e=mist(16,k.alc*estica,i/n),a=d.ang+s-d.lado*(atraso(e)+eco*.09),arco=sin(PI*i/n)*10;pts.push([b.x+cos(a)*e,y0+sin(a)*e*CFG.plano-mist(44,3,suave(i/9))-arco,sin(a)<0?-1:1,i])}
   const fio=(w,q)=>{for(let i=1;i<pts.length;i++)if(pts[i][2]===metade)P().line(ctx,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],R(w*(1-.45*i/n)),q)};
   if(eco){fio(7,LAVA[3]);continue}
   fio(11,LAVA[3]);fio(8,LAVA[2]);fio(5,LAVA[1]);fio(2,LAVA[0]);
   if(!calmo())for(const [x,y,lado,i] of pts)if(lado===metade&&(i+F(m/60))%3===0)box(ctx,x-1,y-9-((i*5+F(m/60)*3)%8),3,6,i%2?LAVA[1]:LAVA[2]);
  }
  ctx.restore();
 }
 function coluna(ctx,o,u){
  ctx.save();const alto=suave(u*4)*(1-suave((u-.6)/.4)),im=pintaFogo((F(u*13)+o.n*3)%8);if(!im||alto<.04)return ctx.restore();
  // Sai do chão de baixo para cima e volta para dentro da rachadura.
  const k=.86+(o.n*13%7)*.05,h=max(1,R(44*alto)),w=R(26*k)*2;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,0,0,26,h,R(o.x)-w/2,R(o.y)+5-R(h*k)*2,w,R(h*k)*2);
  ctx.restore();
 }
 /* Um dos três. Os falsos são de brasa e não têm sombra; o de verdade é ele mesmo. */
 function arauto(ctx,b,c,o,i,falso){
  const A0=g.BalrogSprites,k=CFG.arautos,m=c.time;if(!A0)return false;
  const vez=c.d.golpes.find(q=>q.quem.includes(i)&&m<q.t+260&&m>=q.t-k.mira),nasce=u01((m-k.some)/(k.chega-k.some));
  const estado=vez?'whip':'aura',q=vez?min(8,F((m<vez.t?.66*(1-(vez.t-m)/k.mira):.66+.34*(m-vez.t)/260)*9)):F(m/110)%3,dir=vez?'left':'down',vira=vez?!o.vira:false;
  const x=o.x,y=o.y+CFG.pe[c.id],esc=b.balrogEscala,im=A0.quadro(estado,dir,q);if(!im)return false;
  const t=falso?brasa(im):im,l=R(64*esc),alto=R(64*nasce);if(!t||alto<1)return true;
  // Sobe do chão para cima, como fogo pegando.
  ctx.save();ctx.imageSmoothingEnabled=false;if(falso)ctx.globalAlpha*=.88+.12*(F(m/80+i)%2);ctx.translate(R(x),0);if(vira)ctx.scale(-1,1);
  ctx.drawImage(t,0,64-alto,64,alto,-l/2,R(y-A0.PE*esc)+l-R(alto*esc),l,R(alto*esc));ctx.restore();
  if(falso&&!calmo())for(let n=0;n<5;n++){const u=(m*.0011+n*.21+i*.3)%1;ctx.save();ctx.globalAlpha=1-u;box(ctx,x+sin(n*2.4+i)*36,y-30-u*96,4,6,n%2?LAVA[1]:LAVA[2]);ctx.restore()}
  return true;
 }

 /* ── Por cima de todos: estalo do chicote, estrelas de tontura, lascas e brasas ── */
 function over(ctx,b){
  const c=g.MXDuels?.current(b);if(!c?.nova)return;const m=c.time,d=c.d;
  if(c.nova==='arautos'&&d.spots)for(const q of d.golpes)if(q.foi&&m-q.t<240)for(const o of q.mira)estalo(ctx,o,(m-q.t)/240);
  if(c.nova==='curling'&&d.fim&&m<c.last+CFG.curling.tonto-120)for(let i=0;i<3;i++){const a=m*.006+i*TAU/3;P()?.star(ctx,b.x+cos(a)*30,b.y-78+sin(a)*9,6,.3,'#ffd75a','#fffbe0')}
  if(c.nova==='jaula')for(const q of d.jaulas){if(q.espera!=null)continue;const u=(m-q.t0-q.arma-q.pavio)/380;if(u<0||u>1)continue;ctx.save();ctx.globalAlpha=1-u;for(const o of q.postes){const v=suave(u*1.5),x=mist(o.x,q.x,v*.86),y=mist(o.y,q.y,v*.86)-16*sin(PI*v);P().line(ctx,x,y,mist(x,o.x,.22),mist(y,o.y-8,.22),5,'#5bb6ec');P().line(ctx,x,y,mist(x,o.x,.16),mist(y,o.y-8,.16),2,'#ffffff')}ctx.restore()}
  if(c.nova==='bola'&&d.fim&&m-d.fim<360){const q=naRota(d.rota,d.total),u=(m-d.fim)/360;ctx.save();ctx.globalAlpha=1-u;for(let i=0;i<9;i++){const a=i*TAU/9+.3,r0=CFG.bola.estouro*suave(u*1.6);P().line(ctx,q.x+cos(a)*r0*.55,q.y+sin(a)*r0*.4-8,q.x+cos(a)*r0,q.y+sin(a)*r0*CFG.plano-4,5,i%2?'#a6e6ff':'#ffffff')}ctx.restore()}
  ctx.save();for(const q of d.graos){if(q.ms<0)continue;const u=q.ms/q.dur;ctx.globalAlpha=1-u*u;box(ctx,q.x+q.dx*u,q.y+q.dy*u-sin(PI*u)*q.h,q.s,q.s,q.c)}ctx.restore();
 }
 function estalo(ctx,o,u){
  const l=CFG.arautos.alc,ponta=l*suave(u*3);ctx.save();ctx.globalAlpha=1-u*u;
  for(const [w,q] of [[13,LAVA[3]],[9,LAVA[2]],[5,LAVA[1]],[2,LAVA[0]]])for(let e=22;e<ponta;e+=max(2,w*.4)){const v=e/l,z=sin(v*9-u*8)*7*(1-u)*(1-v*.5),h=max(2,w*(1-v*.55));box(ctx,o.x+cos(o.a)*e-sin(o.a)*z-h/2,o.y+sin(o.a)*e+cos(o.a)*z-14*(1-v)-h/2,R(h),R(h),q)}
  P()?.star(ctx,o.x+cos(o.a)*ponta,o.y+sin(o.a)*ponta,16,.2+u*.7,LAVA[1],LAVA[0]);ctx.restore();
 }

 /* ── A pose do corpo em cada golpe. Devolve true quando ela mesma desenhou (ou escondeu) o corpo ── */
 function pose(ctx,b,c){
  const m=c.time,d=c.d,gelo=c.id==='boss_frost',atlas=gelo?g.IceGolemSprites:g.BalrogSprites,esc=gelo?b.golemEscala:b.balrogEscala;if(!atlas)return false;
  let e='idle',q=0,dir=c.dir,x=b.x,y=b.y+CFG.pe[c.id],vira=dir==='right',amassa=1;const quieto=calmo();
  switch(c.nova){
   case 'bola':{const k=CFG.bola;if(m<k.arma-230){e='aura';dir='down';vira=false;q=F(m/120)%5;y+=sin(m*.02)*2}else if(m<k.arma+420){e='hit';q=min(8,F((m-k.arma+230)/650*9));const s=m<k.arma?-6*u01((m-k.arma+230)/200):10*(1-u01((m-k.arma)/260));if(!quieto){x+=c.ux*s;y+=c.uy*s*.6}}break}
   case 'curling':{const k=CFG.curling;
    if(m<k.arma){const u=m/k.arma;e='hit';dir='down';q=4;amassa=1-.16*suave(u*1.6);if(!quieto&&u>.4)x+=F(m/45)%2?2:-2}
    // Gira como a pedra do curling: as quatro vistas em sequência.
    else if(!d.fim){const n=quieto?0:F(m/62)%4;e=n%2?'walk':'hit';dir=['down','left','up','right'][n];q=n%2?1:4;amassa=.84;y+=2}
    else{e='idle';dir='down';if(!quieto)x+=sin(m*.012)*4;amassa=1-.05*A(sin(m*.006))}
    vira=dir==='right';break}
   case 'jaula':{const z=[...d.jaulas].reverse().find(v=>v.espera==null)||d.jaulas[0],t=m-z.t0-z.arma,p=t-z.pavio;dir='down';vira=false;
    if(t<0){e='aura';q=min(4,F((1+t/z.arma)*5));if(!quieto)y-=6*suave(1+t/z.arma)}else if(p<0){e='aura';q=5+F(m/150)%3;if(!quieto)y+=F(m/90)%2}else{e='hit';q=min(8,3+F(p/70))}break}
   case 'corda':{const k=CFG.corda;e='whip';dir='down';if(m<k.arma)q=F(m/k.arma*2.9);else if(!d.fim)q=F((m-k.arma)/k.volta*9)%9;else e='idle';vira=e==='whip'&&d.lado<0;break}
   case 'fenda':{const k=CFG.fenda;dir='down';vira=false;
    if(m<k.arma){const u=m/k.arma;e='aura';q=min(4,F(u*5));if(!quieto)y-=u<.8?14*suave(u/.8):14*(1-(u-.8)/.2)}
    else if(m<k.arma+k.caca){e='lava';q=6;amassa=.9;if(!quieto)x+=F(m/60)%2?1:-1}
    else if(m<c.last){e='aura';q=3+F(m/90)%4}break}
   case 'arautos':{const k=CFG.arautos;
    if(m<k.some){const u=m/k.some;e='aura';dir='down';vira=false;q=min(8,F(u*9));const im=atlas.quadro(e,dir,q);if(!im)return false;const t=u>.35?brasa(im):im,l=R(64*esc),h=max(0,R(64*(1-suave((u-.3)/.7))));if(t&&h>0){ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(t,0,64-h,64,h,R(x-l/2),R(y-atlas.PE*esc)+l-R(h*esc),l,R(h*esc));ctx.restore()}return true}
    if(d.spots&&m<c.last+260)return arauto(ctx,b,c,Object.assign(d.spots[d.real],{x:b.x,y:b.y}),d.real,false);
    dir='down';vira=false;break}
  }
  if(amassa===1)return atlas.desenhar(ctx,R(x),R(y),dir,e,q,esc,vira);
  ctx.save();ctx.translate(0,R(y));ctx.scale(1,amassa);const foi=atlas.desenhar(ctx,R(x),0,dir,e,q,esc,vira);ctx.restore();return foi;
 }
 g.MXColossos={CFG,NOMES,plano,avanca,under,ents,over,pose,naRota,atraso};
})(globalThis);
