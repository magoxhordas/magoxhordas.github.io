/* Gera assets/ruinas/sala.png (Ruínas do Véu) e assets/ruinas/amuletos.png (efeitos na arena)
   com os atlas de cada uma. Uso: node scripts/build-ruinas.cjs */
const {empacotador}=require('./lib/empacota.cjs'),{pecas,efeitos}=require('./lib/ruinas.cjs');
function folha(lista,o){const f=empacotador();for(const [nome,fn] of Object.entries(lista)){const p=fn();f.poe(nome,p.q,p.ax,p.ay)}f.grava({origem:'scripts/build-ruinas.cjs',...o})}
folha(pecas,{png:'assets/ruinas/sala.png',js:'src/ruinas/ruinas-atlas.js',global:'MXRuinasAtlas',largura:1024});
folha(efeitos,{png:'assets/ruinas/amuletos.png',js:'src/ruinas/amuletos-atlas.js',global:'MXAmuletosAtlas',largura:1024});
