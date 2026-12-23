/* Gera assets/camp/casas.png (as cinco construções e as portas abrindo) e src/camp/casas-atlas.js.
   Uso: node scripts/build-casas.cjs */
const {Tela,P,porta,TINTA}=require('./lib/vila.cjs'),casas=require('./lib/vila-casas.cjs'),folha=require('./lib/empacota.cjs').empacotador();
const LUZ={merlin:['#3d1f7a','#7a45d8','#b98cff','#f0dcff'],santuario:['#0f5a4a','#26a57c','#7df0b0','#f0ffe0']};
for(const id of ['cozinha','oficina','merlin','santuario','treino']){
 const o=casas[id](),[cx,base,w,h,cs,batente,dupla]=o.porta;folha.poe(id,[o.tela],o.ax,o.ay);
 // a porta em três tempos, para encaixar por cima da fachada
 folha.poe('porta_'+id,[.35,.7,1].map(aberta=>{const t=new Tela(w+14,h+10);t.peca(TINTA,q=>porta(q,(w>>1)+7,h+6,w,h,cs,{aberta,batente,dupla,luz:LUZ[id]||P.luz,ferragem:LUZ[id]?P.ouro:P.ferro}));return t}),(w>>1)+7-(cx-o.ax),h+6+(o.ay-base));
}
folha.grava({png:'assets/camp/casas.png',js:'src/camp/casas-atlas.js',global:'CampCasas',origem:'scripts/build-casas.cjs'});
