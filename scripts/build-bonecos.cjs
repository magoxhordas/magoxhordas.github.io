/* Gera as folhas dos inimigos articulados (todos os normais).
   Uma folha por bicho: cada linha é uma animação numa vista (south, north, side),
   cada coluna um quadro. A mesma ordem está em FOLHAS, em src/enemies/normais-sprites.js.
   Uso: node scripts/build-bonecos.cjs [pasta…] — com pastas, refaz só elas. */
const path=require('node:path'),{Tela}=require('./lib/escultor.cjs');
const raiz=path.join(__dirname,'../assets/enemies'),DIRS=['south','north','side'],{max,round:R}=Math;
for(const modulo of ['piratas','caranguejo','floresta','castelo','mata','neve','deserto','vulcao','grecia'].map(n=>require('./lib/'+n+'.cjs')))for(const [pasta,ser] of Object.entries(modulo.seres)){
 if(process.argv.length>2&&!process.argv.includes(pasta))continue;
 const N=modulo.N,estados=Object.entries(ser.quadros),colunas=max(...estados.map(e=>e[1])),folha=new Tela(colunas*N,estados.length*3*N);
 estados.forEach(([estado,n],e)=>DIRS.forEach((dir,d)=>{for(let i=0;i<n;i++)folha.colar(ser.desenha(dir,estado,i),i*N,(e*3+d)*N)}));
 folha.salvar(path.join(raiz,pasta,'folha.png'));
 // Retrato do Códex: parado e de frente; a tira ao lado é a mesma pose respirando.
 const vivos=Array.from({length:ser.quadros.idle},(_,i)=>ser.desenha('south','idle',i)),l=vivos.map(t=>t.limites()).reduce((a,b)=>({l:Math.min(a.l,b.l),t:Math.min(a.t,b.t),r:max(a.r,b.r),b:max(a.b,b.b)}));
 // Os altos e magros entram da cintura para cima, senão somem no cartão.
 const lado=ser.busto||max(l.r-l.l,l.b-l.t)+3,x=R((l.l+l.r)/2-lado/2),y=ser.busto?l.t-1:R((l.t+l.b)/2-lado/2),tira=new Tela(lado*vivos.length,lado);
 vivos.forEach((t,i)=>tira.colar(t.recorte(x,y,lado,lado),i*lado,0));
 vivos[0].recorte(x,y,lado,lado).salvar(path.join(raiz,pasta,'codex.png'));tira.salvar(path.join(raiz,pasta,'vivo.png'));
 console.log(pasta.padEnd(11),'folha',folha.w+'x'+folha.h,'·',estados.map(e=>e.join(' ')).join(' · '),'· retrato',lado);
}
// O que os golpes deixam no chão (src/enemies/bestiario.js).
const golpes=require('./lib/golpes.cjs').folha();golpes.salvar(path.join(raiz,'golpes.png'));console.log('golpes'.padEnd(11),'folha',golpes.w+'x'+golpes.h);
