/* Gera o santuário e a runa de cada região em assets/santuarios/<região>.png.
   Linha de cima: santuário (apagado e quatro quadros aceso). Linha de baixo: runa (quatro quadros).
   Uso: node scripts/build-santuarios.cjs [prancha.png] */
const path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),S=require('./lib/santuario.cjs');
const regioes=Object.keys(S.LOTE),prancha=process.argv[2]&&new Tela((S.W*2+S.RW)*3*regioes.length,S.H*3);
prancha?.caixa(0,0,prancha.w,prancha.h,'#1c3440');
regioes.forEach((reg,n)=>{
 const t=new Tela(S.W*5,S.H+S.RH);
 for(let k=0;k<5;k++)t.colar(S.santuario(reg,k),k*S.W,0);
 for(let k=0;k<4;k++)t.colar(S.runa(reg,k),k*S.RW,S.H);
 t.salvar(path.join(__dirname,'../assets/santuarios',reg+'.png'));
 if(prancha){const x=n*(S.W*2+S.RW)*3;prancha.colar(S.santuario(reg,2),x,0,3);prancha.colar(S.santuario(reg,0),x+S.W*3,0,3);prancha.colar(S.runa(reg,1),x+S.W*6,(S.H-S.RH)*3,3)}
});
prancha?.salvar(path.resolve(process.argv[2]));
console.log(regioes.length+' regiões, '+S.W+'×'+S.H);
