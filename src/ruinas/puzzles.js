/* Os puzzles das Ruínas do Véu, só a lógica: sorteio, regras e conferência. Todo sorteio tem solução.
   A cena (sala, heróis, telas) mora em ruinas.js; as falas das estátuas, em estatuas-falas.js. */
(function(g){
'use strict';
const inteiro=(r,a,b)=>a+Math.floor(r()*(b-a+1)),um=(r,l)=>l[Math.floor(r()*l.length)];
const baralha=(r,l)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};

/* ═══ Espelhos ═══ A luz entra pela esquerda e precisa sair por cima, na coluna da porta.
   Cada espelho tem dois jeitos: 0 é "/", 1 é "\". Os da mesma cor giram juntos. */
const COLS=11,LINS=6,PORTA=5,SEGUNDOS=80;
const chave=(c,l)=>c+','+l;
/* Caminho da luz: pontos por onde passa, espelhos tocados e se chegou. */
function luz(p){
 const mapa=new Map(p.espelhos.map(e=>[chave(e.c,e.l),e])),pontos=[[-1,p.linha]],toca=[];
 let c=-1,l=p.linha,dx=1,dy=0;
 for(let n=0;n<90;n++){
  c+=dx;l+=dy;
  if(c<0||l<0||c>=COLS||l>=LINS){pontos.push([c,l]);return {pontos,toca,chega:l<0&&c===PORTA}}
  const e=mapa.get(chave(c,l));if(!e)continue;
  pontos.push([c,l]);toca.push(e);
  [dx,dy]=e.lado?[dy,dx]:[-dy,-dx];
 }
 return {pontos,toca,chega:false};
}
/* Um logo abaixo do outro se escondem na sala. */
const colado=(l,c,y)=>l.some(e=>e.c===c&&Math.abs(e.l-y)<2);
function espelhos(r=Math.random){
 for(;;){
  // Cinco curvas: deitado, em pé, deitado, em pé, deitado e sobe até a porta.
  const linha=inteiro(r,1,LINS-1),l=[];let c=-1,y=linha,dx=1,dy=0,bom=true;
  for(let i=0;i<5&&bom;i++){
   const deitado=dy===0;
   if(i===4)c=PORTA;else if(deitado)c+=dx*inteiro(r,1,5);else y+=dy*inteiro(r,1,4);
   if(c<0||c>=COLS||y<0||y>=LINS||l.some(e=>e.c===c&&e.l===y)||colado(l,c,y)||i===4&&!(Math.sign(c-l[3].c)===dx)){bom=false;break}
   let nx=0,ny=0;if(deitado)ny=i===4?-1:um(r,[-1,1]);else nx=um(r,[-1,1]);
   // "/" leva direita para cima; "\" leva direita para baixo.
   const lado=dx===-ny&&dy===-nx?0:1;
   l.push({c,l:y,lado,caminho:true});dx=nx;dy=ny;
  }
  if(!bom||l[4].l<1)continue;
  const p={linha,espelhos:l},t=luz(p);
  if(!t.chega||t.toca.length!==5||new Set(t.toca).size!==5)continue;
  // Três espelhos que só atrapalham, fora do caminho certo.
  const no=new Set();for(let i=1;i<t.pontos.length;i++){let [a,b]=t.pontos[i-1];const [u,v]=t.pontos[i];while(a!==u||b!==v){a+=Math.sign(u-a);b+=Math.sign(v-b);no.add(chave(a,b))}}
  const livres=[];for(let a=0;a<COLS;a++)for(let b=0;b<LINS;b++)if(!no.has(chave(a,b))&&!(b===LINS-1&&Math.abs(a-PORTA)<2))livres.push([a,b]);
  if(livres.length<3)continue;
  for(const [a,b] of baralha(r,livres))if(l.length<8&&!colado(l,a,b))l.push({c:a,l:b,lado:inteiro(r,0,1),caminho:false});
  if(l.length<8)continue;
  // Dois pares de cor: um só do caminho, outro que mistura caminho e estorvo.
  const cam=baralha(r,l.slice(0,5)),fora=um(r,l.slice(5));
  l.forEach((e,i)=>{e.cor='ouro';e.grupo=i});
  for(const [a,b,cor] of [[cam[0],cam[1],'violeta'],[cam[2],fora,'rubro']]){a.cor=b.cor=cor;b.grupo=a.grupo}
  const certo=l.map(e=>e.lado),grupos=[...new Set(l.slice(0,5).map(e=>e.grupo))];
  for(let k=0;k<20;k++){
   l.forEach((e,i)=>{e.lado=certo[i]});
   const vira=baralha(r,grupos).slice(0,inteiro(r,3,grupos.length));
   for(const e of l)if(vira.includes(e.grupo))e.lado^=1;
   if(!luz(p).chega)return {...p,giros:vira.length,certo};
  }
 }
}
function gira(p,e){for(const v of p.espelhos)if(v.grupo===e.grupo)v.lado^=1;return luz(p).chega}

/* ═══ Chão que cai ═══ Caminho seguro de baixo para cima, sem buraco entre uma laje e outra. */
const LC=9,LL=5,QUEDAS=3;
function lajes(r=Math.random){
 for(;;){
  let c=inteiro(r,1,LC-2);const caminho=[[c,LL-1]];
  for(let l=LL-1;l>=0;l--){
   const n=l===LL-1||l===0?inteiro(r,0,2):inteiro(r,1,4),s=c<2?1:c>LC-3?-1:um(r,[-1,1]);
   for(let i=0;i<n&&c+s>=0&&c+s<LC;i++){c+=s;caminho.push([c,l])}
   if(l)caminho.push([c,l-1]);
  }
  if(caminho.length>=11&&caminho.length<=17)return {caminho,certas:new Set(caminho.map(([a,b])=>chave(a,b))),caidas:new Set(),pisadas:new Set(),quedas:0};
 }
}
const segura=(p,c,l)=>p.certas.has(chave(c,l))&&!p.caidas.has(chave(c,l));

/* ═══ Estátuas mentirosas ═══ Uma guarda a chave e só uma diz a verdade.
   Frase: [tipo, de quem]. Tipos: eu, eunao, com, sem, mente, sincera. */
const valor=(f,i,onde,honesta)=>({eu:onde===i,eunao:onde!==i,com:onde===f[1],sem:onde!==f[1],mente:honesta!==f[1],sincera:honesta===f[1]})[f[0]];
/* Lugares da chave que combinam com "só uma diz a verdade". */
function lugares(frases){
 const s=new Set();
 for(let onde=0;onde<3;onde++)for(let h=0;h<3;h++)if(frases.every((f,i)=>valor(f,i,onde,h)===(i===h)))s.add(onde);
 return [...s];
}
function estatuas(r=Math.random){
 for(;;){
  const frases=[0,1,2].map(i=>{const tipo=um(r,['eu','eunao','com','sem','mente','sincera']);return [tipo,um(r,[0,1,2].filter(v=>v!==i))]});
  if(new Set(frases.map(f=>f[0])).size<2)continue;
  const l=lugares(frases);if(l.length!==1)continue;
  const honesta=[0,1,2].find(h=>frases.every((f,i)=>valor(f,i,l[0],h)===(i===h)));
  return {frases,onde:l[0],honesta};
 }
}
g.MXPuzzles=Object.freeze({espelhos,luz,gira,lajes,segura,estatuas,lugares,valor,chave,um,baralha,COLS,LINS,PORTA,SEGUNDOS,LC,LL,QUEDAS});
})(globalThis);
