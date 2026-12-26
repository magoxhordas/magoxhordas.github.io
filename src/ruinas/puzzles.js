/* Os puzzles das Ruínas do Véu, só a lógica: sorteio, regras e conferência. Todo sorteio tem solução.
   A cena (sala, heróis, telas) mora em ruinas.js; as falas das estátuas, em estatuas-falas.js. */
(function(g){
'use strict';
const F=Math.floor;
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
/* ═══ Runas ═══ Cinco pedras acendem em ordem; repete-se a ordem. Cada volta mostra uma a mais. */
const PEDRAS=5,VOLTAS=[3,4,5],ERROS=2;
function runas(r=Math.random){
 const seq=[];while(seq.length<VOLTAS.at(-1)){const v=inteiro(r,0,PEDRAS-1);if(v!==seq.at(-1)&&seq.filter(q=>q===v).length<2)seq.push(v)}
 return {seq,volta:0,feito:0,erros:0};
}
/* Toque numa pedra: 'errou', 'segue', 'volta' (acabou esta) ou 'fim'. Errar repete a volta. */
function tocaRuna(p,i){
 if(p.seq[p.feito]!==i){p.erros++;p.feito=0;return 'errou'}
 if(++p.feito<VOLTAS[p.volta])return 'segue';
 p.feito=0;return ++p.volta>=VOLTAS.length?'fim':'volta';
}

/* ═══ Blocos ═══ Três pedras, três placas e colunas no meio. Só dá para empurrar. O tabuleiro nasce do fim
   para o começo, puxando as pedras a partir das placas: por isso todo sorteio tem saída. */
const BC=9,BL=5,LADOS=[[1,0],[-1,0],[0,1],[0,-1]],BW=BC+2;
const SEG_BLOCOS=150;
const casa=(c,l)=>(l+1)*BW+c+1,colDe=k=>k%BW-1,linDe=k=>F(k/BW)-1;
const noTabuleiro=(c,l)=>c>=0&&l>=0&&c<BC&&l<BL;
/* Casas onde o herói chega andando, contando a volta por fora do tabuleiro. */
function alcance(blocos,colunas,de){
 const visto=new Uint8Array(BW*(BL+2));for(const k of [...blocos,...colunas])visto[k]=2;
 if(visto[de])return visto;const pilha=[de];visto[de]=1;
 while(pilha.length){const k=pilha.pop(),c=colDe(k),l=linDe(k);for(const [a,b] of LADOS){const u=c+a,v=l+b;if(u<-1||v<-1||u>BC||v>BL)continue;const q=casa(u,v);if(!visto[q]){visto[q]=1;pilha.push(q)}}}
 return visto;
}
const FORA=casa(-1,BL);
function blocos(r=Math.random){
 for(;;){
  const livres=[];for(let c=1;c<BC-1;c++)for(let l=0;l<BL;l++)livres.push(casa(c,l));
  const s=baralha(r,livres),colunas=s.slice(0,4),placas=s.slice(4,7).sort((a,b)=>a-b);
  // Busca de trás para a frente, por camadas de empurrão.
  const chaveB=b=>b.join(),vistos=new Set([chaveB(placas)]);let camada=[placas],boas=[];
  for(let passo=1;passo<=9&&camada.length;passo++){
   const nova=[];
   for(const b of camada){
    const v=alcance(b,colunas,FORA);
    b.forEach((k,i)=>{const c=colDe(k),l=linDe(k);for(const [dx,dy] of LADOS){
     if(!noTabuleiro(c+dx,l+dy))continue;const perto=casa(c+dx,l+dy),longe=casa(c+2*dx,l+2*dy);
     if(v[perto]!==1||v[longe]!==1)continue;
     const n=[...b];n[i]=perto;n.sort((a,z)=>a-z);const q=chaveB(n);if(vistos.has(q))continue;
     // Depois de puxar, o herói ainda precisa estar ligado ao lado de fora.
     if(alcance(n,colunas,FORA)[longe]!==1)continue;
     vistos.add(q);nova.push(n);
    }});
   }
   if(nova.length>900)nova.splice(0,nova.length,...baralha(r,nova).slice(0,900));
   camada=nova;if(passo>=6)boas.push(...nova.filter(b=>b.every(k=>!placas.includes(k))).map(b=>[b,passo]));
  }
  if(!boas.length)continue;
  const [b,passos]=um(r,boas);
  return {placas,colunas,blocos:[...b],inicio:[...b],passos};
 }
}
/* Empurra a pedra `i` um passo; devolve se ela andou. */
function empurra(p,i,dx,dy){
 const c=colDe(p.blocos[i])+dx,l=linDe(p.blocos[i])+dy,k=casa(c,l);
 if(!noTabuleiro(c,l)||p.colunas.includes(k)||p.blocos.includes(k))return false;
 p.blocos[i]=k;return true;
}
const blocosProntos=p=>p.blocos.every(k=>p.placas.includes(k));

/* ═══ Sombras ═══ Três estátuas, quatro poses cada. Girar uma arrasta outra junto, sempre em corrente. */
const SEG_SOMBRAS=90;
function giraSombra(poses,liga,i){const q=[...poses];q[i]=(q[i]+1)%4;if(liga[i]>=0)q[liga[i]]=(q[liga[i]]+1)%4;return q}
/* Menor número de giros até a figura certa (todas na pose 0). */
function girosDaSombra(poses,liga){
 let camada=[poses];const visto=new Set([poses.join()]);
 for(let n=0;camada.length;n++){const nova=[];for(const q of camada){if(q.every(v=>!v))return n;for(let i=0;i<3;i++){const w=giraSombra(q,liga,i),k=w.join();if(!visto.has(k)){visto.add(k);nova.push(w)}}}camada=nova}
 return -1;
}
function sombras(r=Math.random){
 const [a,b,c]=baralha(r,[0,1,2]),liga=[-1,-1,-1];liga[a]=b;liga[b]=c;
 for(;;){const poses=[0,1,2].map(()=>inteiro(r,0,3)),n=girosDaSombra(poses,liga);if(n>=4&&n<=7&&poses.filter(Boolean).length>1)return {poses,liga,giros:n,figura:inteiro(r,0,2)}}
}

/* ═══ Canos ═══ A água entra pela esquerda e precisa sair pela direita. Lados: 0 cima, 1 direita, 2 baixo, 3 esquerda. */
const CC=8,CL=4,SEG_CANOS=100,PASSO=[[0,-1],[1,0],[0,1],[-1,0]];
const bocas=q=>q.reto?[q.g%2?0:1,q.g%2?2:3]:[q.g%4,(q.g+1)%4];
const canoEm=(p,c,l)=>c>=0&&l>=0&&c<CC&&l<CL?p.grade[l*CC+c]:null;
/* Por onde a água passa: casas molhadas, o lado em que ela para e se chegou à fonte. */
function agua(p){
 const molhados=[];let c=-1,l=p.entra,d=1;
 for(let n=0;n<99;n++){
  c+=PASSO[d][0];l+=PASSO[d][1];
  if(c===CC&&l===p.sai)return {molhados,chega:true,fim:[c,l]};
  const q=canoEm(p,c,l),veio=(d+2)%4;if(!q||!bocas(q).includes(veio)||molhados.some(m=>m.q===q))return {molhados,chega:false,fim:[c-PASSO[d][0],l-PASSO[d][1]],lado:d};
  const sai=bocas(q).find(v=>v!==veio);molhados.push({q,c,l,de:veio,para:sai});d=sai;
 }
 return {molhados,chega:false,fim:[c,l],lado:d};
}
function canos(r=Math.random){
 for(;;){
  const entra=inteiro(r,0,CL-1),sai=inteiro(r,0,CL-1),cam=[[0,entra]],visto=new Set([chave(0,entra)]);
  // Passeio sem cruzar, que pode voltar um pouco, até a borda direita na linha da saída.
  while(cam.length<20){const [c,l]=cam.at(-1);if(c===CC-1&&l===sai)break;const op=PASSO.map(([a,b])=>[c+a,l+b]).filter(([a,b])=>a>=0&&b>=0&&a<CC&&b<CL&&!visto.has(chave(a,b)));if(!op.length)break;const n=um(r,op);visto.add(chave(...n));cam.push(n)}
  const [fc,fl]=cam.at(-1);if(fc!==CC-1||fl!==sai||cam.length<12||cam.length>17)continue;
  const grade=Array(CC*CL).fill(null),lado=(a,b)=>PASSO.findIndex(([x,y])=>x===b[0]-a[0]&&y===b[1]-a[1]);
  cam.forEach((q,i)=>{
   const e=lado(q,i?cam[i-1]:[-1,entra]),s=lado(q,i<cam.length-1?cam[i+1]:[CC,sai]),reto=(e+2)%4===s;
   grade[q[1]*CC+q[0]]={reto,g:reto?(e%2?0:1):(e+1)%4===s?e:s,cam:true};
  });
  for(let i=0;i<grade.length;i++)if(!grade[i]&&r()<.6)grade[i]={reto:r()<.4,g:inteiro(r,0,3),cam:false};
  const p={entra,sai,grade,cam};if(!agua(p).chega)continue;
  let tortos=0;for(const q of grade)if(q?.cam){const antes=q.g;q.g=inteiro(r,0,q.reto?1:3);if(q.g!==antes)tortos++}
  if(tortos<6||agua(p).chega||agua(p).molhados.length>5)continue;
  p.tortos=tortos;return p;
 }
}
function giraCano(p,c,l){const q=canoEm(p,c,l);if(q)q.g=(q.g+1)%(q.reto?2:4);return agua(p)}

/* ═══ Eco ═══ Duas salas de 4×5, lado a lado. O eco faz o passo do herói com os lados trocados; cada um
   esbarra nas próprias pedras. Os dois precisam pisar nas placas ao mesmo tempo. */
const EC=4,EL=5,SEG_ECO=120,RODADAS_ECO=2;
const posEco=(c,l)=>l*EC+c;
function passoEco(p,h,e,dx,dy){
 const anda=(k,a,b,muros)=>{const c=k%EC+a,l=F(k/EC)+b;if(c<0||l<0||c>=EC||l>=EL)return k;const n=posEco(c,l);return muros.includes(n)?k:n};
 return [anda(h,dx,dy,p.muros[0]),anda(e,-dx,dy,p.muros[1])];
}
/* Passos até cada par de casas, a partir de um par. */
function mapaEco(p,h,e){
 const d=new Map([[h*20+e,0]]);let camada=[[h,e]];
 while(camada.length){const nova=[];for(const [a,b] of camada)for(const [x,y] of LADOS){const [u,v]=passoEco(p,a,b,x,y),k=u*20+v;if(!d.has(k)){d.set(k,d.get(a*20+b)+1);nova.push([u,v])}}camada=nova}
 return d;
}
function eco(r=Math.random){
 const h=posEco(1,EL-1),e=posEco(EC-2,EL-1),espelho=k=>posEco(EC-1-k%EC,F(k/EC));
 for(;;){
  const cada=()=>baralha(r,[...Array(EC*EL-EC).keys()]).slice(0,inteiro(r,3,4)),p={muros:[cada(),cada()],heroi:h,eco:e,rodada:0,placas:[]};
  let de=[h,e],bom=true;
  for(let i=0;i<RODADAS_ECO&&bom;i++){
   const l=[...mapaEco(p,...de)].filter(([k,n])=>{const a=F(k/20),b=k%20;return n>=(i?6:7)&&n<=11&&espelho(a)!==b&&a!==de[0]&&b!==de[1]});
   if(l.length<6){bom=false;break}
   const [k,n]=um(r,l);de=[F(k/20),k%20];p.placas.push({heroi:de[0],eco:de[1],passos:n});
  }
  if(bom&&semBeco(p))return p;
 }
}
/* De qualquer lugar aonde se chega andando, ainda dá para alcançar cada par de placas. */
function semBeco(p){
 let de=[p.heroi,p.eco];
 for(const q of p.placas){
  const vai=mapaEco(p,...de),volta=new Map();
  for(const k of vai.keys())for(const [x,y] of LADOS){const [u,v]=passoEco(p,F(k/20),k%20,x,y),n=u*20+v;if(!volta.has(n))volta.set(n,[]);volta.get(n).push(k)}
  const fim=q.heroi*20+q.eco,ok=new Set([fim]),pilha=[fim];while(pilha.length)for(const k of volta.get(pilha.pop())||[])if(!ok.has(k)){ok.add(k);pilha.push(k)}
  if(ok.size<vai.size)return false;de=[q.heroi,q.eco];
 }
 return true;
}
g.MXPuzzles=Object.freeze({runas,tocaRuna,blocos,empurra,blocosProntos,alcance,casa,colDe,linDe,sombras,giraSombra,girosDaSombra,canos,agua,bocas,giraCano,eco,passoEco,mapaEco,semBeco,
 PEDRAS,VOLTAS,ERROS,BC,BL,FORA,SEG_BLOCOS,SEG_SOMBRAS,CC,CL,SEG_CANOS,EC,EL,SEG_ECO,RODADAS_ECO,
 espelhos,luz,gira,lajes,segura,estatuas,lugares,valor,chave,um,baralha,COLS,LINS,PORTA,SEGUNDOS,LC,LL,QUEDAS});
})(globalThis);
