/* Arena das Górgonas: a vontade do público (onda 32), os Olhos da Górgona (34) e o que a luta
   contra a Medusa precisa — estátuas de abrigo, olhar que petrifica e a plateia que reage.
   O sistema de objetivos chama este módulo pela onda atual; o laço principal chama tick,
   under, ents e over. Quem cria raio de petrificar é o ídolo ou a própria Medusa. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,PI}=Math;
 const CFG=Object.freeze({
  favor:Object.freeze({abate:4.4,ligeiro:2.6,janela:2600,elite:9,apanha:5,cai:.7,meta:100,vaiaApos:7000,vaia:2300,presente:4600,festa:3400,raio:30,vida:.1,dano:16,moeda:3,cura:.07}),
  idolo:Object.freeze({hp:1700,raio:26,sobe:900,espera:2100,abre:1250,olha:620,fecha:1700,festa:1800,alcance:330,meio:.5,bonus:1.35,pedra:950,vida:.12,dano:20,cura:.12}),
  abrigo:Object.freeze({raio:25,sombra:31,sobe:760,volta:13000,topo:3}),
 });
 const IDS=Object.freeze(['crowd_favor','gorgon_eyes','medusa']);
 const mundo=()=>g.MXWorld,chao=()=>g.MXGreciaChao,arte=n=>chao()?.imagem(n),caixa=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const herois=()=>typeof campaignSharedPlayers==='function'?campaignSharedPlayers():[];
 const inimigos=()=>typeof enemies!=='undefined'?enemies:[];
 const som=(n,...a)=>g.Audio?.reforged?.(n,...a),aviso=(txt,y=188)=>api?.deps?.spawnNotice(320,y,txt,0);
 const suave=k=>k*k*(3-2*k),u01=k=>max(0,min(1,k)),virar=a=>{while(a>PI)a-=PI*2;while(a<-PI)a+=PI*2;return a};
 let api=null,modo=null,relogio=0,abates=null,favor=0,semAbate=0,proxVaia=0,proxPresente=0,vidas=new Map(),ultimoAbate=0,degrau=0,venceu=false,idolos=[];
 // `extras`: pedras que os golpes da Medusa deixam de pé por um instante e que também seguram o olhar.
 const abrigos=[],extras=[],voando=[],caidos=[],lascas=[],olhares=[];

 /* ═══ Pedra ═══ Quem é pego pelo olhar vira estátua por um instante. A roupa racha ao soltar. */
 function petrifica(p,ms,dano=0){
  if(!p||p.dead||p._dashActive&&ms<700)return false;
  if(dano)p.takeDmg(dano);if(p.dead)return true;
  p.frozen=true;p.frozenTimer=max(p.frozenTimer||0,ms);p._pedra=true;som('grecia','pedra');triggerScreenShake(4,180);
  spawnParts(p.x,p.y-8,'#d9d4c8',10,46);spawnParts(p.x,p.y-8,'#c78aee',6,40);spawnLevelUpNotice(p.x,p.y-44,'PEDRA!',p.idx||0);return true;
 }
 const parteDe=(p,vida,teto)=>min(p.maxHp*vida,teto+(typeof wave!=='undefined'?wave*.5:0));

 /* ═══ Abrigos ═══ Três hoplitas colossais atrás dos quais o olhar não alcança. */
 function erguerAbrigos(rapido=false){
  if(abrigos.length||!mundo()?.bounds)return;
  chao().abrigos(mundo()).forEach((o,i)=>abrigos.push({i,x:o.x,y:o.y,radius:CFG.abrigo.raio,type:'abrigo',estado:'sobe',ms:rapido?0:-i*260,dead:false,golpes:0}));
 }
 function quebrarAbrigo(o){
  if(!o||o.estado==='caco')return false;o.golpes=0;o.estado='caco';o.ms=0;som('rupture');triggerScreenShake(9,320);
  solta(o.x,o.y-34,22,120);spawnParts(o.x,o.y-20,'#d6b99b',18,100);chao()?.vibra(.4);return true;
 }
 /* Pancada pesada: racha primeiro, quebra na segunda. */
 function baterNoAbrigo(o){if(!o||o.estado!=='inteiro')return;o.golpes++;if(o.golpes>1)return quebrarAbrigo(o);solta(o.x,o.y-30,9,80);triggerScreenShake(4,160);som('hit')}
 const inteiros=()=>(extras.length?abrigos.concat(extras):abrigos).filter(o=>o.estado==='inteiro');
 const solta=(x,y,n,f,cs=['#f3e0bd','#d6b99b','#86656a','#63485a'])=>{for(let i=0;i<n;i++)lascas.push({x,y,dx:(Math.random()*2-1)*f,dy:(Math.random()*1.1-.3)*f*.6,h:(.4+Math.random()*.9)*f*.6,ms:0,dur:380+Math.random()*340,s:3+F(Math.random()*5),q:cs[i%cs.length]})};

 /* ═══ Olhar ═══ Um leque de luz que sai de {x,y} e para na primeira estátua. */
 function alcanceEm(o,a){
  const ca=cos(a),sa=sin(a)*.86,b=mundo().bounds;let L=o.alcance;
  // A luz é do piso: morre no pé do muro, sem pintar a arquibancada.
  if(ca>.001)L=min(L,(b.r+12-o.x)/ca);else if(ca<-.001)L=min(L,(b.l-12-o.x)/ca);
  if(sa>.001)L=min(L,(b.b+10-o.y)/sa);else if(sa<-.001)L=min(L,(b.t-16-o.y)/sa);
  for(const e of inteiros()){const dx=e.x-o.x,dy=e.y-6-o.y,n=hypot(ca,sa),f=(dx*ca+dy*sa)/n,l=A(dy*ca-dx*sa)/n;if(f>18&&l<CFG.abrigo.sombra)L=min(L,f/n+4)}
  return max(8,L);
 }
 function abrigado(o,p){return inteiros().some(e=>{const d=hypot(p.x-o.x,p.y-o.y)||1,ca=(p.x-o.x)/d,sa=(p.y-o.y)/d,dx=e.x-o.x,dy=e.y-6-o.y,f=dx*ca+dy*sa;return f>18&&f<d+6&&A(dy*ca-dx*sa)<CFG.abrigo.sombra})}
 function vePessoa(o,p){
  const dx=p.x-o.x,dy=(p.y-o.y)/.86,d=hypot(dx,dy);if(d>o.alcance+8||d<(o.de||0))return false;
  return A(virar(atan2(dy,dx)-o.a))<o.meio+8/max(40,d)&&!abrigado(o,p);
 }
 /* `k` vai de 0 a 1 no aviso; `aceso` é a hora em que ele petrifica. */
 function pintarOlhar(c,o,k,aceso,t){
  const n=max(16,F(o.meio*30)),p=[];for(let i=0;i<=n;i++){const a=o.a+(i/n*2-1)*o.meio,L=alcanceEm(o,a);p.push([o.x+cos(a)*L,o.y+sin(a)*L*.86,L,a])}
  c.save();c.beginPath();c.moveTo(o.x,o.y);for(const q of p)c.lineTo(R(q[0]),R(q[1]));c.closePath();
  c.fillStyle=aceso?'#f0ccff':'#8a3fd6';c.globalAlpha=!aceso?.09+.2*k:o.meio<3?.34+.16*(F(t/50)%2):.3;c.fill();
  // Faixas de pixel que correm do olho para fora; no aviso elas vão enchendo o leque.
  const passo=aceso?22:30,ate=aceso?1:k,corre=(t*(aceso?.5:.09))%passo;
  for(let i=0;i<=n;i+=2){const [,,L,a]=p[i];for(let d=26+corre;d<L*ate;d+=passo){c.globalAlpha=aceso?.8:.3+.4*k;caixa(c,o.x+cos(a)*d-3,o.y+sin(a)*d*.86-1,aceso?7:5,aceso?3:2,aceso?'#ffffff':'#d79bff')}}
  // Beirada do leque, bem marcada.
  c.globalAlpha=aceso?1:.5+.5*k;const q=aceso?'#fff':k>.72&&F(t/70)%2?'#ffe9ff':'#c06bff';
  for(let i=0;i<=n;i++)caixa(c,p[i][0]-3,p[i][1]-1,6,3,q);
  if(o.meio<3)for(const i of [0,n]){const [,,L,a]=p[i];for(let d=16;d<L;d+=11)caixa(c,o.x+cos(a)*d-2,o.y+sin(a)*d*.86-1,5,3,q)}
  // Sombra segura: colchetes azuis atrás de cada estátua que segura a luz.
  for(const e of inteiros()){
   const a=atan2(e.y-6-o.y,e.x-o.x),d=hypot(e.x-o.x,e.y-o.y);if(d>o.alcance||A(virar(atan2((e.y-6-o.y)/.86,e.x-o.x)-o.a))>o.meio+.12)continue;
   const x=e.x+cos(a)*46,y=e.y+sin(a)*42,s=.5+.5*sin(t*.012);c.globalAlpha=.6+.4*s;
   for(const u of [-1,1])for(const v of [-1,1]){caixa(c,x+u*24-(u>0?9:0),y+v*15-(v>0?3:0),9,3,'#7fe8ff');caixa(c,x+u*24-(u>0?3:0),y+v*15-(v>0?9:0),3,9,'#7fe8ff')}
  }
  c.restore();
 }

 /* ═══ Onda 32: a vontade do público ═══ */
 function jogar(tipo,p){
  const w=mundo(),q=w.bounds,bom=tipo<4,a=Math.random()*PI*2,d=bom?46+Math.random()*70:Math.random()*30,
   x=max(q.l+16,min(q.r-16,p.x+cos(a)*d)),y=max(q.t+16,min(q.b-12,p.y+sin(a)*d*.7)),lado=Math.random()<.5?-1:1;
  voando.push({tipo,bom,x,y,ox:Math.random()<.5?x+lado*160:lado<0?6:w.w-6,oy:q.t-120+Math.random()*50,ms:0,dur:bom?900:1150,gira:Math.random()*4});
 }
 function pousar(o){
  const c=CFG.favor;
  if(o.bom){caidos.push({tipo:o.tipo,x:o.x,y:o.y,ms:0});return}
  spawnParts(o.x,o.y,o.tipo===5?'#dc3c24':'#ad8b7e',9,54);som('hit');
  for(const p of herois())if(g.MXSinais.noElipse(p,o.x,o.y,c.raio,c.raio*.7)){p.takeDmg(parteDe(p,c.vida,c.dano));if(o.tipo===5)frear(p)}
 }
 function ganhar(o,p){
  if(o.tipo===2){p.hp=min(p.maxHp,p.hp+p.maxHp*CFG.favor.cura);spawnParts(o.x,o.y,'#ff8a8a',6,34)}else{api?.deps?.addCoins?.(CFG.favor.moeda);spawnParts(o.x,o.y,'#f0c052',6,34)}
 }
 /* A onda acabou com presente no ar ou no chão: vai tudo para os heróis, como as moedas da horda. */
 function recolher(){
  const l=herois().filter(p=>!p.dead),q=[...voando.filter(o=>o.bom&&!o.fim),...caidos.filter(o=>!o.fim)];
  if(l.length)q.forEach((o,i)=>ganhar(o,l[i%l.length]));caidos.length=0;return q.length;
 }
 const frear=p=>{p._atordoado=performance.now()+820;p.slowed=true;p.slowTimer=max(p.slowTimer||0,700)};
 function mudarFavor(n){
  if(venceu)return;
  favor=max(0,min(CFG.favor.meta,favor+n));const d=F(favor/25);
  if(d>degrau&&d<4){degrau=d;som('plateia','viva');chao()?.vibra(.7);aviso(['','A PLATEIA ACORDOU','ELES ESTÃO GOSTANDO','A ARENA GRITA SEU NOME'][d]);for(let i=0;i<3+d;i++){const l=herois();if(l.length)jogar([0,1,2,3][i%4],l[i%l.length])}}
  if(favor>=CFG.favor.meta&&!venceu&&api&&modo==='crowd_favor'){
   venceu=true;folga(CFG.favor.festa);chao()?.vibra(1);som('plateia','viva');for(let i=0;i<10;i++){const l=herois();if(l.length)jogar(i%3===2?2:i%3,l[i%l.length])}
   api.deps.addCoins?.(22);api.deps.addXp?.(20);api.complete('A PLATEIA ESCOLHEU VOCÊ');
  }
 }
 /* O relógio podia já estar no zero: segura a onda um instante para a festa aparecer. */
 function folga(ms){if(typeof waveTimer!=='undefined'&&waveTimer<ms)api?.deps?.setWaveTimer?.(ms)}
 function tickFavor(ms){
  const c=CFG.favor;semAbate+=ms;proxPresente-=ms;
  for(const p of herois()){const v=vidas.get(p)??p.hp;if(p.hp<v-p.maxHp*.015){mudarFavor(-c.apanha*min(2,(v-p.hp)/p.maxHp*8));if(Math.random()<.4)som('plateia','susto')}vidas.set(p,p.hp)}
  if(semAbate>2600)mudarFavor(-c.cai*ms/1000);
  if(semAbate>c.vaiaApos&&(proxVaia-=ms)<=0){proxVaia=c.vaia;som('plateia','vaia');for(const p of herois())for(let i=0;i<3;i++)jogar(4+F(Math.random()*4),p)}
  if(favor>40&&proxPresente<=0){proxPresente=c.presente;const l=herois();if(l.length)jogar(Math.random()<.3?2:1,l[F(Math.random()*l.length)])}
 }
 function contarAbates(){
  if(typeof kills==='undefined')return;if(abates===null||kills<abates){abates=kills;return}
  const n=kills-abates;if(!n)return;abates=kills;chao()?.vibra(.05*n);
  if(modo==='crowd_favor'&&api){const c=CFG.favor,rapido=relogio*1000-ultimoAbate<c.janela;ultimoAbate=relogio*1000;semAbate=0;proxVaia=0;mudarFavor(n*(c.abate+(rapido?c.ligeiro:0)))}
 }

 /* ═══ Onda 34: Olhos da Górgona ═══ */
 function criarIdolo(i,x,y){
  const c=CFG.idolo,hp=R(c.hp*(api.hpScale||1));
  const t=api.makeTarget({kind:'gorgon_idol',fixo:true,foraDaFila:true,label:`Ídolo ${i+1}`,x,y,hp,maxHp:hp,radius:c.raio,hitColor:'#d6b99b',healthOffset:104,estado:'sobe',ms:-i*300,espera:c.espera*(.4+i*.75),olhar:null,
   adjustDamage:(d,_,q)=>q.estado==='sobe'?0:q.estado==='abre'||q.estado==='olha'?d*c.bonus:d,
   customUpdate:moverIdolo,
   onDestroyed(q){
    q.olhar=null;solta(q.x,q.y-50,24,120);spawnParts(q.x,q.y-50,'#c06bff',16,96);triggerScreenShake(8,300);som('rupture');som('grecia','sibilo');chao()?.vibra(.5);restos.push({x:q.x,y:q.y});
    const faltam=idolos.filter(o=>!o.dead).length;api.deps.addXp?.(12);
    // A vida que o ídolo guardava volta para quem o quebrou.
    for(const p of herois())if(!p.dead){p.hp=min(p.maxHp,p.hp+p.maxHp*c.cura);spawnParts(p.x,p.y-14,'#ff8a8a',9,40)}
    if(!faltam)folga(c.festa);if(!faltam)api.complete('OS OLHOS SE FECHARAM · O TRONO ESTÁ VAZIO');else api.deps.spawnNotice(320,188,`ÍDOLO QUEBRADO · ${3-faltam}/3 · VIDA DEVOLVIDA`,0);
   }});
  t.isElite=true;idolos.push(t);
 }
 const restos=[];
 function moverIdolo(t,dt){
  const c=CFG.idolo,ms=dt*1000;t.ms+=ms;const troca=e=>{t.estado=e;t.ms=0};
  if(t.estado==='sobe'){if(t.ms>c.sobe){troca('fecha');t.ms=0}return}
  if(t.estado==='fecha'){
   t.espera-=ms;if(t.espera>0)return;
   // Um ídolo abre os olhos por vez: sempre dá para ler de onde vem a luz.
   if(idolos.some(o=>!o.dead&&(o.estado==='abre'||o.estado==='olha')))return;
   const p=herois().reduce((m,q)=>!m||hypot(q.x-t.x,q.y-t.y)<hypot(m.x-t.x,m.y-t.y)?q:m,null);if(!p)return;
   t.olhar={x:t.x,y:t.y-18,a:atan2((p.y-t.y+18)/.86,p.x-t.x),meio:c.meio,alcance:c.alcance};troca('abre');som('grecia','abre');return;
  }
  if(t.estado==='abre'){
   if(t.ms<c.abre*.45){const p=herois().reduce((m,q)=>!m||hypot(q.x-t.x,q.y-t.y)<hypot(m.x-t.x,m.y-t.y)?q:m,null);if(p){const f=virar(atan2((p.y-t.olhar.y)/.86,p.x-t.olhar.x)-t.olhar.a),v=1.6*dt;t.olhar.a+=max(-v,min(v,f))}}
   if(t.ms>c.abre){troca('olha');t.pegou=new Set();som('grecia','raio');triggerScreenShake(4,200)}return;
  }
  for(const p of herois())if(!t.pegou.has(p)&&vePessoa(t.olhar,p)){t.pegou.add(p);petrifica(p,c.pedra,parteDe(p,c.vida,c.dano))}
  if(t.ms>c.olha){troca('fecha');t.olhar=null;t.espera=c.fecha*(.8+.5*Math.random())*max(1,idolos.filter(o=>!o.dead).length*.8)}
 }

 /* ═══ Ligação com os objetivos ═══ */
 function iniciar(id,ferramentas){
  api=ferramentas;modo=id;idolos=[];voando.length=0;caidos.length=0;vidas=new Map();restos.length=0;
  if(id==='crowd_favor'){favor=0;degrau=0;venceu=false;semAbate=0;proxVaia=0;proxPresente=CFG.favor.presente;ultimoAbate=-1e9;abates=typeof kills==='undefined'?null:kills;aviso('CONQUISTE A PLATEIA',202);som('plateia','viva');chao()?.vibra(.8)}
  else if(id==='gorgon_eyes'){
   erguerAbrigos();aviso('TRÊS ÍDOLOS BROTARAM DO CHÃO',202);triggerScreenShake(5,800);
   chao().idolos(mundo()).forEach((o,i)=>criarIdolo(i,o.x,o.y));
  }else if(id==='medusa')erguerAbrigos();
 }
 function novaOnda(n){if(n<34){abrigos.length=0;restos.length=0}if(n!==35)chao()?.trono?.(n>=31&&n<35)}
 function hud(){
  if(modo==='crowd_favor')return {detail:semAbate>CFG.favor.vaiaApos?'Eles estão vaiando! Derrote alguém, e rápido.':`Aplausos · ${R(favor)}/100 · abates seguidos valem mais; apanhar tira pontos`,progress:favor/CFG.favor.meta};
  if(modo==='gorgon_eyes'){
   const v=idolos.filter(o=>!o.dead),olha=v.some(o=>o.estado==='abre'||o.estado==='olha');
   return {detail:olha?'Olhos se abrindo! Corra para trás de uma estátua.':`Quebre os ídolos · ${3-v.length}/3 · de olhos abertos eles apanham mais`,progress:1-v.reduce((s,t)=>s+t.hp/t.maxHp,0)/3};
  }
  if(modo==='medusa')return g.MXMedusa?.hud?.()||{detail:'Use as estátuas de escudo.'};
  return {detail:''};
 }

 /* ═══ Tempo ═══ */
 function tick(dt){
  const ms=dt*1000;relogio+=dt;g.MXGregos?.tick(dt);g.MXQuimera?.tick?.(dt);g.MXMedusa?.tick?.(dt);
  if(mundo()?.arena!=='greece'){if(abrigos.length||voando.length||caidos.length||modo)reset();return}
  contarAbates();if(modo==='crowd_favor'&&api&&favor<CFG.favor.meta)tickFavor(ms);
  for(const o of abrigos){
   o.ms+=ms;
   if(o.estado==='sobe'&&o.ms>CFG.abrigo.sobe){o.estado='inteiro';o.ms=0;triggerScreenShake(3,120);spawnParts(o.x,o.y,'#d6b99b',8,50)}
   else if(o.estado==='caco'&&o.ms>CFG.abrigo.volta){o.estado='sobe';o.ms=0}
  }
  for(const o of voando){o.ms+=ms;if(o.ms>=o.dur&&!o.fim){o.fim=true;pousar(o)}}
  for(let i=voando.length-1;i>=0;i--)if(voando[i].fim)voando.splice(i,1);
  for(const o of caidos){
   o.ms+=ms;const p=herois().find(q=>hypot(q.x-o.x,q.y-o.y)<30);
   if(p&&o.ms>120){o.fim=true;som('coin');ganhar(o,p)}
   if(o.ms>9000)o.fim=true;
  }
  for(let i=caidos.length-1;i>=0;i--)if(caidos[i].fim)caidos.splice(i,1);
  for(const q of lascas)q.ms+=ms;for(let i=lascas.length-1;i>=0;i--)if(lascas[i].ms>lascas[i].dur)lascas.splice(i,1);
 }

 /* ═══ Desenho ═══ */
 const quadro=(c,nome,i,w,h,x,y,e=2)=>{const im=arte(nome);if(im?.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(im,i*w,0,w,h,R(x),R(y),w*e,h*e)}};
 function under(c,t){
  if(mundo()?.arena==='greece'){
   for(const o of idolos)if(!o.dead&&o.olhar)pintarOlhar(c,o.olhar,o.estado==='olha'?1:u01(o.ms/CFG.idolo.abre),o.estado==='olha',t);
   for(const o of olhares)pintarOlhar(c,o,o.k,o.aceso,t);
   for(const o of abrigos)if(o.estado==='sobe'&&o.ms>0){const k=o.ms/CFG.abrigo.sobe;c.globalAlpha=.8*(1-k*.6);for(let i=0;i<14;i++){const a=i/14*PI*2;caixa(c,o.x+cos(a)*40-3,o.y+sin(a)*16-2+sin(i*5+t*.04)*2,7,4,i%2?'#d6b99b':'#63485a')}c.globalAlpha=1}
   for(const o of voando)if(!o.bom)g.MXSinais.elipse(c,o.x,o.y,CFG.favor.raio,CFG.favor.raio*.7,u01(o.ms/o.dur));
  }
  g.MXGregos?.under(c,t);g.MXQuimera?.under?.(c,t);g.MXMedusa?.under?.(c,t);
 }
 function pintarAbrigo(c,o,t){
  const sobe=o.estado==='sobe'?suave(u01(o.ms/CFG.abrigo.sobe)):1,i=o.estado==='caco'?2:o.golpes?1:0;if(sobe<=0)return;
  caixa(c,o.x-46,o.y+4,92,10,'#0b051488');c.save();c.beginPath();c.rect(o.x-60,o.y-150,120,164);c.clip();
  if(o.estado==='caco'&&o.ms>CFG.abrigo.volta-1200)c.globalAlpha=F(o.ms/90)%2?.5:1;
  const tr=o.estado==='sobe'?R(sin(o.ms*.09)*2):0;quadro(c,'abrigo',i,48,62,o.x-48+tr,o.y-112+(1-sobe)*124);c.restore();
 }
 function pintarIdolo(c,o,t){
  const s=o.estado==='sobe'?suave(u01(o.ms/CFG.idolo.sobe)):1,ab=o.estado==='abre',i=o.estado==='olha'||ab&&o.ms>CFG.idolo.abre*.6?2:ab?1:o.hp<o.maxHp*.5?3:0;if(s<=0)return;
  caixa(c,o.x-38,o.y+4,76,9,'#0b051488');c.save();c.beginPath();c.rect(o.x-64,o.y-150,128,164);c.clip();quadro(c,'idolo',i,56,64,o.x-56+(ab?R(sin(t*.08)*1.5):0),o.y-116+(1-s)*128);c.restore();
  if(o.flashTimer>60){c.globalAlpha=.5;for(let k=0;k<6;k++)caixa(c,o.x-20+k*8,o.y-90+(k*13)%34,5,4,'#fff');c.globalAlpha=1}
  if(o.hp<o.maxHp)drawHPBar(o.x,o.y-122,o.hp/o.maxHp,54);
 }
 function ents(c,t){
  const l=[...(g.MXGregos?.ents(c,t)||[]),...(g.MXQuimera?.ents?.(c,t)||[]),...(g.MXMedusa?.ents?.(c,t)||[])];if(mundo()?.arena!=='greece')return l;
  for(const o of abrigos)l.push({y:o.y+6,fn:()=>pintarAbrigo(c,o,t)});
  for(const o of idolos)if(!o.dead)l.push({y:o.y+6,fn:()=>pintarIdolo(c,o,t)});
  for(const o of restos)l.push({y:o.y-8,fn(){c.save();quadro(c,'idolo',4,56,64,o.x-56,o.y-116);c.restore()}});
  for(const o of caidos)l.push({y:o.y,fn(){const s=o.ms>7600&&F(o.ms/110)%2?0:1;if(!s)return;c.save();caixa(c,o.x-8,o.y+7,16,4,'#0b051466');quadro(c,'jogados',o.tipo,12,12,o.x-12,o.y-14-A(sin(o.ms*.004))*4);c.restore()}});
  return l;
 }
 function over(c,t){
  for(const o of voando){
   const k=u01(o.ms/o.dur),x=o.ox+(o.x-o.ox)*k,y=o.oy+(o.y-o.oy)*k-sin(k*PI)*70;c.save();c.translate(R(x),R(y));c.rotate(F((o.gira+k*7)*2)*PI/4);quadro(c,'jogados',o.tipo,12,12,-12,-12);c.restore();
  }
  for(const q of lascas){const k=q.ms/q.dur,s=max(2,R(q.s*(1-k*.4)));caixa(c,q.x+q.dx*k,q.y+q.dy*k-sin(k*PI)*q.h+k*k*34,s,s,q.q)}
  g.MXGregos?.over(c,t);g.MXQuimera?.over?.(c,t);g.MXMedusa?.over?.(c,t);
 }
 const solidos=()=>mundo()?.arena!=='greece'?[]:abrigos.concat(extras).filter(o=>o.estado==='inteiro'||o.estado==='sobe'&&o.ms>200);
 const alvos=()=>g.MXMedusa?.alvos?.()||[];
 function encerrar(){if(api)recolher();idolos=[];modo=null;api=null;voando.length=0;olhares.length=0}
 function reset(){api=null;encerrar();abrigos.length=extras.length=caidos.length=lascas.length=restos.length=0;favor=0;abates=null;g.MXGregos?.reset();g.MXQuimera?.reset?.();g.MXMedusa?.reset?.()}
 g.MXGrecia={CFG,IDS,iniciar,encerrar,novaOnda,hud,tick,under,ents,over,solidos,alvos,reset,petrifica,parteDe,erguerAbrigos,quebrarAbrigo,baterNoAbrigo,abrigos,extras,inteiros,abrigado,vePessoa,pintarOlhar,olhares,lascas:solta,jogar,
  estado:()=>({modo,favor,idolos,voando,caidos,abrigos}),mudarFavor};
})(globalThis);
