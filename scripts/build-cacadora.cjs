/* Atlas da Aranha Caçadora (onda 9 e duelo do Modo Chefão), a 1,5 unidade do jogo por pixel:
   assets/bosses/huntress/corpo.png  todos os quadros recortados e encaixados
   assets/bosses/huntress/icon.png   o rosto, para a barra de vida, o Modo Chefão e o bestiário
   Onde fica cada quadro, a contagem e os pontos (boca e ponta das lanças) vão para src/bosses/hunter-spider-frames.js.
   Uso: node scripts/build-cacadora.cjs */
const fs=require('node:fs'),path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),L=require('./lib/cacadora.cjs');
const RAIZ=path.join(__dirname,'..'),DESTINO=path.join(RAIZ,'assets','bosses','huntress'),DIRS=['south','side','north'],LARGO=2040;
fs.mkdirSync(DESTINO,{recursive:true});
const quadros=[],boca={},ponta={},rel=p=>[Math.round(p[0])-L.CX,Math.round(p[1])-L.PE];
for(const e in L.RITMO)DIRS.forEach((d,k)=>{for(let i=0;i<L.RITMO[e];i++){
 const t=L.quadro_(d,e,i),m=t.limites(),w=m.r-m.l+1,h=m.b-m.t+1;if(m.l<1||m.t<1||m.r>L.LARG-2||m.b>L.ALT-2)throw new Error(`${e} ${d} ${i} não cabe: ${JSON.stringify(m)}`);
 quadros.push({e,k,i,t:t.recorte(m.l,m.t,w,h),w,h,ox:m.l-L.CX,oy:m.t-L.PE});
 if(e==='cospe')(boca[d]??=[])[i]=rel(t.pontos.boca);
 if(e==='laco'||e==='puxa')((ponta[d]??={})[e]??=[])[i]=rel(t.pontos.ponta);
}});
// Encaixe em prateleiras, dos mais altos para os mais baixos.
let x=0,y=0,alto=0;for(const q of [...quadros].sort((a,b)=>b.h-a.h||b.w-a.w)){if(x+q.w>LARGO){x=0;y+=alto+1;alto=0}q.x=x;q.y=y;x+=q.w+1;alto=Math.max(alto,q.h)}
const folha=new Tela(LARGO,y+alto),mapa={};
for(const q of quadros){folha.colar(q.t,q.x,q.y);((mapa[q.e]??=[[],[],[]])[q.k])[q.i]=[q.x,q.y,q.w,q.h,q.ox,q.oy]}
folha.salvar(path.join(DESTINO,'corpo.png'));console.log('corpo',folha.w,folha.h,quadros.length,'quadros');
{const t=L.quadro_('south','furia',5),n=46;t.recorte(L.CX-n/2,t.olhos[0][1]-27,n,n).salvar(path.join(DESTINO,'icon.png'))}
fs.writeFileSync(path.join(RAIZ,'src','bosses','hunter-spider-frames.js'),`/* Gerado por scripts/build-cacadora.cjs: não edite à mão.
   mapa: estado -> [frente, lado, costas] -> quadros [x, y, largura, altura, dx e dy a partir do pé]
   boca e ponta (das lanças): posição a partir do pé, por quadro. */
globalThis.MXCacadoraFolhas=Object.freeze(${JSON.stringify({total:L.RITMO,mapa,boca,ponta})});
`);
