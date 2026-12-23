/* Gera assets/camp/casas.png (as cinco construções e as portas abrindo) e src/camp/casas-atlas.js.
   Uso: node scripts/build-casas.cjs */
const fs=require('node:fs'),path=require('node:path'),raiz=path.join(__dirname,'..'),{Tela,P,porta,TINTA}=require('./lib/vila.cjs'),casas=require('./lib/vila-casas.cjs');
const LUZ={merlin:['#3d1f7a','#7a45d8','#b98cff','#f0dcff'],santuario:['#0f5a4a','#26a57c','#7df0b0','#f0ffe0']},itens=[];
const poe=(nome,quadros,ax,ay)=>{const m=quadros.map(q=>q.limites()),l=Math.min(...m.map(v=>v.l)),t=Math.min(...m.map(v=>v.t)),w=Math.max(...m.map(v=>v.r))-l+1,h=Math.max(...m.map(v=>v.b))-t+1;itens.push({nome,w,h,ax:ax-l,ay:ay-t,q:quadros.map(q=>q.recorte(l,t,w,h))})};
for(const id of ['cozinha','oficina','merlin','santuario','treino']){
 const o=casas[id](),[cx,base,w,h,cs,batente,dupla]=o.porta;poe(id,[o.tela],o.ax,o.ay);
 // a porta em três tempos, para encaixar por cima da fachada
 poe('porta_'+id,[.35,.7,1].map(aberta=>{const t=new Tela(w+14,h+10);t.peca(TINTA,q=>porta(q,(w>>1)+7,h+6,w,h,cs,{aberta,batente,dupla,luz:LUZ[id]||P.luz,ferragem:LUZ[id]?P.ouro:P.ferro}));return t}),(w>>1)+7-(cx-o.ax),h+6+(o.ay-base));
}
itens.sort((a,b)=>b.h-a.h);let x=1,y=1,alto=0;const dados={},LARG=512;
for(const o of itens){const w=(o.w+1)*o.q.length;if(x+w>LARG){x=1;y+=alto+1;alto=0}dados[o.nome]=[x,y,o.w,o.h,o.ax,o.ay,o.q.length];o.x=x;o.y=y;x+=w;alto=Math.max(alto,o.h)}
const folha=new Tela(LARG,y+alto+1);for(const o of itens)o.q.forEach((q,i)=>folha.colar(q,o.x+i*(o.w+1),o.y));
folha.salvar(path.join(raiz,'assets/camp/casas.png'));
fs.writeFileSync(path.join(raiz,'src/camp/casas-atlas.js'),`// Gerado por scripts/build-casas.cjs. Peça: [x, y, largura, altura, pé x, pé y, quadros] em assets/camp/casas.png.\nwindow.CampCasas=Object.freeze(${JSON.stringify(dados).replace(/\],/g,'],\n ')});\n`);
console.log('casas.png',folha.w+'×'+folha.h,fs.statSync(path.join(raiz,'assets/camp/casas.png')).size);
