/* Gera as folhas dos quatro baús (desenho em scripts/lib/baus.cjs).
   Uma linha por estado e oito quadros por linha, na ordem de ESTADOS; a mesma ordem
   está em src/campaign/chest-art.js.
   Uso: node scripts/build-baus.cjs */
const fs=require('node:fs'),path=require('node:path'),{Tela}=require('./lib/escultor.cjs'),{N,ALT,ESTADOS,TIPOS,quadro}=require('./lib/baus.cjs');
const raiz=path.join(__dirname,'../assets/objects/baus'),estados=Object.entries(ESTADOS);
fs.mkdirSync(raiz,{recursive:true});
for(const tipo of TIPOS){
 const folha=new Tela(8*N,estados.length*ALT);
 estados.forEach(([est,n],l)=>{for(let q=0;q<n;q++)folha.colar(quadro(tipo,est,q),q*N,l*ALT)});
 folha.salvar(path.join(raiz,tipo+'.png'));console.log(tipo.padEnd(12),folha.w+'x'+folha.h);
}
