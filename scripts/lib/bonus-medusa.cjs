/* As animações dos Ecos da Medusa: a cabeça que se ergue atrás do herói e abre os olhos (Olhar de
   Pedra) e as cobras que saltam do cabelo dele (Cabelo Vivo). O corpo das cobras é desenhado ao vivo
   em src/combat/bonus-cena.js, para esticar até quem levou a mordida; aqui sai só a cabeça delas. */
const {cabecaMedusa}=require('./vila-premios.cjs'),S=require('./serpe.cjs'),{serie,desfaz}=require('./bonus-oficina.cjs');
/* 0 e 1 sobe de olhos fechados · 2 acende · 3 e 4 dispara · 5 e 6 se apaga e se desfaz. */
const gorgona=()=>({ax:21,ay:37,q:serie(7,42,40,(t,i)=>{cabecaMedusa(t,{x:4,y:[6,3,2,1,2,3,4][i],olho:[0,0,1,2,2,1,0][i],fase:i*1.1});desfaz(t,[.5,.12,0,0,0,.18,.62][i],4)})});
/* Dezesseis direções por folha, uma folha para cada abertura de boca. */
const LADO=34,cobra=boca=>()=>({ax:LADO/2,ay:LADO/2,q:serie(16,LADO,LADO,(t,i)=>{t.colar(S.solta(i,boca,'verde',.62),LADO/2-S.LADO/2,LADO/2-S.LADO/2)})});
module.exports={pecas:{gorgona,cobra0:cobra(0),cobra1:cobra(1),cobra2:cobra(2)}};
