/* Gera assets/heroes/companheiros.png: uma linha por companheiro (Mago, Arqueiro, Necromante),
   oito quadros soltos e oito de ataque. Uso: node scripts/build-companheiros.cjs */
const path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),{TIPOS,N,QUADROS}=require('./lib/companheiros.cjs');
const linhas=Object.values(TIPOS),t=new Tela(N*QUADROS*2,N*linhas.length);
linhas.forEach((f,y)=>{for(let n=0;n<QUADROS*2;n++)t.colar(f(n%QUADROS,n>=QUADROS),n*N,y*N)});
t.salvar(path.join(__dirname,'../assets/heroes/companheiros.png'));
console.log('companheiros.png',t.w+'×'+t.h);
