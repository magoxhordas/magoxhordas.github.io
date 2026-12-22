/* Folhas do Lobo Branco (onda 14), a 2 unidades do jogo por pixel:
   lobo.png    forma de quatro patas · fera1.png e fera2.png  forma em pé
     uma linha por estado e direção (frente, lado, costas), um quadro por coluna
   gelo.png    linha 1: 9 quadros do espinho (48x72) · linha 2: 8 giros do bloco (32x32)
   As medidas, a contagem de quadros e a posição dos olhos vão para src/bosses/white-wolf-frames.js.
   Uso: node scripts/build-lobo.cjs */
const fs=require('node:fs'),path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),L=require('./lib/lobo.cjs');
const RAIZ=path.join(__dirname,'..'),DESTINO=path.join(RAIZ,'assets','bosses','whitewolf'),DIRS=['south','side','north'];
const X0=8,Y0=4,LG=108,AL=120,olhos={},mapa={};
const grava=(nome,fn,estados,quadros)=>{
 const col=Math.max(...estados.map(e=>quadros[e])),f=new Tela(LG*col,AL*3*estados.length),chave=nome==='lobo'?'lobo':'fera';
 estados.forEach((e,j)=>{mapa[chave]??={};mapa[chave][e]=[nome,j*3,quadros[e]];DIRS.forEach((d,k)=>{for(let i=0;i<quadros[e];i++){
  const t=fn(d,e,i),m=t.limites();if(m.l<X0||m.t<Y0||m.r>=X0+LG||m.b>=Y0+AL)throw new Error(`${nome} ${e} ${d} ${i} não cabe: ${JSON.stringify(m)}`);
  f.colar(t.recorte(X0,Y0,LG,AL),i*LG,(j*3+k)*AL);if(t.olhos.length)((olhos[chave]??={})[d[1]==='i'?'side':d]??={})[e+i]=t.olhos.flat().map((v,n)=>v-(n%2?L.PE:L.CX));
 }})});f.salvar(path.join(DESTINO,nome+'.png'));console.log(nome,f.w,f.h);
};
grava('lobo',L.lobo,Object.keys(L.LOBO),L.LOBO);
const F=Object.keys(L.FERA);grava('fera1',L.fera,F.slice(0,6),L.FERA);grava('fera2',L.fera,F.slice(6),L.FERA);
{const f=new Tela(48*9,72+32);for(let i=0;i<9;i++)f.colar(L.espinho(i),i*48,0);for(let i=0;i<8;i++)f.colar(L.bloco(i),i*32,72);f.salvar(path.join(DESTINO,'gelo.png'))}
{const t=L.retrato(),m=t.limites(),n=62,x=L.CX-n/2-1;t.recorte(x,m.t-2,n,n).salvar(path.join(DESTINO,'icon.png'))}
fs.writeFileSync(path.join(RAIZ,'src','bosses','white-wolf-frames.js'),`/* Gerado por scripts/build-lobo.cjs: não edite à mão.
   mapa: estado -> [folha, primeira linha, quadros] · olhos: posição de cada olho a partir do pé. */
globalThis.MXLoboFolhas=Object.freeze(${JSON.stringify({w:LG,h:AL,cx:L.CX-X0,pe:L.PE-Y0,mapa,olhos})});
`);
