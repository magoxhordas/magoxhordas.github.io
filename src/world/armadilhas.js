/* Os círculos do chão de cada região. O aro avisa, enche e dispara; quem estiver com o PÉ dentro
   sente: heróis, a horda e o exército do Necromante. Castelo e vulcão ferem, as outras prendem.

   Relógio de cada círculo, em segundos: até 4,35 dorme, até 5,95 avisa, até 6,8 está disparado.
   O aro no chão é de footfalls.js; o bote que sobe dele e a regra estão aqui; o laço que fica no
   corpo de quem foi pego está em body-fx.js, que pergunta por ele em `preso`. */
(function(g){
'use strict';
const {sin,cos,PI,min,max,round:R,floor:F,hypot,abs}=Math,w=g.MXWorld;
const CICLO=6.8,AVISO=4.35,BOTE=5.95,PRENDE=1.25,LENTO=.36;
const REGIAO={
 crypt:{nome:'Selo antigo',dano:.06,horda:.22,el:'shadow'},
 forest:{nome:'Teia',laco:'teia'},
 snow:{nome:'Geada',laco:'gelo'},
 desert:{nome:'Areia movediça',laco:'areia'},
 volcano:{nome:'Erupção',dano:.09,horda:.3,el:'fire'},
 ship:{nome:'Laço de corda',laco:'corda'},
 greece:{nome:'Selo de serpente',laco:'serpente'}
};
/* O círculo é do chão: vale onde o pé pisa, não o peito, que fica uns 14 px acima. */
const pe=e=>e.y+(e.classId?14:(e.radius||14)*.8);
const dentro=(z,e)=>hypot(e.x-z.x,pe(e)-z.y)<z.radius+4;
const prende=(e,laco)=>{e._laco={tipo:laco,de:w.elapsed,ate:w.elapsed+PRENDE}};
function preso(e){
 const q=e?._laco;if(!q)return null;
 if(w.elapsed>=q.ate||w.elapsed<q.de){e._laco=null;return null}
 return {tipo:q.tipo,entra:min(1,(w.elapsed-q.de)/.16),solta:min(1,(q.ate-w.elapsed)/.28)};
}
function pegaHeroi(p,z,q){
 if(p._dashActive){z.pegos.add(p);g.MXCombat?.dodge(p);return}
 if(q.dano){
  if(p.inv)return;                         // ainda piscando de outro golpe: o círculo espera
  z.pegos.add(p);p.takeDmg(max(4,p.maxHp*q.dano));
  campaignStatusEffects.markEnemy(p,q.el,520);
 }else{z.pegos.add(p);prende(p,q.laco);p._rvSnare=p._laco.ate}
 g.Audio?.reforged?.('pulse',w.arena);
 spawnLevelUpNotice(p.x,p.y-38,q.nome,p.idx);
}
function pegaOutro(e,z,q,servo){
 z.pegos.add(e);
 const ang=Math.atan2(e.y-z.y,e.x-z.x);
 if(q.dano){
  if(servo)g.NecromancerSystem.hurtSummon(e,e.maxHp*q.dano*1.5,ang);
  else{campaignStatusEffects.markEnemy(e,q.el,700);g.MXDevorador.fereHorda(e,e.maxHp*q.horda*(e.isElite?.5:1),ang)}
  return;
 }
 if(!servo&&e.slowImmune&&e.isElite)return; // elite que nada segura
 prende(e,q.laco);if(!servo)e._veilRoot=max(e._veilRoot||0,PRENDE);
}
function tick(herois){
 const q=REGIAO[w.arena];if(!q)return;
 // A esquiva arrebenta o laço.
 for(const p of herois)if(p._laco&&p._dashActive){p._laco=null;p._rvSnare=0}
 for(const z of w.zones){
  const n=w.elapsed+z.phase,a=n%CICLO,volta=F(n/CICLO);
  z.hot=a>=BOTE;z.warning=a>=AVISO&&!z.hot;
  if(!z.hot)continue;
  z.k=(a-BOTE)/(CICLO-BOTE);
  // Cada disparo pega uma vez. A conta é por volta do relógio: um evento no meio pausa os círculos.
  if(z.volta!==volta){z.volta=volta;z.pegos=new WeakSet()}
  for(const p of herois)if(!z.pegos.has(p)&&dentro(z,p))pegaHeroi(p,z,q);
  const D=g.MXDevorador;if(!D)continue;
  for(const e of D.horda())if(!z.pegos.has(e)&&dentro(z,e))pegaOutro(e,z,q,false);
  for(const s of D.servos())if(!z.pegos.has(s)&&dentro(z,s))pegaOutro(s,z,q,true);
 }
}

/* ── O bote ── Oito quadros por região, desenhados uma vez: metade atrás de quem está no círculo,
   metade na frente. Um pixel da arte vale dois na arena. */
const N=8,LA=62,AL=64,CX=31,CY=40;
const altura=k=>k<.14?k/.14:k<.6?1:1-(k-.6)/.4;
const OSSO=['#f7f1dc','#cfc49f','#8a7d62'],GELO=['#ffffff','#b6ecff','#5a9fd8'],AREIA=['#ffe6ac','#dca050','#9a6433'],
 SEDA=['#ffffff','#cfe0dd'],CORDA=['#f0cf8c','#c08a48','#7c5227'],COBRA=['#c6f58c','#63b04a','#2c6638'];
const TINTA={crypt:'#1b1430',snow:'#163566',greece:'#14251c',ship:'#24140d'};
/* Traço grosso ao longo de uma curva: luz de um lado, sombra do outro. */
function haste(put,ponto,n,grosso,[luz,meio,sombra],marca){
 for(let i=0;i<=n;i++){
  const q=i/n,[x,y]=ponto(q),l=max(1,R(grosso(q))),X=R(x-l/2),Y=R(y);
  put(X,Y,l,l>2?2:1,meio);put(X+l-1,Y,1,l>2?2:1,sombra);if(l>1)put(X,Y,1,1,luz);
  if(marca)marca(i,X,Y,l);
 }
}
/* Costela que sai da beirada do selo e fecha para dentro. */
function costela(put,x,y,h,dir,abre){
 if(h<2)return;
 haste(put,q=>[x+dir*abre*(1-cos(q*PI*.56)),y-h*sin(q*PI*.56)],R(h*1.9),q=>3.4-q*2.2,OSSO);
 put(x-2,y,5,2,OSSO[1]);put(x-2,y+1,5,1,OSSO[2]);
}
function cristal(put,x,y,h,larg,torto){
 for(let r=0;r<h;r++){
  const q=r/h,l=max(1,R(larg*(q<.22?.78+q:1-(q-.22)/.78))),cx=R(x-l/2+torto*q*h);
  put(cx,y-r,l,1,GELO[1]);put(cx,y-r,max(1,F(l*.34)),1,GELO[0]);if(l>2)put(cx+l-F(l*.34),y-r,max(1,F(l*.34)),1,GELO[2]);
 }
}
function chama(put,x,y,h,alto,s,k){
 for(let r=0;r<h;r++){
  const q=r/alto,l=max(1,R(6*sin(PI*min(1,.32+q*.7)))),cx=x-F(l/2)+R(sin(q*5+s*2+k*9)*q*2.4);
  put(cx,y-r,l,1,q<.7?'#ec4a1a':'#b8321c');if(l>2)put(cx+1,y-r,l-2,1,q<.5?'#ffb13c':'#ec4a1a');if(l>4)put(cx+2,y-r,l-4,1,'#fff2b0');
 }
}
/* Serpente que arma o bote: o corpo faz um S e a cabeça olha para o centro. */
function serpente(put,x,y,h,dir,lingua){
 if(h<3)return;
 const onde=q=>[x+dir*(sin(q*PI*1.55)*4.4+q*1.5),y-q*h];
 haste(put,onde,R(h*1.7),q=>3.6-q*.8,COBRA,(i,X,Y,l)=>{if(i%5===0)put(X+1,Y,max(1,l-2),1,COBRA[0])});
 put(x-3,y,7,2,COBRA[2]);put(x-2,y,5,1,COBRA[1]);
 if(h<10)return;
 const [u,v]=onde(1),X=R(u),Y=R(v),d=(n,l)=>dir>0?X+n:X-n-l+1;
 put(d(-2,5),Y-3,5,1,COBRA[0]);put(d(-2,7),Y-2,7,2,COBRA[1]);put(d(-1,5),Y,5,1,COBRA[2]);put(d(1,1),Y-2,1,1,'#f0b8ff');
 if(lingua){put(d(5,2),Y-1,2,1,'#ff6a6a');put(d(7,1),Y-2,1,1,'#ff6a6a');put(d(7,1),Y,1,1,'#ff6a6a')}
}
function risca(put,x0,y0,x1,y1,arco,cor,cor2){
 const n=max(1,F(hypot(x1-x0,y1-y0)));
 for(let i=0;i<=n;i++){const q=i/n;put(R(x0+(x1-x0)*q),R(y0+(y1-y0)*q-sin(PI*q)*arco),1,1,i%4===3?cor2:cor)}
}
function quadroDe(arena,k,frente){
 const l=[],put=(x,y,a,b,cor)=>l.push([x,y,a,b,cor]),raio=14.5,meu=y=>frente?y>=0:y<0;
 if(arena==='forest'){ // a teia salta do aro e fecha em cima
  const u=altura(k),topo=CY-R(24*u)+R(max(0,k-.6)*22);
  for(let i=0;i<10;i++){const a=(i+.5)*PI/5,x=cos(a)*19,y=sin(a)*19;if(meu(y))risca(put,CX+R(x),CY+R(y),CX+R(x*.1),topo+R(y*.1),5*u,SEDA[0],SEDA[1])}
  for(const q of [.38,.7])for(let i=0;i<60;i++){const a=i*PI/30,m=19*(1-q)+2;if(meu(sin(a))&&i%6)put(CX+R(cos(a)*m),R(CY+sin(a)*m*.8-(CY-topo)*q-sin(PI*q)*5*u+abs(sin(a*5))*1.4),1,1,SEDA[1])}
 }else if(arena==='ship'){ // a volta da corda sobe e aperta
  const u=min(1,k/.34),m=19-11*u,sobe=R(9*u*(k<.75?1:1-(k-.75)*4));
  for(const [d,v] of [[0,0],[4,2]])for(let i=0;i<76;i++){const a=i*PI/38,s=sin(a);if(!meu(s))continue;const x=CX+R(cos(a)*(m+d*.4)),y=CY+R(s*(m*.62))-sobe+d;put(x,y,2,2,CORDA[(i+v)%4<2?1:0]);if(i%4===3)put(x,y+1,1,1,CORDA[2])}
  if(frente)risca(put,CX+2,CY+R(m*.62)-sobe+3,CX+17,CY+17,-2,CORDA[1],CORDA[2]);
 }else if(arena==='crypt'){
  const u=altura(k);
  for(const [y,larg,h] of [[-13,12,20],[-5,17,22],[4,18,22],[12,14,19]])if(meu(y))for(const dir of [-1,1])costela(put,CX-dir*larg,CY+y,R(h*u),dir,larg*(.35+.5*u));
 }else if(arena==='snow'){
  const u=altura(k);
  for(const [x,y,h,l,o] of [[-3,-15,19,7,-.04],[10,-12,14,6,.12],[-13,-9,15,6,-.14],[17,-3,18,7,.16],[-18,2,20,7,-.16],[14,8,13,6,.12],[-11,11,15,7,-.1],[3,15,11,6,.05]])if(meu(y))cristal(put,CX+x,CY+y,R(h*u),l,o);
 }else if(arena==='volcano')for(let i=0;i<11;i++){
  const a=i*PI*2/11+.3,m=i%3===1?raio*.62:raio,y=sin(a)*m,alto=21*(i%3===1?.72:i%2?1:.84);if(meu(y))chama(put,CX+R(cos(a)*m),CY+R(y),R(alto*altura(max(0,k-(i%4)*.025))),alto,i,k);
 }else if(arena==='desert'){ // redemoinho: três braços de areia girando para o fundo, e grãos que pulam na beirada
  const u=min(1,k/.18)*(k<.72?1:1-(k-.72)/.28);
  for(let j=0;j<3;j++)for(let i=0;i<46;i++){
   const q=i/46,m=(18.5-15*q)*(.5+.5*u),a=j*PI*2/3+q*3.6+k*7,x=cos(a)*m,y=sin(a)*m,l=q<.2?2:q<.75?3:2;if(!meu(y)||u<.05)continue;
   put(CX+R(x)-1,CY+R(y)-R(2*u),l,1,AREIA[0]);put(CX+R(x)-1,CY+R(y)-R(2*u)+1,l,1,AREIA[1]);put(CX+R(x)-1,CY+R(y)-R(2*u)+2,l,1,AREIA[2]);
  }
  for(let i=0;i<16;i++){const a=i*2.4,s=(k*1.6+i*.37)%1,m=18-s*9,y=sin(a)*m;if(meu(y))put(CX+R(cos(a)*m),CY+R(y-26*s*(1-s)*(.5+(i%3)*.3)),i%4?1:2,i%4?1:2,AREIA[i%2])}
 }else if(arena==='greece'){
  const u=altura(k);
  for(const [x,y,h] of [[-9,-14,17],[10,-12,19],[-18,1,19],[18,3,17],[-9,14,14],[9,15,16]])if(meu(y))serpente(put,CX+x,CY+y,R(h*u),x<0?1:-1,k>.2&&k<.55&&(x+y&1));
 }
 return l;
}
const folhas={};
function folha(arena){
 if(folhas[arena])return folhas[arena];
 const el=document.createElement('canvas');el.width=LA*N;el.height=AL*2;const c=el.getContext('2d'),tinta=TINTA[arena];
 for(let i=0;i<N;i++)for(const lado of [0,1]){
  const l=quadroDe(arena,(i+.5)/N,lado===1).sort((a,b)=>a[1]-b[1]);
  c.save();c.beginPath();c.rect(i*LA,lado*AL,LA,AL);c.clip();c.translate(i*LA,lado*AL);
  if(tinta){c.fillStyle=tinta;for(const [x,y,a,b] of l){c.fillRect(x-1,y,a+2,b);c.fillRect(x,y-1,a,b+2)}}
  for(const [x,y,a,b,cor] of l){c.fillStyle=cor;c.fillRect(x,y,a,b)}
  c.restore();
 }
 return folhas[arena]=el;
}
function ents(c){
 const l=[];if(!REGIAO[w.arena]||campaignEvents.isActive()||bossRushMode||typeof document==='undefined')return l;
 for(const z of w.zones){
  if(!z.hot||!g.MXCamera.visible(z))continue;
  const el=folha(w.arena),i=w.cfg.motion?3:min(N-1,F(z.k*N)),x=R(z.x)-CX*2,y=R(z.y)-CY*2;
  // A fila compara com a altura do peito de quem anda; o chão do círculo fica 14 px abaixo dela.
  for(const lado of [0,1])l.push({y:z.y-14+(lado?z.radius*.7:-z.radius*.7),fn:()=>{const s=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(el,i*LA,lado*AL,LA,AL,x,y,LA*2,AL*2);c.imageSmoothingEnabled=s}});
 }
 return l;
}
g.MXArmadilhas={REGIAO,CICLO,AVISO,BOTE,PRENDE,LENTO,pe,dentro,preso,tick,ents,folha};
})(globalThis);
