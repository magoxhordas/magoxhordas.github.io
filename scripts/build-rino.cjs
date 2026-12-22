/* Atlas do Quebra-Dunas (onda 18), a 2 unidades do jogo por pixel:
   corpo.png  todos os quadros recortados e encaixados em fileiras, para caber em pouca memória
   areia.png  linha 1: 10 quadros das estacas (48x56) · linha 2: 8 giros do martelo solto (72x72)
              linha 3: 6 quadros da areia movediça (112x80) · linha 4: 4 quadros dele por baixo da areia (84x56)
   Onde fica cada quadro, a contagem e os olhos vão para src/bosses/dune-breaker-frames.js.
   Uso: node scripts/build-rino.cjs */
const fs=require('node:fs'),path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),L=require('./lib/rino.cjs');
const RAIZ=path.join(__dirname,'..'),DESTINO=path.join(RAIZ,'assets','bosses','dunebreaker'),DIRS=['south','side','north'],LARGO=2040;
fs.mkdirSync(DESTINO,{recursive:true});
const quadros=[],olhos={},total={...L.RINO};
for(const e in L.RINO)DIRS.forEach((d,k)=>{for(let i=0;i<L.RINO[e];i++){
 const t=L.rino(d,e,i);if(t.empurrou)throw new Error(`${e} ${d} ${i} não cabe: ${t.empurrou}`);
 const m=t.limites(),w=m.r-m.l+1,h=m.b-m.t+1;quadros.push({e,k,i,t:t.recorte(m.l,m.t,w,h),w,h,ox:m.l-L.CX,oy:m.t-L.PE});
 if(t.olhos.length)((olhos[d]??={})[e]??={})[i]=t.olhos.flat().map((v,n)=>v-(n%2?L.PE:L.CX));
}});
// Encaixe em prateleiras, dos mais altos para os mais baixos.
let x=0,y=0,alto=0;for(const q of [...quadros].sort((a,b)=>b.h-a.h||b.w-a.w)){if(x+q.w>LARGO){x=0;y+=alto+1;alto=0}q.x=x;q.y=y;x+=q.w+1;alto=Math.max(alto,q.h)}
const folha=new Tela(LARGO,y+alto),mapa={};
for(const q of quadros){folha.colar(q.t,q.x,q.y);((mapa[q.e]??=[[],[],[]])[q.k])[q.i]=[q.x,q.y,q.w,q.h,q.ox,q.oy]}
folha.salvar(path.join(DESTINO,'corpo.png'));console.log('corpo',folha.w,folha.h,quadros.length,'quadros');
const LINHAS=[[L.crista,10,48,56],[L.solto,8,72,72],[L.movedica,6,112,80],[L.montinho,4,84,56]],pecas=[];
{let y=0;const f=new Tela(672,264);for(const [fn,n,w,h] of LINHAS){for(let i=0;i<n;i++)f.colar(fn(i),i*w,y);pecas.push([w,h,y,n]);y+=h}f.salvar(path.join(DESTINO,'areia.png'))}
{const t=L.rino('south','idle',0),m=t.limites(),n=70;t.recorte(L.CX-n/2,m.t+4,n,n).salvar(path.join(DESTINO,'icon.png'))}
fs.writeFileSync(path.join(RAIZ,'src','bosses','dune-breaker-frames.js'),`/* Gerado por scripts/build-rino.cjs: não edite à mão.
   mapa: estado -> [frente, lado, costas] -> quadros [x, y, largura, altura, dx e dy a partir do pé]
   pecas: [largura, altura, linha, quadros] · olhos: posição de cada olho a partir do pé. */
globalThis.MXRinoFolhas=Object.freeze(${JSON.stringify({total,mapa,pecas,olhos})});
`);
