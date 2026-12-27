/* Versão nova no ar.
   O navegador pode guardar o index.html por alguns minutos. Ao abrir, a página pergunta
   ao site qual é a versão atual e, se for outra, recarrega antes de o jogador começar.
   Quem já tocou na tela ou está em partida nunca é interrompido: recebe na próxima visita. */
(function(g){
'use strict';
const ler=html=>/<meta name="mx-build" content="(\w+)"/.exec(html)?.[1]||'';
const atual=document.querySelector('meta[name="mx-build"]')?.content||'';
g.MXBuild=atual;
if(!atual||!/^https?:$/.test(location.protocol))return;
const livre=()=>g.MXAbrindo||!navigator.userActivation?.hasBeenActive&&(typeof state==='undefined'||state==='menu');
// A tela de abertura espera esta resposta: o menu velho não aparece para sumir logo depois.
g.MXVersaoConferida=fetch(location.href.split('#')[0],{cache:'no-cache'}).then(r=>r.ok?r.text():'').then(html=>{
 const nova=ler(html);
 if(!nova||nova===atual||!livre())return;
 // No máximo uma recarga por minuto, mesmo que o site responda cada hora uma coisa.
 const chave='mx-recarga',antes=Number(sessionStorage.getItem(chave))||0;
 if(Date.now()-antes<60000)return;
 sessionStorage.setItem(chave,Date.now());
 g.MXRecarregando=true;location.reload();
}).catch(()=>{}); // Sem internet, joga com o que está guardado.
})(globalThis);
