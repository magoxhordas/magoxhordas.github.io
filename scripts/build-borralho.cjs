/* Atlas do Borralho (onda 23), a 2 unidades do jogo por pixel:
   corpo.png / corpo_azul.png  todos os quadros recortados e encaixados; o azul é a segunda metade da vida
   pecas.png / pecas_azul.png  linha 1: 8 quadros de fogo no chão (36x44) · linha 2: 6 da poça (96x60) · linha 3: 8 da cria (48x52)
                               linha 4: 6 do tufo de cabelo (44x80) · linha 5: 16 da mão solta (64x64) · linha 6: 8 da coluna (64x120)
   Onde fica cada quadro, a contagem, os olhos e os pontos (mão e boca) vão para src/bosses/borralho-frames.js.
   Uso: node scripts/build-borralho.cjs */
const fs=require('node:fs'),path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),L=require('./lib/borralho.cjs');
const RAIZ=path.join(__dirname,'..'),DESTINO=path.join(RAIZ,'assets','bosses','borralho'),DIRS=['south','side','north'],LARGO=2040;
fs.mkdirSync(DESTINO,{recursive:true});
const quadros=[],olhos={},pontos={},relativo=l=>l.flat().map((v,n)=>Math.round(v)-(n%2?L.PE:L.CX));
for(const e in L.RITMO)DIRS.forEach((d,k)=>{for(let i=0;i<L.RITMO[e];i++){
 const t=L.quadro(d,e,i),m=t.limites(),w=m.r-m.l+1,h=m.b-m.t+1;if(m.l<1||m.t<1||m.r>L.LARG-2||m.b>L.ALT-2)throw new Error(`${e} ${d} ${i} não cabe: ${JSON.stringify(m)}`);
 quadros.push({e,k,i,t:t.recorte(m.l,m.t,w,h),w,h,ox:m.l-L.CX,oy:m.t-L.PE});
 if(t.olhos?.length)((olhos[d]??={})[e]??={})[i]=relativo(t.olhos);
 if(e==='chicote'&&i>3&&i<8||e==='sopro'&&i>3&&i<9||e==='cospe'&&i>3&&i<6)((pontos[d]??={})[e]??={})[i]=relativo([(e==='chicote'?t.pontos.mao:t.pontos.boca).slice(0,2)]);
}});
// Encaixe em prateleiras, dos mais altos para os mais baixos.
let x=0,y=0,alto=0;for(const q of [...quadros].sort((a,b)=>b.h-a.h||b.w-a.w)){if(x+q.w>LARGO){x=0;y+=alto+1;alto=0}q.x=x;q.y=y;x+=q.w+1;alto=Math.max(alto,q.h)}
const folha=new Tela(LARGO,y+alto),mapa={};
for(const q of quadros){folha.colar(q.t,q.x,q.y);((mapa[q.e]??=[[],[],[]])[q.k])[q.i]=[q.x,q.y,q.w,q.h,q.ox,q.oy]}
folha.salvar(path.join(DESTINO,'corpo.png'));L.azula(folha).salvar(path.join(DESTINO,'corpo_azul.png'));console.log('corpo',folha.w,folha.h,quadros.length,'quadros');
const LINHAS=[[L.fogo,8,36,44],[L.poca,6,96,60],[L.cria,8,48,52],[L.tufo,6,44,80],[L.mao,16,64,64],[L.coluna,8,64,120]],pecas=[];
{let y=0;const f=new Tela(1024,420);for(const [fn,n,w,h] of LINHAS){for(let i=0;i<n;i++)f.colar(fn(i),i*w,y);pecas.push([w,h,y,n]);y+=h}f.salvar(path.join(DESTINO,'pecas.png'));L.azula(f).salvar(path.join(DESTINO,'pecas_azul.png'));console.log('pecas',f.w,f.h,y)}
{const t=L.quadro('south','idle',0),m=t.limites(),n=70;t.recorte(L.CX-n/2,m.t+16,n,n).salvar(path.join(DESTINO,'icon.png'))}
fs.writeFileSync(path.join(RAIZ,'src','bosses','borralho-frames.js'),`/* Gerado por scripts/build-borralho.cjs: não edite à mão.
   mapa: estado -> [frente, lado, costas] -> quadros [x, y, largura, altura, dx e dy a partir do pé]
   pecas: [largura, altura, linha, quadros] · olhos e pontos (mão, boca): posição a partir do pé. */
globalThis.MXBorralhoFolhas=Object.freeze(${JSON.stringify({total:L.RITMO,mapa,pecas,olhos,pontos})});
`);
