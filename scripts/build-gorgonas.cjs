/* Atlas da Quimera (onda 33) e da Medusa (onda 35), a 2 unidades do jogo por pixel.
   corpo.png        todos os quadros recortados e encaixados em fileiras
   corpo_furia.png  segunda metade da luta: a Quimera de juba acesa, a Medusa sem a máscara
   pecas.png        o que os golpes deixam no chão · assets/bosses/medusa/serpes.png: cabeças, chocalho, ferrão e
                    ponta da língua em 16 direções
   Onde fica cada quadro, a contagem, os olhos e os pontos vão para src/bosses/<chefe>-frames.js.
   Os quadros são esculpidos em nove processos ao mesmo tempo.
   Uso: node scripts/build-gorgonas.cjs [quimera] [medusa] [serpes] */
const fs=require('node:fs'),path=require('node:path'),{Worker,isMainThread,parentPort,workerData}=require('node:worker_threads'),{Tela,rgb}=require('./lib/escultor.cjs');
const RAIZ=path.join(__dirname,'..'),DIRS=['south','side','north'],LARGO=2040,FIOS=9;
const rel=(L,l)=>l.flat().map((v,n)=>Math.round(v)-(n%2?L.PE:L.CX));
/* Um quadro recortado, já com o deslocamento a partir do pé. */
function esculpe(lib,[e,k,i]){
 const L=require('./lib/'+lib+'.cjs'),t=L.quadro(DIRS[k],e,i),m=t.limites(),w=m.r-m.l+1,h=m.b-m.t+1;
 if(m.l<1||m.t<1||m.r>L.LARG-2||m.b>L.ALT-2)throw new Error(`${lib} ${e} ${DIRS[k]} ${i} não cabe: ${JSON.stringify(m)}`);
 return {e,k,i,w,h,ox:m.l-L.CX,oy:m.t-L.PE,d:t.recorte(m.l,m.t,w,h).d,olhos:t.olhos?.length?rel(L,t.olhos):null,pontos:Object.entries(t.pontos||{}).map(([n,p])=>[n,rel(L,[p.slice(0,2)])])};
}
if(!isMainThread){parentPort.postMessage(workerData.tarefas.map(t=>esculpe(workerData.lib,t)));return}
/* Troca uma paleta pela outra, cor a cor. */
function tinge(t,trocas){const m=new Map(trocas.map(([a,b])=>[rgb(a).slice(0,3).join(),rgb(b)])),q=new Tela(t.w,t.h);q.d.set(t.d);for(let i=0;i<q.d.length;i+=4)if(q.d[i+3]){const c=m.get(q.d[i]+','+q.d[i+1]+','+q.d[i+2]);if(c){q.d[i]=c[0];q.d[i+1]=c[1];q.d[i+2]=c[2]}}return q}
async function atlas({id,lib,global,arquivo,furia,pecas=[],icone}){
 const L=require('./lib/'+lib+'.cjs'),destino=path.join(RAIZ,'assets','bosses',id),tarefas=[];fs.mkdirSync(destino,{recursive:true});
 for(const e in L.RITMO)for(let k=0;k<3;k++)for(let i=0;i<L.RITMO[e];i++)tarefas.push([e,k,i]);
 const partes=await Promise.all(Array.from({length:FIOS},(_,n)=>new Promise((ok,erro)=>{const w=new Worker(__filename,{workerData:{lib,tarefas:tarefas.filter((_,i)=>i%FIOS===n)}});w.once('message',ok);w.once('error',erro)})));
 const ordem=new Map(tarefas.map((t,i)=>[t.join(),i])),quadros=partes.flat().sort((a,b)=>ordem.get([a.e,a.k,a.i].join())-ordem.get([b.e,b.k,b.i].join())),olhos={},pontos={},mapa={};
 for(const q of quadros){q.t=new Tela(q.w,q.h);q.t.d.set(q.d);const d=DIRS[q.k];if(q.olhos)((olhos[d]??={})[q.e]??={})[q.i]=q.olhos;for(const [n,p] of q.pontos)(((pontos[n]??={})[d]??={})[q.e]??={})[q.i]=p}
 // Estado que termina em 2 vai para a folha da segunda fase, que só é baixada quando ela começa.
 const nomes=quadros.some(q=>q.e.endsWith('2'))?['corpo','corpo_furia']:['corpo'];
 nomes.forEach((nome,n)=>{
  const l=quadros.filter(q=>Number(q.e.endsWith('2'))===n);let x=0,y=0,alto=0;
  for(const q of [...l].sort((a,b)=>b.h-a.h||b.w-a.w)){if(x+q.w>LARGO){x=0;y+=alto+1;alto=0}q.x=x;q.y=y;x+=q.w+1;alto=Math.max(alto,q.h)}
  const folha=new Tela(LARGO,y+alto);for(const q of l)folha.colar(q.t,q.x,q.y);folha.salvar(path.join(destino,nome+'.png'));if(furia)tinge(folha,furia).salvar(path.join(destino,'corpo_furia.png'));console.log(id,nome,folha.w,folha.h,l.length,'quadros');
 });
 for(const q of quadros)((mapa[q.e]??=[[],[],[]])[q.k])[q.i]=[q.x,q.y,q.w,q.h,q.ox,q.oy];
 const linhas=[];if(pecas.length){let y=0;const f=new Tela(Math.max(...pecas.map(p=>p[1]*p[2])),pecas.reduce((s,p)=>s+p[3],0));for(const [fn,n,w,h] of pecas){for(let i=0;i<n;i++)f.colar(fn(i),i*w,y);linhas.push([w,h,y,n]);y+=h}f.salvar(path.join(destino,'pecas.png'))}
 {const [e,n,x,y]=icone,t=L.quadro('south',e,0);t.recorte(L.CX+x-n/2,L.PE+y-n/2,n,n).salvar(path.join(destino,'icon.png'))}
 fs.writeFileSync(path.join(RAIZ,'src','bosses',arquivo),`/* Gerado por scripts/build-gorgonas.cjs: não edite à mão.
   mapa: estado -> [frente, lado, costas] -> quadros [x, y, largura, altura, dx e dy a partir do pé]
   pecas: [largura, altura, linha, quadros] · olhos e pontos: posição a partir do pé. */
globalThis.${global}=Object.freeze(${JSON.stringify({total:L.RITMO,mapa,pecas:linhas,olhos,pontos})});
`);
}
(async()=>{
 const pedidos=process.argv.slice(2),quer=n=>!pedidos.length||pedidos.includes(n),P=require('./lib/grecia-pecas.cjs');
 if(quer('quimera')){const L=require('./lib/quimera.cjs');await atlas({id:'chimera',lib:'quimera',global:'MXQuimeraFolhas',arquivo:'chimera-frames.js',icone:['idle',104,0,-68],furia:L.C.juba.map((c,i)=>[c,['#4a0c10','#93201a','#d9421c','#ff7a1e','#ffae38','#ffe07a','#fffbe2'][i]]),pecas:[[P.fogo,8,40,52],[P.chifre,8,38,54],[P.gota,6,16,16],[P.chispa,6,14,20],[P.bola,6,34,34],[P.letra,2,26,42],[P.poca,12,40,24],[P.jorro,8,48,46]]})}
 if(quer('medusa')){const L=require('./lib/medusa.cjs'),M=require('./lib/medusa-pecas.cjs');await atlas({id:'medusa',lib:'medusa',global:'MXMedusaFolhas',arquivo:'medusa-frames.js',icone:['idle',84,0,-112],pecas:[[M.bloco,4,48,64],[M.lasca,8,20,20],[M.cinzel,2,22,54],[L.trofeu,3,96,96],[M.espelho,4,34,50],[M.dente,8,68,72],[P.cabecao,8,48,48]]})}
 if(quer('serpes')){const S=require('./lib/serpe.cjs'),n=S.LADO,f=new Tela(n*16,n*(9+S.PONTAS.length));S.PONTAS.forEach((p,k)=>{for(let i=0;i<16;i++)f.colar(S.ponta(i,p),i*n,(9+k)*n)});['verde','noite','pedra'].forEach((p,k)=>{for(let b=0;b<3;b++)for(let i=0;i<16;i++)f.colar(S.solta(i,b,p),i*n,(k*3+b)*n)});f.salvar(path.join(RAIZ,'assets/bosses/medusa/serpes.png'))}
})();
