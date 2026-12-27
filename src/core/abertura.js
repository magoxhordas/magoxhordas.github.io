/* Tela de abertura. O index.html traz o HUD e o menu crus, e os estilos novos só chegam no meio dos
   scripts: sem ela, quem abria o site via a página desmontada por um instante. Ela cobre tudo desde o
   primeiro quadro e sai quando os scripts rodaram, a letra do menu chegou e a versão foi conferida. */
(function(g){
'use strict';
const tela=document.getElementById('mx-abertura');
if(!tela)return;
const barra=tela.querySelector('b'),total=Number(tela.dataset.total)||1,espera=ms=>new Promise(r=>setTimeout(r,ms));
g.MXAbrindo=true;
// A barra anda conforme os scripts da página vão sendo lidos.
let cheia=-1;
(function mede(){
 if(!g.MXAbrindo)return;
 const n=Math.round(Math.min(1,document.scripts.length/total)*32);
 if(n!==cheia){cheia=n;barra.style.width=n/32*100+'%'}
 requestAnimationFrame(mede);
})();
async function sair(){
 const letra=Promise.resolve(document.fonts?.load?.('16px "Vigil Pixel"')).catch(()=>{});
 await Promise.race([Promise.all([letra,g.MXVersaoConferida]),espera(2500)]);
 if(g.MXRecarregando)return;               // a página vai abrir de novo na versão nova
 barra.style.width='100%';await espera(90); // o menu desenha um quadro por baixo antes de aparecer
 g.MXAbrindo=false;tela.classList.add('saindo');await espera(480);tela.remove();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sair,{once:true});else sair();
})(globalThis);
