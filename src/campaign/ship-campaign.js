/* Navio dos Afogados: canhões da onda 27, rombos e tentáculos da 29 e o apoio dos
   canhões na luta final. O sistema de objetivos chama este módulo pela onda atual;
   o laço principal chama tick, under, ents e over para mover e desenhar. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,PI}=Math;
 const CFG=Object.freeze({
  canhao:Object.freeze({raio:24,segura:2100,perto:82,lento:.4,recuo:560,voo:640}),
  apoio:Object.freeze({segura:1050,recarga:7000}),
  bomba:Object.freeze({primeira:4200,intervalo:3700,aviso:1300,raio:46,vida:.2,dano:30,pirata:.45}),
  rombo:Object.freeze({racha:1050,abre:320,raio:40,estouro:66,vida:.2,dano:36,intervalo:720}),
  tentaculo:Object.freeze({hp:2100,raio:27,alcance:248,compr:226,larg:19,sobe:760,arma:860,bate:150,preso:820,volta:520,recarga:1400,vida:.24,dano:46,bonus:1.25,
   varre:Object.freeze({arma:820,gira:560,meio:1.05,de:62,ate:232,dano:.8}),pancada:Object.freeze({arma:420,vezes:3})}),
 });
 const IDS=Object.freeze(['ship_cannons','kraken','hull_breach','hydra']);
 const mundo=()=>g.MXWorld,arte=n=>g.MXShipGround?.imagem(n),caixa=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const herois=()=>typeof campaignSharedPlayers==='function'?campaignSharedPlayers():[];
 const inimigos=()=>typeof enemies!=='undefined'?enemies:[];
 const suave=k=>k*k*(3-2*k),u01=k=>max(0,min(1,k));
 const buracos=[],bombas=[],tiros=[],jatos=[];
 let canhoes=[],navio=null,tentaculos=[],api=null,modo=null,relogio=0,frente=null;
 const ferir=(p,parte,teto)=>p.takeDmg(min(p.maxHp*parte,teto+(typeof wave!=='undefined'?wave*.5:0)));

 /* ── Canhões ── */
 function criarCanhoes(final){
  const c=CFG.canhao;
  canhoes=g.MXShipGround.postos(mundo()).map((o,i)=>api.makeTarget({kind:'ship_cannon',fixo:true,foraDaFila:true,label:`Canhão ${i+1}`,x:o.x,y:o.y,
   radius:c.raio,damageable:false,autoTarget:false,interactive:!final,holdMs:final?CFG.apoio.segura:c.segura,interactionText:final?'Disparar canhão':'Carregar canhão',
   recuo:0,recarga:0,usado:false,vigiado:false,
   ritmo:t=>t.vigiado?c.lento:1,aoSegurar:disparar,
   customUpdate(t,dt){
    const ms=dt*1000;t.recuo=max(0,t.recuo-ms);
    if(t.recarga>0&&(t.recarga-=ms)<=0){t.recarga=0;spawnParts(t.x,t.y-30,'#ffe08a',6,36)}
    t.vigiado=!final&&inimigos().some(e=>!e.dead&&hypot(e.x-t.x,e.y-t.y)<c.perto);
    if(!t.segurando)t.holdProgress=max(0,(t.holdProgress||0)-ms*.7);
    t.segurando=false;
    if(final)t.interactive=t.recarga<=0&&!!g.MXHidra?.alvoDoCanhao();
   }}));
 }
 function disparar(t){
  const c=CFG.canhao,boca={x:t.x,y:t.y-66};
  t.recuo=c.recuo;triggerScreenShake(5,200);g.Audio?.reforged?.('rupture');
  spawnParts(boca.x,boca.y,'#fff0b8',10,70);
  if(modo==='hydra'){
   const alvo=g.MXHidra?.alvoDoCanhao();t.recarga=CFG.apoio.recarga;t.interactive=false;
   if(alvo)tiros.push({x:boca.x,y:boca.y,ox:boca.x,oy:boca.y,ms:0,dur:c.voo*.72,ate:()=>({x:alvo.bocaX??alvo.x,y:alvo.bocaY??alvo.y}),alto:40,fim(){g.MXHidra?.acertoDoCanhao(alvo)}});
   return;
  }
  t.usado=true;t.interactive=false;
  tiros.push({x:boca.x,y:boca.y,ox:boca.x,oy:boca.y,ms:0,dur:c.voo+min(260,A(t.x-navio.x)*.3),ate:()=>({x:navio.x+(t.x>navio.x?24:-10),y:92}),alto:70,fim:acertarNavio});
 }

 /* ── Navio inimigo no horizonte ── */
 function acertarNavio(){
  if(!navio)return;navio.hp--;navio.tranco=520;triggerScreenShake(4,220);g.Audio?.reforged?.('hit');
  spawnParts(navio.x,86,'#ffb35c',16,72);spawnParts(navio.x,86,'#8d7a66',10,56);navio.fogos.push({x:-48+navio.fogos.length*46,y:-34-navio.fogos.length%2*16});
  if(navio.hp>0){api.deps.spawnNotice(320,188,`CANHÃO DISPARADO · ${3-navio.hp}/3`,0);return}
  navio.afunda=1;bombas.length=0;
  api.deps.addCoins?.(18);api.complete('NAVIO FANTASMA NO FUNDO DO MAR');
 }
 function salva(){
  const c=CFG.bomba,w=mundo(),q=w.bounds,l=herois();if(!l.length)return;
  const n=2+(3-navio.hp)+(l.length>1?1:0);
  for(let i=0;i<n;i++){
   const p=l[i%l.length],a=i*2.4+relogio,d=i<l.length?0:58+(i*37%64);
   bombas.push({x:max(q.l+20,min(q.r-20,p.x+cos(a)*d)),y:max(q.t+18,min(q.b-14,p.y+sin(a)*d*.75)),ms:-i*170,dur:c.aviso});
  }
  navio.clarao=n;navio.claraoMs=0;g.Audio?.reforged?.('windup');
 }
 function cairBomba(b){
  const c=CFG.bomba;triggerScreenShake(5,180);g.Audio?.reforged?.('hit');
  g.MXPirates?.estouros.push({x:b.x,y:b.y,ms:0});spawnParts(b.x,b.y,'#ff9a3c',10,82);spawnParts(b.x,b.y,'#a37248',8,70);
  for(const p of herois())if(g.MXSinais.noElipse(p,b.x,b.y,c.raio,c.raio*.7))ferir(p,c.vida,c.dano);
  for(const e of inimigos())if(!e.dead&&hypot(e.x-b.x,e.y-b.y)<c.raio){e._explodindo=true;e._lastDamageSource='direct';e.takeDmg(e.maxHp*c.pirata);e._explodindo=false}
 }

 /* ── Rombos no convés ── */
 function abrirRombo(i,atraso=0,aoAbrir=null){
  if(buracos.some(b=>b.i===i))return;
  const o=g.MXShipGround.escotilhas(mundo())[i];buracos.push({i,x:o.x,y:o.y,ms:-atraso,fase:'racha',aoAbrir});
 }
 function abrirTodos(rapido=false){for(let i=0;i<3;i++)abrirRombo(i,rapido?i*260:i*CFG.rombo.intervalo)}
 function estourar(b){
  const c=CFG.rombo;b.fase='abre';b.ms=0;triggerScreenShake(9,360);g.Audio?.reforged?.('rupture');
  spawnParts(b.x,b.y,'#a37248',18,120);spawnParts(b.x,b.y,'#5d4030',12,92);spawnParts(b.x,b.y,'#bdf5e2',16,104);
  jatos.push({x:b.x,y:b.y,ms:0,dur:900,alto:150});
  for(const p of herois())if(g.MXSinais.noElipse(p,b.x,b.y,c.estouro,c.estouro*.72))ferir(p,c.vida,c.dano);
  for(const e of inimigos())if(!e.dead&&hypot(e.x-b.x,e.y-b.y)<c.estouro){e._explodindo=true;e.takeDmg(e.maxHp*.6);e._explodindo=false}
  b.aoAbrir?.(b);
 }

 /* ── Tentáculos da onda 29 ── */
 function criarTentaculo(b){
  const c=CFG.tentaculo,hp=R(c.hp*(api.hpScale||1));
  const t=api.makeTarget({kind:'ship_tentacle',fixo:true,foraDaFila:true,label:`Tentáculo ${b.i+1}`,x:b.x,y:b.y+4,hp,maxHp:hp,radius:c.raio,hitColor:'#ea8c97',healthOffset:120,
   estado:'sobe',ms:0,ang:PI/2,espera:900+b.i*420,semente:b.i*2.1+.4,buraco:b,
   adjustDamage:(d,_,q)=>q.estado==='preso'?d*c.bonus:d,
   customUpdate:moverTentaculo,
   onDestroyed(q){
    jatos.push({x:q.x,y:q.y,ms:0,dur:700,alto:96,tinta:true});spawnParts(q.x,q.y-30,'#c2557c',18,92);spawnParts(q.x,q.y,'#1f0b2b',14,74);triggerScreenShake(6,240);
    mortos.push({x:q.x,y:q.y,ms:0,ang:q.ang,corpo:corpoVivo(q)});lascas(q.x,q.y-20,16,90,['#5a1c52','#b03f72','#150820']);
    const faltam=tentaculos.filter(o=>!o.dead).length;
    api.deps.addXp?.(14);
    if(!faltam&&tentaculos.length>=3)api.complete('TENTÁCULOS CORTADOS · ALGO MAIOR SE MEXE LÁ EMBAIXO');
    else api.deps.spawnNotice(320,188,`TENTÁCULO CORTADO · ${3-faltam}/3`,0);
   }});
  t.isElite=true;tentaculos.push(t);
 }
 const mortos=[],tabuas=[],marcas=[];
 const lascas=(x,y,n,forca,cores=['#a37248','#5d4030','#e2b070'])=>{for(let i=0;i<n;i++)tabuas.push({x,y,dx:(Math.random()*2-1)*forca,dy:(Math.random()*1.1-.5)*forca,h:(.4+Math.random()*.8)*forca,ms:-Math.random()*50,dur:300+Math.random()*260,s:2+F(Math.random()*4),q:cores[i%cores.length]})};
 const corpoVivo=t=>t.corpo??=(()=>{const m=g.MXTentaculo,c=CFG.tentaculo,b=new m.Tentaculo({x:t.x,y:t.y,z:-18,len:c.compr+22,grosso:20,fora:.05,a:t.semente%2>1?.25:PI-.25,semente:t.semente});return b})();
 /* A pose de cada momento; a mola do corpo faz o resto. */
 function posar(t,dt){
  const m=g.MXTentaculo;if(!m)return;const c=CFG.tentaculo,b=corpoVivo(t),p=m.poses,tempo=relogio,lado=t.semente%2>1?.25:PI-.25,k=u01(t.ms/c.arma);let pose,mola;
  if(t.estado==='sobe'){b.fora=.05+.95*suave(u01(t.ms/(c.sobe*.8)));pose=p.espeta(lado,tempo,t.semente,suave(u01((t.ms-c.sobe*.45)/(c.sobe*.5))));mola={rigidez:150}}
  else if(t.estado==='arma'){pose=p.armado(t.ang,tempo,suave(u01(k*2.2))*(k>.86?1.18:1));mola={rigidez:120,freio:.8}}
  else if(t.estado==='bate'){pose=p.chao(t.ang,tempo,t.semente,0);mola={rigidez:900,frouxo:.5,freio:.62}}
  else if(t.estado==='preso'){const q=u01(t.ms/c.preso);pose=p.chao(t.ang,tempo,t.semente,q<.18?.2:1.1);mola={rigidez:420,frouxo:.5,freio:.6}}
  else if(t.estado==='mira'){const v=c.varre,q=suave(u01(t.ms/(v.arma*.7)));pose=m.entre(p.solto(lado,tempo,t.semente),p.rente(t.ang-t.lado*(v.meio+.1),t.lado*.9),q);mola={rigidez:110,freio:.85}}
  else if(t.estado==='varre'){pose=p.rente(anguloVarre(t)+t.lado*.28,t.lado*1.05);mola={rigidez:620,frouxo:.62,freio:.8}}
  else{pose=p.solto(lado,tempo,t.semente);mola={rigidez:t.estado==='volta'?60:46,freio:.62}}
  b.passo(dt,pose,mola);
 }
 const anguloVarre=t=>{const v=CFG.tentaculo.varre;return t.ang+t.lado*v.meio*(suave(u01(t.ms/v.gira))*2-1)};
 function moverTentaculo(t,dt){
  // O gelo segura o golpe por um instante, como nos chefes.
  if(g.MXKraken?.efeitos(t,dt))return;
  const c=CFG.tentaculo,ms=dt*1000;t.ms+=ms;t.espera-=ms*(t.slowed?.6:1);
  const alvo=herois().reduce((m,p)=>!m||hypot(p.x-t.x,p.y-t.y)<hypot(m.x-t.x,m.y-t.y)?p:m,null);
  const troca=e=>{t.estado=e;t.ms=0};
  if(t.estado==='sobe'){if(t.ms>c.sobe)troca('solto')}
  else if(t.estado==='solto'){
   if(alvo&&t.espera<=0&&hypot(alvo.x-t.x,alvo.y-t.y)<c.alcance){
    t.ang=atan2(alvo.y-t.y,alvo.x-t.x);t.vez=(t.vez||0)+1;
    // A cada três golpes, um é varrida. Com pouca vida ele esperneia: três pancadas seguidas.
    if((t.vez+F(t.semente))%3===0){t.lado=t.vez%2?1:-1;t.pegos=new Set();g.Audio?.reforged?.('windup');troca('mira')}
    else{t.serie=t.hp<t.maxHp*.45?c.pancada.vezes:1;troca('arma')}
   }
  }else if(t.estado==='arma'){
   const arma=t.seguida?c.pancada.arma:c.arma;
   // A mira acompanha até um terço do aviso e depois trava.
   if(alvo&&t.ms<arma*.34)t.ang=atan2(alvo.y-t.y,alvo.x-t.x);
   if(t.ms>arma)troca('bate');
  }else if(t.estado==='bate'){
   if(t.ms>c.bate){
    troca('preso');triggerScreenShake(7,220);g.Audio?.reforged?.('hit');
    for(let i=1;i<7;i++){const x=t.x+cos(t.ang)*c.compr*i/6,y=t.y+sin(t.ang)*c.compr*i/6;spawnParts(x,y,i%2?'#a37248':'#bdf5e2',3,58);lascas(x,y,4,46+i*5);marcas.push({x,y:y+4,ms:0,a:t.ang,i})}
    for(const p of herois())if(g.MXSinais.naFaixa(p,t.x,t.y,t.ang,c.compr,c.larg))ferir(p,c.vida,c.dano);
   }
  }else if(t.estado==='preso'){
   if(t.ms>(t.serie>1?260:c.preso)){if(--t.serie>0){t.seguida=true;troca('arma')}else{t.seguida=false;troca('volta')}}
  }else if(t.estado==='mira'){if(t.ms>c.varre.arma){troca('varre');triggerScreenShake(5,c.varre.gira)}}
  else if(t.estado==='varre'){
   const v=c.varre,a=anguloVarre(t);
   if(F(t.ms/40)!==F((t.ms-ms)/40)){const d=v.de+(v.ate-v.de)*Math.random();lascas(t.x+cos(a)*d,t.y+sin(a)*d*.9,2,34)}
   for(const p of herois())if(!t.pegos.has(p)&&g.MXSinais.noLeque(p,t.x,t.y,a,.2,v.de-20,v.ate)){t.pegos.add(p);ferir(p,c.vida*v.dano,c.dano*v.dano);p.x+=-sin(a)*t.lado*40;p.y+=cos(a)*t.lado*40;if(typeof clampCampaignEntity==='function')clampCampaignEntity(p,p.radius)}
   if(t.ms>v.gira){troca('volta');t.espera=c.recarga}
  }
  else if(t.ms>c.volta){troca('solto');t.espera=c.recarga*(.75+.5*Math.random())}
  posar(t,dt);
 }
/* Água batendo na frente do que sai do convés. */
 function espuma(c,x,y,r,t){for(let i=0;i<11;i++){const a=.1*PI+i/10*.8*PI,q=(t*.0022+i*.37)%1;caixa(c,x+cos(a)*r-4,y+sin(a)*8-q*6,8-q*4,3,i%3?'#8fe0d0':'#eafff8')}}

 /* Tábuas partidas ao longo da pancada: a marca some aos poucos. */
 function pintarMarca(c,m){
  const k=min(1,(1900-m.ms)/600),ca=cos(m.a),sa=sin(m.a);c.save();c.globalAlpha=.85*k;
  for(let i=-2;i<=2;i++)caixa(c,m.x+ca*i*8-sa*((i*7+m.i*5)%7-3)-7,m.y+sa*i*8+ca*((i*7+m.i*5)%7-3)-2,14,5,'#0a0708');
  for(let i=0;i<4;i++){const o=(i%2?1:-1)*(9+(i*5+m.i*3)%6),d=(i-1.5)*10;caixa(c,m.x+ca*d-sa*o-6,m.y+sa*d+ca*o*.8-2,12,5,'#2c1b14');caixa(c,m.x+ca*d-sa*o-6,m.y+sa*d+ca*o*.8-3,10,3,i%2?'#8a5a38':'#b07c4d')}
  c.restore();
 }

 /* ── Ligação com os objetivos ── */
 function iniciar(id,ferramentas){
  api=ferramentas;modo=id;canhoes=[];tentaculos=[];navio=null;bombas.length=tiros.length=mortos.length=tabuas.length=marcas.length=0;relogio=0;
  if(id==='ship_cannons'){
   navio={x:mundo().w/2-462,hp:3,entra:0,tranco:0,afunda:0,fogos:[],clarao:0,claraoMs:0,espera:CFG.bomba.primeira};
   criarCanhoes(false);
   for(const [i,t] of canhoes.entries()){
    api.spawnObjectiveEnemy('grumete',t.x-40,t.y+34);api.spawnObjectiveEnemy(i===1?'caranguejo':'grumete',t.x+40,t.y+30);
   }
   api.deps.spawnNotice(320,202,'NAVIO FANTASMA NO HORIZONTE',0);
  }else if(id==='hull_breach'){
   api.deps.spawnNotice(320,202,'O CASCO ESTÁ CEDENDO',0);triggerScreenShake(5,900);
   for(let i=0;i<3;i++)abrirRombo(i,1500+i*CFG.rombo.intervalo,criarTentaculo);
   // Se a onda foi reaberta com os rombos já abertos, os tentáculos saem direto.
   for(const b of buracos)if(b.fase==='aberto'&&!b.aoAbrir)criarTentaculo(b);
  }else if(id==='hydra'){criarCanhoes(true)}
 }
 /* Antes da 29 o convés está inteiro; na 30 os rombos já estão lá. */
 function novaOnda(n){
  if(n<29){buracos.length=0;jatos.length=0}
  for(const b of buracos)b.aoAbrir=null;
 }
 function hud(){
  if(modo==='ship_cannons'){
   const feitos=3-(navio?.hp??0),perto=canhoes.some(t=>t.vigiado&&herois().some(p=>hypot(p.x-t.x,p.y-t.y)<c0+58));
   return {detail:perto?'Piratas perto! Limpe a área: com eles ali, a carga anda devagar.':`Carregue os canhões · ${feitos}/3 · segure a interação e fuja das marcas`,progress:feitos/3};
  }
  if(modo==='hull_breach'){
   if(tentaculos.length<3&&!tentaculos.some(t=>t.dead))return {detail:'Saia de cima das escotilhas: o convés vai abrir.',progress:0};
   const vivos=tentaculos.filter(t=>!t.dead);
   return {detail:`Corte os tentáculos · ${3-vivos.length}/3 · eles apanham mais quando batem no chão`,progress:1-vivos.reduce((s,t)=>s+t.hp/t.maxHp,0)/3};
  }
  if(modo==='hydra')return g.MXHidra?.hud()||{detail:''};
  return {detail:''};
 }
 const c0=CFG.canhao.raio;

 /* ── Tempo ── */
 function tick(dt){
  const ms=dt*1000;relogio+=dt;g.MXPirates?.tick(dt);g.MXKraken?.tick(dt);g.MXHidra?.tick?.(dt);
  if(mundo()?.arena!=='ship'){if(buracos.length||navio||jatos.length)reset();return}
  if(navio){
   navio.entra=min(1,navio.entra+dt/2.6);navio.tranco=max(0,navio.tranco-ms);navio.claraoMs+=ms;
   if(navio.afunda){navio.afunda+=dt/3.4;if(navio.afunda>2)navio=null}
   else if(modo==='ship_cannons'&&(navio.espera-=ms)<=0){navio.espera=CFG.bomba.intervalo-(3-navio.hp)*420;salva()}
  }
  for(const b of bombas){b.ms+=ms;if(b.ms>=b.dur&&!b.fim){b.fim=true;cairBomba(b)}}
  for(let i=bombas.length-1;i>=0;i--)if(bombas[i].fim)bombas.splice(i,1);
  for(const o of tiros){
   o.ms+=ms;const k=u01(o.ms/o.dur),q=o.ate();o.x=o.ox+(q.x-o.ox)*k;o.y=o.oy+(q.y-o.oy)*k-sin(k*PI)*o.alto;
   if(k>=1&&!o.feito){o.feito=true;o.fim()}
  }
  for(let i=tiros.length-1;i>=0;i--)if(tiros[i].feito)tiros.splice(i,1);
  for(const b of buracos){
   b.ms+=ms;
   if(b.fase==='racha'){
    if(b.ms>0&&F(b.ms/170)!==F((b.ms-ms)/170))spawnParts(b.x+(Math.random()-.5)*60,b.y+(Math.random()-.5)*34,'#a37248',2,40);
    if(b.ms>=CFG.rombo.racha)estourar(b);
   }else if(b.fase==='abre'&&b.ms>CFG.rombo.abre)b.fase='aberto';
  }
  for(const j of jatos)j.ms+=ms;while(jatos.length&&jatos[0].ms>jatos[0].dur)jatos.shift();
  for(const m of mortos){m.ms+=ms;const k=u01(m.ms/1100);if(g.MXTentaculo){m.corpo.passo(dt,g.MXTentaculo.entre(g.MXTentaculo.poses.murcho(m.ang),g.MXTentaculo.poses.solto(m.ang,relogio*4,1),.25*(1-k)),{rigidez:150,freio:.5});m.corpo.fora=1-suave(u01((m.ms-300)/800))*.97}}while(mortos.length&&mortos[0].ms>1100)mortos.shift();
  for(const q of tabuas)q.ms+=ms;for(let i=tabuas.length-1;i>=0;i--)if(tabuas[i].ms>tabuas[i].dur)tabuas.splice(i,1);
  for(const m of marcas)m.ms+=ms;while(marcas.length&&marcas[0].ms>1900)marcas.shift();
 }

 /* ── Desenho ── */
 function pintarNavio(c,t){
  const w=mundo(),im=arte('inimigo');if(!im?.naturalWidth)return;
  if(!frente){frente=new Image();frente.src='assets/horizons/ship-frente.png'}
  const x=navio.x-(1-suave(navio.entra))*230,agua=136,bal=sin(t*.0016)*2.4,tr=navio.tranco/520,k=navio.afunda?u01((navio.afunda-1)):0;
  c.save();c.beginPath();c.rect(x-130,0,260,agua);c.clip();c.imageSmoothingEnabled=false;
  c.translate(R(x+sin(t*.09)*5*tr),R(agua-12+bal+k*120));c.rotate((sin(t*.0011)*.018)-tr*.05-k*.42);c.drawImage(im,-93,-108);
  for(const [i,f] of navio.fogos.entries())for(let j=0;j<7;j++){const q=(t*.0016+j*.19+i*.3)%1;c.globalAlpha=1-q;caixa(c,f.x+sin(j*2.1+t*.004)*6*(1+q),f.y-q*34,5-q*3,6-q*3,q<.35?'#fff0a8':q<.65?'#ff8a35':'#5a4650')}
  c.globalAlpha=1;
  // Clarões da fileira de canhões inimigos.
  for(let i=0;i<navio.clarao;i++){const q=navio.claraoMs-i*150;if(q>0&&q<170){const u=-46+i*19;g.MXPixelFx?.star(c,u,-24,15,q/170,'#8cf5d0','#f3fff6')}}
  c.restore();
  // Espuma na linha d'água e, por cima, o que fica na frente do mar.
  for(let i=0;i<16;i++){const q=(t*.0007+i*.137)%1;c.globalAlpha=.8*sin(q*PI);caixa(c,x-104+i*13+q*7,agua-3+i%3*2,8+i%4*4,2,'#c9f5e6')}
  c.globalAlpha=1;
  if(frente.naturalWidth){const a=R(x-140),ox=w.w/2-1008;c.save();c.imageSmoothingEnabled=false;c.drawImage(frente,(a-ox)/2,39,140,96,a,0,280,192);c.restore()}
 }
 /* Na tela de vitória o jogo já parou, mas a cabeça ainda precisa terminar de afundar. */
 let visto=0;
 function cenaFinal(t){
  const ms=max(0,min(50,t-visto));visto=t;if(typeof state==='undefined'||state!=='victory')return;
  g.MXHidra?.tick?.(ms/1000);for(const j of jatos)j.ms+=ms;while(jatos.length&&jatos[0].ms>jatos[0].dur)jatos.shift();
  const l=g.MXPirates?.estouros;if(l)for(const e of l)e.ms+=ms;
 }
 function under(c,t){
  cenaFinal(t);
  if(mundo()?.arena==='ship'){
   if(navio)pintarNavio(c,t);
   c.save();c.imageSmoothingEnabled=false;
   for(const b of buracos){
    if(b.ms<0)continue;
    const nome=b.fase==='racha'?'rombo_0':b.fase==='abre'?'rombo_1':'rombo_'+(2+b.i%3),im=arte(nome);
    const tr=b.fase==='racha'?R(sin(b.ms*.09)*2*(b.ms/CFG.rombo.racha)):0;
    if(b.fase==='racha'){c.globalAlpha=.4+.6*u01(b.ms/500);g.MXSinais.elipse(c,b.x,b.y,CFG.rombo.estouro,CFG.rombo.estouro*.72,u01(b.ms/CFG.rombo.racha))}
    if(im?.naturalWidth)c.drawImage(im,R(b.x-66)+tr,R(b.y-50),132,96);
    c.globalAlpha=1;
    if(b.fase!=='racha')for(let i=0;i<7;i++){const q=(t*.0006+i*.143+b.i*.31)%1;c.globalAlpha=.65*sin(q*PI);caixa(c,b.x-34+(i*29%68),b.y-8+(i*17%24)+q*3,5+i%3*4,2,i%2?'#7fc7ae':'#d8fff0')}
    c.globalAlpha=1;
   }
   c.restore();
   for(const m of marcas)pintarMarca(c,m);
   const corpos=[...tentaculos.filter(o=>!o.dead&&o.corpo).map(o=>o.corpo),...mortos.map(m=>m.corpo)];if(corpos.length)g.MXTentaculo.sombra(c,corpos,.36);
   for(const b of bombas)if(b.ms>0){
    const k=u01(b.ms/b.dur),r=CFG.bomba.raio;g.MXSinais.elipse(c,b.x,b.y,r,r*.7,k);
    c.globalAlpha=.25+.4*k;for(let j=-3;j<=3;j++){const l=r*.42*k*(1-(j/4)**2);caixa(c,b.x-l,b.y+j*3,l*2,3,'#05080f')}c.globalAlpha=1;
   }
   for(const o of tentaculos)if(!o.dead){
    const cf=CFG.tentaculo,v=cf.varre;if(o.estado==='arma')g.MXSinais.faixa(c,o.x,o.y,o.ang,cf.compr,cf.larg+4,u01(o.ms/(o.seguida?cf.pancada.arma:cf.arma)));
    else if(o.estado==='mira')g.MXSinais.leque(c,o.x,o.y,o.ang,v.meio,v.de,v.ate,u01(o.ms/v.arma));
   }
  }
  g.MXKraken?.chao?.(c,t);g.MXHidra?.chao?.(c,t);
  g.MXPirates?.under(c,t);
 }
 function pintarCanhao(c,o,t){
  const final=modo==='hydra',k=o.recuo/CFG.canhao.recuo,apagado=final?o.recarga>0:o.usado&&!o.recuo;
  const im=arte(o.recuo>0?'canhao_1':apagado?'canhao_2':'canhao_0'),balas=arte('balas');if(!im?.naturalWidth)return;
  caixa(c,o.x-38,o.y+6,76,10,'#05070d66');caixa(c,o.x-32,o.y+16,64,4,'#05070d44');
  c.save();c.imageSmoothingEnabled=false;
  if(balas?.naturalWidth)c.drawImage(balas,R(o.x+36),R(o.y-10),36,28);
  c.drawImage(im,R(o.x-42),R(o.y-65+(k>0?5*k:0)),84,99);
  // Enquanto carregam, a bala desce até a boca do canhão.
  if(o.holdProgress>0&&!apagado){const v=o.holdProgress/o.holdMs,b=arte('bala'),y=o.y-82+24*v*v;if(b?.naturalWidth&&v<.94)c.drawImage(b,R(o.x-8),R(y-8),16,16);if(v>=.9)for(let i=0;i<6;i++)caixa(c,o.x-10+i*4,o.y-58-((t*.05+i*7)%14),2,2,'#ffd27a')}
  c.restore();
  // Clarão e fumaça usam os quadros da explosão, menores e acima do cano.
  if(k>0){const f=arte('estouro_'+min(6,F((1-k)*7.5)));if(f?.naturalWidth){c.save();c.imageSmoothingEnabled=false;c.drawImage(f,R(o.x-34),R(o.y-102-(1-k)*18),68,68);c.restore()}}
  // Fumaça subindo do cano enquanto esfria.
  if(!o.recuo&&apagado&&final)for(let i=0;i<5;i++){const q=(t*.0009+i*.2)%1;c.globalAlpha=.45*(1-q);const s=4+q*8;caixa(c,o.x-s/2+sin(i*3+t*.002)*6,o.y-72-q*34,R(s),R(s*.7),'#8a97a5');c.globalAlpha=1}
  const livre=o.interactive;
  if(livre){
   // Moldura de pixels no chão: brilha quando dá para usar.
   const p=.5+.5*sin(t*.006),q=o.vigiado?'#ff8a6a':'#8ff0e6';c.globalAlpha=.55+.4*p;
   for(const s of [-1,1])for(const v of [-1,1]){caixa(c,o.x+s*40-(s>0?10:0),o.y+(v>0?22:-42),10,3,q);caixa(c,o.x+s*40-(s>0?3:0),o.y+(v>0?14:-42),3,11,q)}
   c.globalAlpha=1;const y=o.y-88-p*5;for(let i=0;i<5;i++)caixa(c,o.x-9+i*2,y+i*2,18-i*4||2,2,i?q:'#f4fffb');
  }
  if(o.holdProgress>0){
   const v=u01(o.holdProgress/o.holdMs);caixa(c,o.x-31,o.y+26,62,10,'#081222');caixa(c,o.x-29,o.y+28,58,6,'#24405a');caixa(c,o.x-29,o.y+28,R(58*v),6,o.vigiado?'#ff9d6b':'#7fe8ff');caixa(c,o.x-29,o.y+28,R(58*v),2,'#e9fdff');
  }
  if(final&&o.recarga>0){const v=1-o.recarga/CFG.apoio.recarga;caixa(c,o.x-23,o.y+27,46,6,'#081222');caixa(c,o.x-22,o.y+28,R(44*v),4,'#6b86a3')}
 }
 function ents(c,t){
  const l=g.MXPirates?.ents(c,t)||[];
  if(mundo()?.arena!=='ship')return l;
  for(const o of canhoes)if(!o.dead)l.push({y:o.y+8,fn:()=>pintarCanhao(c,o,t)});
  for(const o of tentaculos)if(!o.dead&&o.corpo){const baixo=['preso','bate','varre'].includes(o.estado),a=o.estado==='varre'?anguloVarre(o):o.ang;l.push({y:baixo?max(o.y,o.y+sin(a)*CFG.tentaculo.compr*.6):o.y+4,fn(){
   o.corpo.corte={x:o.x,y:o.y+2,rx:30,ry:12};const desenha=q=>g.MXTentaculo.desenhar(q,[o.corpo]);
   if(g.MXBodyFx)g.MXBodyFx.paint(o,c,t,desenha,{lado:270,cima:260,baixo:250,pe:20});else desenha(c);
   espuma(c,o.x,o.y+4,24,t);
   if(o.hp<o.maxHp)drawHPBar(o.x,o.y-(baixo?56:180),o.hp/o.maxHp,54);
  }})}
  for(const m of mortos)l.push({y:m.y+4,fn(){m.corpo.corte={x:m.x,y:m.y+2,rx:30,ry:12};g.MXTentaculo.desenhar(c,[m.corpo]);espuma(c,m.x,m.y+4,24,t)}});
  for(const j of jatos)l.push({y:j.y+30,fn(){
   const k=j.ms/j.dur,h=j.alto*sin(min(1,k*1.35)*PI*.74)*(1-k*.35),cs=j.tinta?['#1f0b2b','#5a1c52','#94346b']:['#37867f','#8fe0d0','#eafff8'];c.save();
   for(let i=0;i<34;i++){const a=i*2.4,q=(i*37%34)/34,d=(8+34*k)*(.25+q)*(1+.5*(i%3)),y=h*(1-q*q)*(.5+.5*((i*13)%7)/7),s=max(2,R((1-k)*(9-i%4)));c.globalAlpha=1-k*k;caixa(c,j.x+cos(a)*d-s/2,j.y+sin(a)*d*.45-y,s,s+(i%3)*2,cs[i%3])}
   c.restore();
  }});
  for(const e of [g.MXKraken?.ents?.(c,t),g.MXHidra?.ents?.(c,t)])if(e)l.push(...e);
  return l;
 }
 function over(c,t){
  const im=arte('bala');
  const bola=(x,y,s)=>{if(im?.naturalWidth){c.save();c.imageSmoothingEnabled=false;c.drawImage(im,R(x-s/2),R(y-s/2),s,s);c.restore()}};
  for(const b of bombas){const q=b.dur-b.ms;if(b.ms>0&&q<430){const h=(q/430)**1.2*330;for(let i=1;i<6;i++){c.globalAlpha=.5-i*.08;caixa(c,b.x-4,b.y-h-i*15,8,11,'#ffb35c')}c.globalAlpha=1;bola(b.x,b.y-h,22)}}
  for(const o of tiros){const q=o.ate(),k=u01(o.ms/o.dur);for(let i=1;i<8;i++){const j=max(0,k-i*.035),s=max(2,7-i*.7),x=o.ox+(q.x-o.ox)*j,y=o.oy+(q.y-o.oy)*j-sin(j*PI)*o.alto;c.globalAlpha=.5-i*.06;caixa(c,x-s/2+sin(i*2)*3,y-s/2,R(s),R(s),i<3?'#ffc36b':'#8a97a5')}c.globalAlpha=1;bola(o.x,o.y,modo==='hydra'?24:max(10,24-o.ms/o.dur*12))}
  for(const q of tabuas)if(q.ms>0){const k=q.ms/q.dur,s=max(2,R(q.s*(1-k*.4)));caixa(c,q.x+q.dx*k-s/2,q.y+q.dy*k-sin(k*PI)*q.h-s/2,s+(q.s&1)*3,s,q.q)}
  g.MXKraken?.sobre?.(c,t);g.MXHidra?.sobre?.(c,t);
 }
 const alvos=()=>g.MXPirates?.alvos()||[];
 const extras=()=>alvos().concat(g.MXHidra?.alvos?.()||[]);
 const solidos=()=>mundo()?.arena!=='ship'?[]:buracos.filter(b=>b.fase!=='racha').map(b=>b.corpo??={x:b.x,y:b.y,radius:CFG.rombo.raio,type:'rombo',dead:false});
 function reset(){
  buracos.length=bombas.length=tiros.length=jatos.length=mortos.length=tabuas.length=marcas.length=0;canhoes=[];tentaculos=[];navio=null;modo=null;api=null;
  g.MXPirates?.reset();g.MXHidra?.reset?.();g.MXKraken?.reset?.();
 }
 // Fim da onda: os canhões e o navio somem, os rombos ficam.
 function encerrar(){canhoes=[];tentaculos=[];bombas.length=tiros.length=0;modo=null;if(navio&&!navio.afunda)navio=null}
 g.MXNavio={CFG,IDS,iniciar,encerrar,novaOnda,hud,tick,under,ents,over,alvos:extras,solidos,reset,abrirTodos,abrirRombo,
  espuma,lascas,jato:(x,y,o={})=>jatos.push({x,y,ms:0,dur:800,alto:110,...o}),
  estado:()=>({modo,navio,canhoes,tentaculos,buracos,bombas,tiros})};
})(globalThis);
