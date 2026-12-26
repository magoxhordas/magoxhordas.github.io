/* Grava as quedas dos chefes: uma folha por chefe em assets/bosses/quedas/ e as medidas em
   src/bosses/quedas-folhas.js. Uso: node scripts/build-quedas.cjs [chefe ...] */
const fs=require('node:fs'),path=require('node:path'),{Tela,CX,CHAO}=require('./lib/quedas.cjs'),CENAS=require('./lib/quedas-cenas.cjs');
const raiz=path.join(__dirname,'..'),js=path.join(raiz,'src/bosses/quedas-folhas.js'),pede=process.argv.slice(2),PASSO=.08,LARGO=2048;
const dados=pede.length&&fs.existsSync(js)?JSON.parse(fs.readFileSync(js,'utf8').match(/freeze\(([\s\S]*)\)/)[1]):{};
for(const nome of pede.length?pede:Object.keys(CENAS)){
 const c=CENAS[nome],passo=c.passo||PASSO,n=Math.round(c.dura/passo)+1,q=Array.from({length:n},(_,i)=>c.quadro(i*passo)),m=q.map(v=>v.limites()).filter(v=>v.r>=0);
 const l=Math.min(...m.map(v=>v.l)),t=Math.min(...m.map(v=>v.t)),w=Math.max(...m.map(v=>v.r))-l+1,h=Math.max(...m.map(v=>v.b))-t+1,cols=Math.min(n,Math.floor(LARGO/w)),folha=new Tela(cols*w,Math.ceil(n/cols)*h);
 q.forEach((v,i)=>folha.colar(v.recorte(l,t,w,h),(i%cols)*w,Math.floor(i/cols)*h));
 const arq=path.join(raiz,'assets/bosses/quedas',nome+'.png');folha.salvar(arq);
 // [largura, altura, meio do corpo, chão, quadros, colunas, ms por quadro]
 dados[nome]=[w,h,CX-l,CHAO-t,n,cols,Math.round(passo*1000)];
 console.log(nome.padEnd(16),folha.w+'×'+folha.h,n+' quadros',Math.round(fs.statSync(arq).size/1024)+' KB');
}
fs.writeFileSync(js,'// Gerado por scripts/build-quedas.cjs. Folha: [largura, altura, meio do corpo, chão, quadros, colunas, ms por quadro].\nglobalThis.MXQuedasFolhas=Object.freeze('+JSON.stringify(Object.fromEntries(Object.entries(dados).sort())).replace(/\],/g,'],\n ')+');\n');
