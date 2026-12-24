/* Gera assets/pets/reforged/<id>-evo.png (8 × 11 quadros de 72) e assets/pets/<id>/icon-evo.png:
   a forma que cada companheiro ganha no nível 5. O desenho é o de build-familiars.cjs.
   Uso: node scripts/build-evoluidos.cjs */
const path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),{paint,ids}=require('./build-familiars.cjs');
const N=72,raiz=path.join(__dirname,'../assets/pets');
const quadro=(id,r,f,vista)=>Object.assign(new Tela(N,N),{d:new Uint8Array(paint(id,'evo',r,f,vista))});
for(const id of ids){
 const t=new Tela(N*8,N*11);
 for(let r=0;r<11;r++)for(let f=0;f<8;f++)t.colar(quadro(id,r<7?r:(r-7)%2,f,r>=9?'north':r>=7?'south':'side'),f*N,r*N);
 t.salvar(path.join(raiz,'reforged',id+'-evo.png'));
 const frente=quadro(id,0,2,'south'),l=frente.limites(),lado=Math.max(l.r-l.l,l.b-l.t)+3;
 frente.recorte(Math.round((l.l+l.r+1-lado)/2),Math.round((l.t+l.b+1-lado)/2),lado,lado).salvar(path.join(raiz,id,'icon-evo.png'));
}
console.log('evoluídos:',ids.join(', '));
