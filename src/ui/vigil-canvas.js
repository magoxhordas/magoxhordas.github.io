/* Vigília · kit de pixel art para a HUD desenhada no canvas (640×480).
   Mesmas molduras, cores e fonte da HUD em DOM (vigil.css), só que em
   pixels lógicos do jogo, então a barra do chefe, o mapa e o combo ficam no
   mesmo grão da arte da arena. */
(function(g){
'use strict';
const FONT='"Vigil Pixel"';
const KIT={
 panel:{o:'#03060c',l:'#6f8fc0',k:'#1a2843',b:'#2b3e63',i:'#070c18',f:'rgba(11,20,38,.94)'},
 plate:{o:'#03060c',l:'#5a79a8',k:'#17233a',b:'#223351',i:'#060a14',f:'rgba(10,18,34,.92)'},
 slot:{o:'#03060c',l:'#0b1222',k:'#4a6894',b:'#16223a',i:'#04070e',f:'rgba(8,16,30,.95)'},
 fury:{o:'#140306',l:'#ffb47c',k:'#6b200f',b:'#b7461b',i:'#1a0806',f:'rgba(26,10,8,.94)'},
 gold:{o:'#140c03',l:'#fbe7a6',k:'#664414',b:'#b88a33',i:'#1a1206',f:'rgba(21,16,6,.94)'}
};
let ready=false;
try{g.document?.fonts?.load('8px '+FONT).then(()=>{ready=true}).catch(()=>{})}catch(_){}

// Moldura de 4 px: contorno, aro chanfrado (luz no alto/esquerda), faixa, sombra interna.
function frame(ctx,x,y,w,h,kind='panel'){
 const c=KIT[kind]||KIT.panel;x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
 const R=(a,b,cw,ch,col)=>{ctx.fillStyle=col;ctx.fillRect(a,b,cw,ch)};
 R(x+1,y,w-2,1,c.o);R(x+1,y+h-1,w-2,1,c.o);R(x,y+1,1,h-2,c.o);R(x+w-1,y+1,1,h-2,c.o);
 R(x+1,y+1,1,1,c.o);R(x+w-2,y+1,1,1,c.o);R(x+1,y+h-2,1,1,c.o);R(x+w-2,y+h-2,1,1,c.o);
 R(x+2,y+1,w-4,1,c.l);R(x+1,y+2,1,h-4,c.l);R(x+2,y+h-2,w-4,1,c.k);R(x+w-2,y+2,1,h-4,c.k);
 R(x+2,y+2,w-4,1,c.b);R(x+2,y+h-3,w-4,1,c.b);R(x+2,y+3,1,h-6,c.b);R(x+w-3,y+3,1,h-6,c.b);
 R(x+3,y+3,w-6,1,c.i);R(x+3,y+h-4,w-6,1,c.i);R(x+3,y+4,1,h-8,c.i);R(x+w-4,y+4,1,h-8,c.i);
 R(x+4,y+4,w-8,h-8,c.f);
}
// Texto com sombra de 1 px. size 8 = 1×, 16 = 2×.
function text(ctx,s,x,y,col='#dbe5f0',size=8,align='left',shadow='#03060c'){
 ctx.font=size+'px '+FONT+',monospace';ctx.textAlign=align;ctx.textBaseline='alphabetic';
 const k=size/8;x=Math.round(x);y=Math.round(y);
 if(shadow){ctx.fillStyle=shadow;ctx.fillText(s,x+k,y+k)}
 ctx.fillStyle=col;ctx.fillText(s,x,y);
 return ctx.measureText(s).width;
}
function width(ctx,s,size=8){ctx.font=size+'px '+FONT+',monospace';return ctx.measureText(s).width}
// Fonte de pixel perto do tamanho t, sempre num múltiplo de 8 pixels reais da tela (fora disso ela borra).
function letra(ctx,t){const e=ctx.getTransform?.()?.a||1;return Math.max(1,Math.round(t*e/8))*8/e+'px '+FONT+',monospace'}
// Barra com contorno, fundo, preenchimento com luz em cima e sombra embaixo.
function bar(ctx,x,y,w,h,pct,col){
 x=Math.round(x);y=Math.round(y);
 ctx.fillStyle='#03060c';ctx.fillRect(x,y,w,h);
 ctx.fillStyle=col.back||'#1a2843';ctx.fillRect(x+1,y+1,w-2,h-2);
 const f=Math.max(0,Math.min(w-2,Math.round((w-2)*pct)));
 if(f>0){
  ctx.fillStyle=col.base;ctx.fillRect(x+1,y+1,f,h-2);
  ctx.fillStyle=col.top;ctx.fillRect(x+1,y+1,f,1);
  if(h>4){ctx.fillStyle=col.dark;ctx.fillRect(x+1,y+h-2,f,1)}
 }
 return f;
}
const COLORS={
 hp:{back:'#2a0c16',base:'#cf4a62',top:'#ffa0b0',dark:'#8c2340'},
 fury:{back:'#2a0c08',base:'#ef8a39',top:'#ffe28c',dark:'#b7461b'},
 shield:{back:'#0d1a2c',base:'#4f93b8',top:'#ecfbff',dark:'#2a5873'},
 guard:{back:'#1c140a',base:'#d9ad52',top:'#fbe7a6',dark:'#a57527'},
 soul:{back:'#0d1a2c',base:'#3683b4',top:'#d6f5ff',dark:'#1c4a70'}
};
// k: quantos pixels lógicos do jogo vale um pixel da HUD (vigil.js; 2 no celular deitado).
g.VigilCanvas={frame,text,width,letra,bar,KIT,COLORS,get ready(){return ready},map:{top:0,right:0,at:0},k:1};
})(globalThis);
