/* Gera as folhas dos seis aliados do Necromante (desenho em scripts/lib/exercito.cjs).
   Uma folha por aliado: cada linha é uma animação numa vista (south, north, side),
   cada coluna um quadro. A mesma ordem está em src/classes/necromancer/necromancer-army.js.
   Uso: node scripts/build-exercito.cjs */
const fs=require('node:fs'),path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),{N,seres}=require('./lib/exercito.cjs');
const raiz=path.join(__dirname,'../assets/necromancer/exercito'),DIRS=['south','north','side'];
fs.mkdirSync(raiz,{recursive:true});
for(const [nome,ser] of Object.entries(seres)){
 const estados=Object.entries(ser.quadros),folha=new Tela(Math.max(...estados.map(e=>e[1]))*N,estados.length*3*N);
 estados.forEach(([estado,n],e)=>DIRS.forEach((dir,d)=>{for(let i=0;i<n;i++)folha.colar(ser.desenha(dir,estado,i),i*N,(e*3+d)*N)}));
 folha.salvar(path.join(raiz,nome+'.png'));console.log(nome.padEnd(11),folha.w+'x'+folha.h,'·',estados.map(e=>e.join(' ')).join(' · '));
}
