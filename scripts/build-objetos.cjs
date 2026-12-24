/* Gera assets/camp/objetos.png (portal, fogueira, lâmpadas, árvores, plantas e o resto do vale)
   e src/camp/objetos-atlas.js. Uso: node scripts/build-objetos.cjs */
const folha=require('./lib/empacota.cjs').empacotador(),{Tela}=require('./lib/escultor.cjs');
// Sombra no chão, na mesma folha: [meia largura, meia altura]. O que não está aqui não tem sombra.
const SOMBRA={portal:[66,13],fogueira:[36,20],poste:[9,4],poste_e:[9,4],poste_duplo:[9,4],varal:[9,4],banco:[19,5],caldeirao:[21,8],
 pedestal:[13,4],espantalho:[8,3],boneco:[13,5],alvo:[17,5],toco:[19,6],ambar:[30,9],verde:[30,9],pinheiro:[21,7],cristal:[27,6],rocha:[1,5],moita:[17,4],touceira:[9,3],no_:[14,4],sino:[13,4],fardo:[16,5]};
for(const [nome,fn] of Object.entries({...require('./lib/vila-objetos.cjs').pecas,...require('./lib/vila-natureza.cjs').pecas,...require('./lib/vila-premios.cjs').pecas})){
 const o=fn(),chaves=o.q.map(q=>Buffer.from(q.d).toString('latin1')),unicos=[...new Set(chaves)];
 // o vento repete o quadro do meio: ele entra uma vez só na folha
 const quadros=o.q.length===4&&unicos.length===3?[o.q[0],o.q[1],o.q[3]]:o.q,s=SOMBRA[nome]||SOMBRA[nome.replace(/\d$/,'')]||(nome.startsWith('no_')?SOMBRA.no_:nome.startsWith('trofeu_')?[15,5]:null);
 if(!s){folha.poe(nome,quadros,o.ax,o.ay);continue}
 const M=8,rx=nome.startsWith('rocha')?[13,16,18][nome.at(-1)]:s[0];
 folha.poe(nome,quadros.map(q=>{const t=new Tela(q.w+2*M,q.h+2*M),cx=o.ax+M+1,cy=o.ay+M;for(let y=-s[1];y<=s[1];y++)for(let x=-rx;x<=rx;x++)if(Math.hypot(x/(rx+.3),y/(s[1]+.3))<=1)t.ponto(cx+x,cy+y,'#070b1a7a');return t.colar(q,M,M)}),o.ax+M,o.ay+M);
}
folha.grava({png:'assets/camp/objetos.png',js:'src/camp/objetos-atlas.js',global:'CampObjetos',origem:'scripts/build-objetos.cjs',largura:1024});
