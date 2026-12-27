/* Gera as animações dos bônus da vila:
   assets/effects/bonus.png  + src/combat/bonus-atlas.js   (dentro da partida: Oficina, Merlin, Ecos da Hidra e da Medusa)
   assets/effects/coleta.png + src/camp/coleta-atlas.js    (Machado e Picareta no vale)
   Uso: node scripts/build-bonus.cjs */
const {empacotador}=require('./lib/empacota.cjs'),forja=require('./lib/bonus-forja.cjs');
const junta=pecas=>{const e=empacotador();for(const [nome,fn] of Object.entries(pecas)){const {q,ax,ay}=fn();e.poe(nome,q,ax,ay)}return e};
const origem='scripts/build-bonus.cjs';
junta({...require('./lib/bonus-oficina.cjs').pecas,...require('./lib/bonus-hidra.cjs').pecas,...require('./lib/bonus-medusa.cjs').pecas,...forja.pecas}).grava({png:'assets/effects/bonus.png',js:'src/combat/bonus-atlas.js',global:'MXBonusAtlas',origem,largura:1400});
junta(forja.coleta).grava({png:'assets/effects/coleta.png',js:'src/camp/coleta-atlas.js',global:'MXColetaAtlas',origem,largura:512});
