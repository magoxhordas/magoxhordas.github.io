/* Junta várias peças numa folha só e grava o atlas que o jogo lê.
   Peça do atlas: [x, y, largura, altura, pé x, pé y, quadros]; os quadros ficam lado a lado. */
const fs=require('node:fs'),path=require('node:path'),{Tela}=require('./escultor.cjs');
const raiz=path.join(__dirname,'../..');
function empacotador(){
 const itens=[];
 return {
  poe(nome,quadros,ax,ay){const m=quadros.map(q=>q.limites()),l=Math.min(...m.map(v=>v.l)),t=Math.min(...m.map(v=>v.t)),w=Math.max(...m.map(v=>v.r))-l+1,h=Math.max(...m.map(v=>v.b))-t+1;itens.push({nome,w,h,ax:ax-l,ay:ay-t,q:quadros.map(q=>q.recorte(l,t,w,h))})},
  grava({png,js,global,origem,largura=512}){
   itens.sort((a,b)=>b.h-a.h);let x=1,y=1,alto=0;const dados={};
   for(const o of itens){const w=(o.w+1)*o.q.length;if(w+1>largura)throw new Error(o.nome+': a tira tem '+w+' px e a folha só '+largura);if(x+w>largura){x=1;y+=alto+1;alto=0}dados[o.nome]=[x,y,o.w,o.h,o.ax,o.ay,o.q.length];o.x=x;o.y=y;x+=w;alto=Math.max(alto,o.h)}
   const folha=new Tela(largura,y+alto+1);for(const o of itens)o.q.forEach((q,i)=>folha.colar(q,o.x+i*(o.w+1),o.y));
   folha.salvar(path.join(raiz,png));
   fs.writeFileSync(path.join(raiz,js),`// Gerado por ${origem}. Peça: [x, y, largura, altura, pé x, pé y, quadros] em ${png}.\nwindow.${global}=Object.freeze(${JSON.stringify(dados).replace(/\],/g,'],\n ')});\n`);
   console.log(png,folha.w+'×'+folha.h,fs.statSync(path.join(raiz,png)).size,'bytes',itens.length,'peças');
  }
 };
}
module.exports={empacotador};
