/* Gera a arte das Ruínas do Véu. Uso: node scripts/build-ruinas.cjs
   assets/ruinas/pecas.png      peças soltas da sala (atlas em src/ruinas/ruinas-atlas.js)
   assets/ruinas/joias.png   joias e efeitos dos amuletos (atlas em src/ruinas/amuletos-atlas.js)
   assets/ruinas/cenas/*.png    um cenário por arquivo: o jogo só baixa os que vai mostrar */
const fs=require('node:fs'),path=require('node:path');
const {empacotador}=require('./lib/empacota.cjs'),{pecas,efeitos,cenas}=require('./lib/ruinas.cjs');
function folha(lista,o){const f=empacotador();for(const [nome,fn] of Object.entries(lista)){const p=fn();f.poe(nome,p.q,p.ax,p.ay)}f.grava({origem:'scripts/build-ruinas.cjs',...o})}
folha(pecas,{png:'assets/ruinas/pecas.png',js:'src/ruinas/ruinas-atlas.js',global:'MXRuinasAtlas',largura:1024});
folha(efeitos,{png:'assets/ruinas/joias.png',js:'src/ruinas/amuletos-atlas.js',global:'MXAmuletosAtlas',largura:1024});
for(const [nome,fn] of Object.entries(cenas)){const arq=path.join(__dirname,'../assets/ruinas/cenas',nome+'.png');fn().q[0].salvar(arq);console.log(nome,fs.statSync(arq).size,'bytes')}
