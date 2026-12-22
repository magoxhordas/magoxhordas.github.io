/* Folhas do Verme Devorador, na grade de 2 em 2 unidades do chão:
   cabeca.png  13 colunas (de -90° a 90°) por 24 linhas (6 giros x 4 aberturas), quadro de 100
   aneis.png   13 colunas; blocos de 10 linhas (5 giros x 2 tipos) por grossura e 5 linhas da cauda
   areia.png   quadros de 96, uma linha por peça · redemoinho.png  8 quadros
   Quem aponta para a esquerda é o mesmo desenho espelhado.
   As medidas são repetidas em src/bosses/sandworm-sprites.js.
   Uso: node scripts/build-devorador.cjs */
const path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),D=require('./lib/devorador.cjs');
const DESTINO=path.join(__dirname,'..','assets','bosses','sandworm'),{PI}=Math;
const ANG=Array.from({length:13},(_,i)=>-PI/2+i*PI/12),GIRO_C=[-.75,-.35,0,.35,.7,1],GIRO_A=[-.85,-.45,0,.45,.85],BOCA=[0,.45,1,1.3];
const cabe=(t,nome)=>{const m=t.limites();if(m.l<1||m.t<1||m.r>t.w-2||m.b>t.h-2)throw new Error(`${nome} não cabe em ${t.w}x${t.h}: ${JSON.stringify(m)}`);return t};
{const n=100,f=new Tela(n*13,n*24);GIRO_C.forEach((g,j)=>BOCA.forEach((b,k)=>ANG.forEach((a,i)=>f.colar(cabe(D.cabeca(n,a,g,20,b),`cabeça ${i} ${j} ${k}`),i*n,(j*4+k)*n))));f.salvar(path.join(DESTINO,'cabeca.png'))}
{const grossura=[[20,64],[17,56],[13,44],[9,32]],nc=64,alt=grossura.reduce((s,[,n])=>s+n*10,0)+nc*5,f=new Tela(64*13,alt);let y=0;
 for(const [r,n] of grossura){for(let tipo=0;tipo<2;tipo++)GIRO_A.forEach((g,j)=>ANG.forEach((a,i)=>f.colar(cabe(D.anel(n,a,g,r,tipo?3:2),`anel ${r} ${i} ${j}`),i*n,y+(tipo*5+j)*n)));y+=n*10}
 GIRO_A.forEach((g,j)=>ANG.forEach((a,i)=>f.colar(cabe(D.cauda(nc,a,g,6),`cauda ${i} ${j}`),i*nc,y+j*nc)));f.salvar(path.join(DESTINO,'aneis.png'))}
{const n=D.AN,l=[[6,i=>D.gola(0,i,6)],[6,i=>D.gola(1,i,6)],[6,i=>D.onda(i,6)],[8,i=>D.jorro(i,8)],[6,i=>D.cova(i,6)],[6,i=>D.poca(i,6)],[4,i=>D.gota(i,4)]],f=new Tela(n*8,n*l.length);
 l.forEach(([q,fn],j)=>{for(let i=0;i<q;i++)f.colar(cabe(fn(i),`areia ${j} ${i}`),i*n,j*n)});f.salvar(path.join(DESTINO,'areia.png'))}
{const f=new Tela(D.RW*4,D.RH*2);for(let i=0;i<8;i++)f.colar(D.redemoinho(i,8),(i%4)*D.RW,(i>>2)*D.RH);f.salvar(path.join(DESTINO,'redemoinho.png'))}
{const t=D.cabeca(100,PI/2,.86,20,1),m=t.limites(),n=Math.max(m.r-m.l,m.b-m.t)+3;t.recorte(m.l-((n-(m.r-m.l+1))>>1),m.t-((n-(m.b-m.t+1))>>1),n,n).salvar(path.join(DESTINO,'icon.png'));console.log('retrato',n)}
console.log('Folhas gravadas em assets/bosses/sandworm');
