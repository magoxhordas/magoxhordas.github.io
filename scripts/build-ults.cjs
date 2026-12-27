/* Monta a folha das ults: assets/ults/ults.png e src/combat/ults-atlas.js. Uso: node scripts/build-ults.cjs */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{Tela}=require('./lib/escultor.cjs'),pecas=require('./lib/ults.cjs');
const raiz=path.join(__dirname,'..'),L=1024,todas=[],mapa={};
for(const nome in pecas)mapa[nome]=pecas[nome].map(({t,ox,oy})=>{const m=t.limites();if(m.r<0)throw Error('quadro vazio em '+nome);const q={t:t.recorte(m.l,m.t,m.r-m.l+1,m.b-m.t+1),dx:m.l-ox,dy:m.t-oy};todas.push(q);return q});
let x=1,y=1,alto=0;for(const p of [...todas].sort((a,b)=>b.t.h-a.t.h||b.t.w-a.t.w)){if(x+p.t.w+1>L){x=1;y+=alto+1;alto=0}p.x=x;p.y=y;x+=p.t.w+1;alto=Math.max(alto,p.t.h)}
const f=new Tela(L,y+alto+1);for(const p of todas)f.colar(p.t,p.x,p.y);
const png=path.join(raiz,'assets/ults/ults.png');fs.mkdirSync(path.dirname(png),{recursive:true});f.salvar(png);
const v=crypto.createHash('sha256').update(fs.readFileSync(png)).digest('hex').slice(0,8);
fs.writeFileSync(path.join(raiz,'src/combat/ults-atlas.js'),'// Gerado por scripts/build-ults.cjs. Cada quadro: [x, y, largura, altura, dx, dy] a partir do ponto de apoio.\nwindow.MXUltsAtlas={v:"'+v+'",q:{\n'+Object.entries(mapa).map(([n,l])=>' '+n+':'+JSON.stringify(l.map(p=>[p.x,p.y,p.t.w,p.t.h,p.dx,p.dy]))).join(',\n')+'\n}};\n');
console.log('ults',L+'×'+f.h,fs.statSync(png).size,'bytes',todas.length,'quadros');
