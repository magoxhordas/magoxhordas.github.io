/* Gera assets/camp/sentados.png e src/camp/sentados-atlas.js: os cinco heróis sentados no banco
   da fogueira, parados (32 quadros) e conversando (8). Uso: node scripts/build-sentados.cjs */
const fs=require('node:fs'),path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),{QUADROS,FALA,sentado,conversa}=require('./lib/herois-sentados.cjs');
const raiz=path.join(__dirname,'..'),CX=56,PE=86,L=512,unicos=new Map(),quadros=[],herois={};
function poe(t){
 const m=t.limites(),q=t.recorte(m.l,m.t,m.r-m.l+1,m.b-m.t+1),k=q.w+'|'+(m.l-CX)+'|'+(m.t-PE)+'|'+Buffer.from(q.d).toString('latin1');
 if(!unicos.has(k)){unicos.set(k,quadros.length);quadros.push({q,dx:m.l-CX,dy:m.t-PE})}
 return unicos.get(k);
}
for(const id of ['mage','warrior','archer','viking','necromancer'])
 herois[id]={parado:Array.from({length:QUADROS},(_,i)=>poe(sentado(id,i))),fala:Array.from({length:FALA},(_,i)=>poe(conversa(id,i)))};
let x=1,y=1,alto=0;
for(const o of [...quadros].sort((a,b)=>b.q.h-a.q.h)){if(x+o.q.w+1>L){x=1;y+=alto+1;alto=0}o.x=x;o.y=y;x+=o.q.w+1;alto=Math.max(alto,o.q.h)}
const f=new Tela(L,y+alto+1),png='assets/camp/sentados.png';for(const o of quadros)f.colar(o.q,o.x,o.y);
f.salvar(path.join(raiz,png));
fs.writeFileSync(path.join(raiz,'src/camp/sentados-atlas.js'),`// Gerado por scripts/build-sentados.cjs. Quadro: [x, y, largura, altura, dx, dy] em ${png}, com a origem no chão entre os pés.\nwindow.CampSentados=Object.freeze(${JSON.stringify({quadros:quadros.map(o=>[o.x,o.y,o.q.w,o.q.h,o.dx,o.dy]),herois}).replace(/"(mage|warrior|archer|viking|necromancer)"/g,'\n "$1"')});\n`);
console.log(png,f.w+'×'+f.h,fs.statSync(path.join(raiz,png)).size,'bytes',quadros.length,'quadros');
