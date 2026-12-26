/* Todas as quedas desenhadas quadro a quadro. Ver scripts/build-quedas.cjs. */
const feras=require('./quedas-feras.cjs'),pecas=require('./quedas-pecas.cjs');
module.exports={
 skeleton_king:require('./quedas-rei.cjs'),
 aracne:require('./quedas-aracne.cjs'),
 frost:require('./quedas-gelo.cjs'),
 balrog:require('./quedas-balrog.cjs'),
 brute:require('./quedas-bruto.cjs'),
 hunter_spider:require('./quedas-cacadora.cjs'),
 white_wolf:require('./quedas-lobo.cjs'),
 ...Object.fromEntries(Object.entries(feras).map(([n,c])=>['fera_'+n,c])),
 ...pecas,
};
