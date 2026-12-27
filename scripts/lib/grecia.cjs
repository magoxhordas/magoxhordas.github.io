/* A horda da Arena das Górgonas. Cada um mora no próprio arquivo, em scripts/lib/gregos/; as medidas
   do quadro, as cores e as ferramentas em comum estão em gregos/base.cjs. Os quatro são esculpidos
   em talhe.cjs, como os chefes novos, e o rosto é carimbado pixel a pixel por cima. */
const {N,CX,PE}=require('./gregos/base.cjs');
const seres=Object.fromEntries(['minotauro','carpideira','argos','hoplita'].map(n=>[n,require('./gregos/'+n+'.cjs')]));
module.exports={N,CX,PE,seres};
