/* A forja em pixel art.

   `bigorna` desenha a peça sobre o toco e serve aos dois lugares: a bigorna do
   ferreiro no mapa (village-art.js, pixels de 2) e a da tela da Oficina.
   `cena` pinta a oficina por dentro, numa tela baixa que o CSS amplia: fornalha,
   bancada, a peça escolhida em cima da bigorna e as marteladas quando ela é forjada.

   O pincel p(u,v,w,h,cor) trabalha em pixels da arte; na bigorna a origem é o pé
   do toco, com v negativo para cima. */
(function(g){
 'use strict';
 const TINTA='#100e21',ALT=52,CHAO=46,GOLPES=3,PASSO=270;
 const R=Math.round,sin=Math.sin,PI=Math.PI;
 const pincel=(c,x=0,y=0,s=1)=>(u,v,w,h,cor)=>{c.fillStyle=cor;c.fillRect(x+u*s,y+v*s,w*s,h*s)};
 // Sorteio fixo: a parede e o chão não mudam de um quadro para o outro.
 const acaso=(a,b)=>{const n=sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)};

 // Corpo da bigorna, linha a linha: [v, começo, fim, cor]. O chifre aponta para a esquerda.
 const CORPO=[
  [-21,-8,12,'#e6f0fa'],[-20,-13,12,'#b4c4d8'],[-19,-15,12,'#93a6bd'],[-18,-13,12,'#7387a3'],[-17,-8,10,'#556a8a'],
  [-16,-5,7,'#4a5c7a'],[-15,-4,6,'#3e4e6a'],[-14,-4,6,'#3e4e6a'],[-13,-5,7,'#46587a'],
  [-12,-8,10,'#93a6bd'],[-11,-9,11,'#60748f'],[-10,-9,11,'#3a4664']];
 function bigorna(p,quente=0){
  // toco com casca, anéis e um aro de ferro
  p(-10,-9,20,9,TINTA);p(-11,-2,22,3,TINTA);
  p(-9,-9,18,8,'#693936');p(-10,-1,20,1,'#4a2931');
  p(-9,-9,4,8,'#8a4f3c');p(6,-9,3,8,'#4a2931');
  for(const u of [-4,0,4])p(u,-5,1,4,'#4a2931');
  p(-9,-7,18,2,'#34435f');p(-9,-7,18,1,'#7387a3');
  for(const [v,a,b] of CORPO){p(a-1,v,b-a+2,1,TINTA);p(a,v-1,b-a,3,TINTA)}
  for(const [v,a,b,cor] of CORPO){p(a,v,b-a,1,cor);p(a,v,1,1,'#e6f0fa');p(b-2,v,2,1,'#34435f')}
  p(8,-21,2,1,TINTA);                                        // o furo da talhadeira
  if(quente>0){                                              // ferro em brasa atravessado
   p(-6,-24,12,4,TINTA);p(-5,-23,10,2,quente>.6?'#ff8a33':'#cf4a2a');p(-4,-23,7,1,quente>.6?'#ffe9a8':'#ff8a33');
  }
 }
 // Martelo: encostado no toco, erguido ou batendo. (u,v) é a ponta da cabeça que bate.
 function martelo(p,u,v,pose){
  if(pose==='alto'){
   for(let i=0;i<13;i++){p(u+14-(i>>1)-1,v-2-i,4,2,TINTA)}
   for(let i=0;i<13;i++){p(u+14-(i>>1),v-2-i,2,1,i%4?'#ce8042':'#936645')}
   p(u+1,v-21,12,8,TINTA);p(u+2,v-20,10,6,'#7387a3');p(u+2,v-20,10,2,'#d3e2f2');p(u+2,v-20,2,6,'#e6f0fa');p(u+2,v-15,10,1,'#3a4664');
  }else if(pose==='baixo'){
   p(u+4,v-6,16,4,TINTA);p(u+5,v-5,14,2,'#ce8042');p(u+5,v-4,14,1,'#936645');
   p(u-4,v-10,9,11,TINTA);p(u-3,v-9,7,9,'#7387a3');p(u-3,v-9,2,9,'#d3e2f2');p(u-3,v-2,7,2,'#e6f0fa');p(u+2,v-8,2,6,'#3a4664');
  }else{
   p(u,v-17,4,17,TINTA);p(u+1,v-16,2,15,'#ce8042');p(u+2,v-16,1,15,'#936645');
   p(u-4,v-20,12,6,TINTA);p(u-3,v-19,10,4,'#7387a3');p(u-3,v-19,10,1,'#d3e2f2');p(u+5,v-18,2,3,'#3a4664');
  }
 }
 // Faíscas em arco a partir da peça; k vai de 0 a 1.
 function faiscas(p,u,v,k,n=9,forca=1){
  for(let i=0;i<n;i++){
   const lado=(i-(n-1)/2)/((n-1)/2),alto=14+acaso(i,3)*14,x=u+lado*k*24*forca,y=v-sin(Math.min(1,k*1.15)*PI)*alto*forca+k*6;
   if(k>.92-acaso(i,9)*.3)continue;
   p(R(x),R(y),1,k<.4?2:1,k<.35?'#fff4bb':k<.65?'#ffc862':'#ee5a32');
  }
 }

 function parede(c,W){
  const p=pincel(c);
  p(0,0,W,CHAO,'#0e1830');
  for(let v=0,f=0;v<CHAO;v+=5,f++)for(let u=-(f%2)*6;u<W;u+=12){
   const n=acaso(u+99,f);
   p(u,v,11,4,n>.82?'#1d2c4c':n>.45?'#16233f':'#121d36');p(u,v,11,1,n>.6?'#243557':'#1a2845');
  }
  p(0,CHAO,W,ALT-CHAO,'#131a2c');p(0,CHAO,W,1,'#3b4d70');p(0,CHAO+1,W,1,'#070c18');
  for(let u=-3;u<W;u+=14)p(u,CHAO+1,1,ALT-CHAO,'#070c18');
 }
 function fornalha(c,x,t,forca){
  const p=pincel(c,x,0);
  p(6,0,20,12,TINTA);p(7,0,18,12,'#2a3753');p(7,0,3,12,'#3d4d70');p(22,0,3,12,'#1a2440');
  p(0,10,32,CHAO-10,TINTA);p(1,11,30,CHAO-11,'#34435f');
  for(let v=11,f=0;v<CHAO;v+=5,f++)for(let u=1+(f%2)*4;u<31;u+=8){const w=Math.min(7,31-u);p(u,v,w,4,acaso(u,f)>.5?'#46587a':'#3b4a6b');p(u,v,w,1,'#5d7090')}
  p(1,11,30,2,'#7387a3');
  // boca em arco
  for(const [v,a,b] of [[18,10,22],[19,8,24],[20,7,25]])p(a-1,v-1,b-a+2,2,TINTA);
  p(6,21,20,CHAO-21,TINTA);p(7,20,18,CHAO-21,'#1c0c10');p(9,19,14,1,'#1c0c10');
  for(let u=7;u<25;u++){
   const h=forca*(8+4*sin(t*.011+u*1.7)+3*sin(t*.019+u*.9))*(1-Math.abs(u-15.5)/15);
   const a=Math.max(2,R(h)),base=CHAO-3;
   p(u,base-a,1,a,'#cf3f24');if(a>3)p(u,base-R(a*.72),1,R(a*.72),'#ff8a33');if(a>6)p(u,base-R(a*.4),1,R(a*.4),'#ffe08a');
  }
  for(let u=7;u<25;u++)p(u,CHAO-3,1,2,acaso(u,Math.floor(t/260))>.55?'#ffb347':'#a8321f');
  for(let u=8;u<25;u+=4)p(u,CHAO-5,1,4,TINTA);               // grelha
  for(let i=0;i<5;i++){const k=(t*.00035+i*.2)%1;if(k<.85&&forca>.5)p(R(15+sin(i*2.4+k*5)*7),R(17-k*15),1,1,k<.4?'#ffc862':'#cf4a2a')}
 }
 function bancada(c,x){
  const p=pincel(c,x,0);
  // ripa com as ferramentas penduradas
  p(0,8,34,4,TINTA);p(1,9,32,2,'#693936');p(1,9,32,1,'#ce8042');
  p(5,12,1,12,TINTA);p(4,12,3,1,'#93a6bd');p(4,13,1,8,'#7387a3');p(6,13,1,8,'#5d7090');p(3,20,1,4,'#7387a3');p(7,20,1,4,'#5d7090');   // tenaz
  p(15,12,2,13,'#ce8042');p(12,22,8,5,TINTA);p(13,23,6,3,'#7387a3');p(13,23,6,1,'#d3e2f2');                                            // marreta
  for(const [u,v,w,h] of [[25,13,6,1],[24,14,2,6],[30,14,2,6],[25,20,2,1],[29,20,2,1]])p(u,v,w,h,'#93a6bd');                           // ferradura
  // tina de água para temperar
  p(8,CHAO-14,20,15,TINTA);p(9,CHAO-13,18,13,'#693936');p(9,CHAO-13,4,13,'#8a4f3c');p(23,CHAO-13,4,13,'#4a2931');
  for(const v of [CHAO-11,CHAO-4]){p(9,v,18,2,'#34435f');p(9,v,18,1,'#7387a3')}
  p(9,CHAO-14,18,2,'#3683b4');p(11,CHAO-14,6,1,'#8fd0ee');
 }
 function luz(c,x,y,r,cor,a){
  const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,cor);q.addColorStop(1,cor+'00');
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
 }

 /* estado: 'pronto' (há material), 'falta' ou 'maximo'. golpe: ms desde que o
    jogador mandou forjar, ou -1. Fora das marteladas a peça só respira. */
 const TOTAL=GOLPES*PASSO+420;
 function cena(cv,{icone,estado='pronto',golpe=-1,t=0,parado=false}){
  const W=cv.width,c=cv.getContext('2d'),p=pincel(c),batendo=golpe>=0&&golpe<TOTAL;
  if(parado)t=1200;
  c.imageSmoothingEnabled=false;
  const forca=batendo?1.25:estado==='falta'?.55:1,cx=R(W>=104?W/2+3:W-30),topo=CHAO-20;
  parede(c,W);
  fornalha(c,2,t,forca);
  if(W>=112)bancada(c,W-36);
  luz(c,18,32,46,'#ff7a2c',(.42+.05*sin(t*.013))*forca);
  c.fillStyle='#03060c88';c.fillRect(cx-15,CHAO+1,32,2);
  bigorna(pincel(c,cx,CHAO+1));
  if(estado==='maximo')luz(c,cx,topo-10,24,'#ffd45a',.34+.08*sin(t*.004));
  else if(estado==='pronto'||batendo)luz(c,cx,topo-6,22,'#ff8a33',.36+.08*sin(t*.006));
  martelo(p,cx+19,CHAO,batendo?'':'encostado');

  const n=batendo?Math.min(GOLPES-1,Math.floor(golpe/PASSO)):0,k=batendo?(golpe-n*PASSO)/PASSO:0;
  const bate=batendo&&golpe<GOLPES*PASSO,soco=bate&&k>.45&&k<.7?1:0;
  const flutua=batendo||parado?0:R(sin(t*.0026)*1.2)-1;
  c.save();
  if(estado==='falta'&&!batendo)c.filter='saturate(.35) brightness(.6)';
  g.VigilIcons?.paint(c,icone,cx-12,topo-24+soco+flutua,1);
  c.restore();
  if(bate){
   if(k<.45)martelo(p,cx+6,topo-3,'alto');else martelo(p,cx+1,topo-12,'baixo');
   if(k>=.45)faiscas(p,cx,topo-12,(k-.45)/.55,9,1);
  }else if(batendo){
   const f=(golpe-GOLPES*PASSO)/420;                         // clarão e chuva de faíscas no fim
   c.globalAlpha=1-f;luz(c,cx,topo-12,34,'#ffe9a8',.9);c.globalAlpha=1;
   faiscas(p,cx,topo-12,f,17,1.5);
  }else if(estado==='maximo')for(let i=0;i<6;i++){
   const f=(t*.0006+i/6)%1,a=i*2.4;
   if(f<.8){const u=R(cx+sin(a)*17),v=R(topo-4-f*24),m=f>.25&&f<.55?1:0;p(u,v,1,1,'#fff4bb');if(m){p(u-1,v,3,1,'#ffc862');p(u,v-1,1,3,'#ffc862');p(u,v,1,1,'#fff4bb')}}
  }
 }
 g.ForgeView=Object.freeze({ALT,TOTAL,PASSO,GOLPES,CORPO,bigorna,martelo,faiscas,cena,pincel});
})(typeof globalThis!=='undefined'?globalThis:window);
