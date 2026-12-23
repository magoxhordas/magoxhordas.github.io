/* O golpe acertando. Cada família de arma tem a sua animação, pronta em folha: o corte, a
   rachadura ou a garra saem por cima da silhueta do inimigo (corpo) e o estalo com as lascas
   sai no ponto do contato (fora). Nada aqui mexe em dano, alcance ou posição. */
(function(g){
'use strict';
const {abs,atan2,cos,sin,floor,round,PI}=Math;
const CORES={
 espada:['#fffdf0','#ffd06a','#ff7a1c','#a8241a'],machado:['#fffbe0','#ffd65a','#e07a26','#6e2a16'],
 arco:['#f4ffe4','#a8f07a','#3fae5c','#1a4a34'],lanca:['#ffffff','#e8e2d4','#b9a98c','#54473c'],
 besta:['#ffffff','#e8e2d4','#b9a98c','#54473c'],martelo:['#ffffff','#ffe0a8','#c08a54','#4c2f28'],
 cajado:['#ffffff','#e6b8ff','#a655ff','#4a1c8c'],necro:['#f0ffe4','#a8f56a','#3cc46a','#14504a'],
 corrente:['#ffffff','#e8e2d4','#b9a98c','#54473c'],
 fire:['#fff6c4','#ffc24a','#ff5a1c','#8f1d16'],ice:['#ffffff','#bfeaff','#58b6f2','#1f4f8c'],
 electric:['#ffffff','#fff3a0','#ffd83d','#8a5a10'],poison:['#f4ffd0','#b8f06a','#4fc24a','#1a5230'],
 shadow:['#f0e0ff','#b98aff','#7a3cd0','#2a0d4a'],arcane:['#ffffff','#e6b8ff','#a655ff','#4a1c8c'],
 solar:['#ffffff','#fff0a0','#ffb52e','#a0521a'],wind:['#ffffff','#c4f6ff','#5fd8f0','#1f6a80'],
 blood:['#ffe0d8','#ff7a6a','#d8283a','#5a0c1c']
};
const DURA={espada:260,machado:320,arco:440,lanca:260,besta:320,martelo:360,cajado:330,necro:360,corrente:280};
const HEROI={warrior:'espada',viking:'machado',archer:'arco',mage:'cajado',necromancer:'necro'};
const IGUAL={escudo:'martelo'};
// O machado e a espada chegam por lados diferentes conforme o golpe do herói.
const CORTA=new Set(['espada','machado','corrente','necro']);
const VIRA={espada:[.4,-.4,0],machado:[.4,0,-.4]};
let folha=null,vez=0,volta=0;const pintadas=new Map();
function baixa(){
 if(typeof Image==='undefined'||!g.MXAcertosAtlas)return null;
 if(folha&&!(folha.erro&&g.performance.now()>=volta))return folha;
 folha=new Image();folha.onload=aquece;folha.onerror=()=>{folha.erro=true;volta=g.performance.now()+Math.min(8000,600*2**vez++)};
 folha.src='assets/effects/acertos.png'+(vez?'?r='+vez:'');return folha;
}
/* Deixa pronto o golpe básico dos cinco heróis, um de cada vez, para a luta não esperar pela pintura. */
function aquece(){
 const l=['espada','machado','arco','cajado','necro'],vai=()=>{const f=l.shift();if(f){faixa(f,f==='cajado'?'arcane':f);g.setTimeout(vai,90)}};
 (folha.decode?.()||Promise.resolve()).then(vai,vai);
}
/* Faixa da família já na cor pedida. Pintada uma vez e guardada. */
function faixa(fam,cor){
 const chave=fam+cor;let el=pintadas.get(chave);
 if(el)return el;
 const img=baixa(),A=g.MXAcertosAtlas;
 if(!img?.naturalWidth)return null;
 const {y,h}=A.familias[fam],w=A.largura,um=document.createElement('canvas');
 el=document.createElement('canvas');el.width=um.width=w;el.height=um.height=h;
 const c=el.getContext('2d'),u=um.getContext('2d');
 for(let t=0;t<4;t++){
  u.globalCompositeOperation='copy';u.drawImage(img,t*w,y,w,h,0,0,w,h);
  u.globalCompositeOperation='source-in';u.fillStyle=CORES[cor][t];u.fillRect(0,0,w,h);
  c.drawImage(um,0,0);
 }
 if(pintadas.size>=18)pintadas.delete(pintadas.keys().next().value);
 pintadas.set(chave,el);return el;
}
/* Descreve um acerto, ou nada se a arma não tem desenho próprio. No crítico, quem corta cruza
   um segundo talho por cima do primeiro; o resto demora mais para sumir. */
function novo(categoria,elemento,ang,{golpe=0,critico=false,calmo=false}={}){
 const fam=IGUAL[categoria]||categoria;
 if(!DURA[fam]||!g.MXAcertosAtlas)return null;
 baixa();
 // A alma do Necromante é verde mesmo quando o golpe conta como sombra.
 const cor=CORES[elemento]&&!(fam==='necro'&&elemento==='shadow')?elemento:fam;
 const vira=ang+(VIRA[fam]?.[golpe]||0),cruza=critico&&CORTA.has(fam);
 return {fam,cor,ang,vira,cruz:cruza?vira+(VIRA[fam]?.[golpe]>0?-1.2:1.2):null,calmo,dur:DURA[fam]*(critico?1.25:1)};
}
function quadro(c,el,fam,parte,ang,k,x,y){
 const cx=cos(ang),sy=sin(ang),n=round(atan2(abs(sy),abs(cx))/(PI/8));
 const q=g.MXAcertosAtlas.familias[fam][parte][n][Math.min(7,floor(k*8))];
 if(!q)return;
 c.save();c.imageSmoothingEnabled=false;c.translate(round(x),round(y));c.scale(cx<0?-1:1,sy<0?-1:1);
 c.drawImage(el,q[0],q[1],q[2],q[3],q[4],q[5],q[2],q[3]);
 c.restore();
}
/* Desenha uma parte com o meio em (x,y). k vai de 0 a 1; devolve se havia folha para desenhar. */
function pinta(c,a,parte,k,x,y){
 const el=faixa(a.fam,a.cor);if(!el)return false;
 // Com os clarões reduzidos, o estalo branco do começo não aparece.
 if(!(a.calmo&&parte==='fora'&&k<.25)){
  quadro(c,el,a.fam,parte,a.vira,k,x,y);
  if(a.cruz!==null&&k>.12)quadro(c,el,a.fam,parte,a.cruz,(k-.12)/.88,x,y);
 }
 return true;
}
/* Acerto do golpe básico de um herói, para o boneco de treino. */
const doHeroi=(classId,ang,opcoes)=>novo(HEROI[classId],classId==='mage'?'arcane':'',ang,opcoes);
g.MXAcertos={novo,doHeroi,pinta,DURA,CORES};
baixa();
})(globalThis);
