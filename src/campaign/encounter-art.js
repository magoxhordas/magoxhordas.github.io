/* Quem o grupo encontra entre as ondas: Mercador Perdido, Espírito Errante e Fonte Misteriosa.
   Oito quadros parados e oito de quando alguém chega perto (scripts/build-encontros.cjs e build-fonte.cjs). */
(function(g){
'use strict';
const {sin,cos,PI,round:R,floor:F,max}=Math,DIR='assets/objects/',L=64,A=72,PE=66,ESC=1.12;
const POSES=Object.freeze({mercador:['parado','acena'],espirito:['parado','olha']});
const arte=new Map();
function imagem(n){
 if(typeof Image!=='function')return null;
 if(!arte.has(n)){const im=new Image();im.src=DIR+n+'.png';arte.set(n,im)}
 const im=arte.get(n);return im.complete&&im.naturalWidth?im:null;
}
/* Pede os quadros assim que o encontro começa: nada pisca na primeira volta. */
function preparar(quem){if(quem==='fonte')return void imagem('fonte');for(const pose of POSES[quem]||[])for(let i=0;i<8;i++)imagem(quem+'/'+pose+'_'+i)}
const px=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),max(1,R(w)),max(1,R(h)))};
function sombra(c,x,y,l,a){for(const [d,h,k] of [[-3,2,.62],[-1,3,.9],[2,2,.7]]){c.globalAlpha=a;px(c,x-l*k,y+d,l*k*2,h,'#05060f')}c.globalAlpha=1}
function quadro(quem,pose,t,passo){const i=F(t/passo)%8;return imagem(quem+'/'+pose+'_'+i)||imagem(quem+'/parado_0')}
/* Luz que treme como chama: duas ondas que não se repetem juntas. */
const chama=t=>.74+.16*sin(t*.011)+.1*sin(t*.027);
function mercador(c,x,y,t,perto){
 const im=quadro('mercador',perto?'acena':'parado',t,perto?95:135);if(!im)return false;
 const k=chama(t),lx=x+(57-L/2)*ESC,ly=y-(PE-25)*ESC;
 sombra(c,x,y,33,.42);
 // A lanterna pinta o chão e as costas dele de âmbar.
 c.save();c.globalCompositeOperation='lighter';
 for(const [w,h,a] of [[62,13,.07],[44,9,.1],[24,5,.13]]){c.globalAlpha=a*k;px(c,lx-w/2,y-h/2+2,w,h,'#ffae45')}c.restore();
 c.save();c.imageSmoothingEnabled=false;c.drawImage(im,R(x-L/2*ESC),R(y-PE*ESC),R(L*ESC),R(A*ESC));c.restore();
 c.save();c.globalCompositeOperation='lighter';
 const h=c.createRadialGradient(lx,ly,0,lx,ly,30*k);h.addColorStop(0,'rgba(255,205,110,'+(.42*k).toFixed(3)+')');h.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=h;c.fillRect(lx-32,ly-32,64,64);
 for(let i=0;i<5;i++){const q=(t*.0005+i/5)%1;c.globalAlpha=sin(q*PI)*.85;px(c,lx+sin(t*.003+i*2.1)*7,ly-8-q*26,i%2?1:2,i%2?1:2,'#ffd98a')}
 c.restore();
 // Moeda jogada para o alto quando alguém chega.
 if(perto){const q=(t%1500)/1500;if(q<.5){const v=q*2,w=[6,4,2,4][F(t/70)%4];px(c,x-26-w/2,y-66-sin(v*PI)*22,w,6,'#c98a22');px(c,x-26-w/2,y-66-sin(v*PI)*22,max(1,w-2),5,'#ffe08a')}}
 return true;
}
/* Fogos-fátuos: pontas de luz que sobem em S em volta do corpo. */
function fatuos(c,x,y,t,n,cs,alto=74,largo=26){
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<n;i++){
  const q=(t*.00034+i*.381)%1,a=i*2.4+t*.0011,u=x+cos(a)*largo*(1-q*.35),v=y-4-q*alto;
  for(let j=0;j<5;j++){c.globalAlpha=sin(q*PI)*(.8-j*.15);px(c,u-cos(a+q*5)*j*.9,v+j*2.4,max(1,3-j*.6),2,cs[j>2?1:0])}
 }
 c.restore();
}
function espirito(c,x,y,t,perto){
 const im=quadro('espirito',perto?'olha':'parado',t,perto?100:130);if(!im)return false;
 const sobe=8+sin(t*.0021)*4,k=.8+.2*sin(t*.006);
 sombra(c,x,y,20,.2+sin(t*.0021)*-.05);
 // Poça de luz fria e raízes de brilho no chão.
 c.save();c.globalCompositeOperation='lighter';for(const [w,h,a] of [[58,11,.09],[38,7,.13],[20,4,.18]]){c.globalAlpha=a*k*(perto?1.5:1);px(c,x-w/2,y-h/2+1,w,h,'#6d8cff')}c.restore();
 fatuos(c,x,y,t,4,['#c9f7ff','#6a78f0']);
 // Rastro: o quadro anterior fica para trás, mais fraco.
 c.save();c.imageSmoothingEnabled=false;
 const d=sin(t*.0013)*7,l=R(L*ESC),a=R(A*ESC),X=x-L/2*ESC,Y=y-PE*ESC-sobe,ant=imagem('espirito/parado_'+((F(t/130)+6)%8));
 if(ant){c.globalAlpha=.16;c.drawImage(ant,R(X-d),R(Y+4),l,a)}
 c.globalAlpha=.94;c.drawImage(im,R(X+d*.3),R(Y),l,a);c.restore();
 fatuos(c,x,y-6,t+900,3,['#ffffff','#8fd8ff'],66,20);
 return true;
}
/* Fonte Misteriosa: folha única, calma em cima e agitada embaixo. A luz de cada água cai do seu lado. */
/* Mancha oval no chão, linha a linha, com a borda em degraus. */
function mancha(c,x,y,l,a,cor){for(let j=-a;j<=a;j+=2){const w=R(l*Math.sqrt(1-(j/(a+1))**2)/3)*3;px(c,x-w,y+j,w*2,2,cor)}}
const FONTE=Object.freeze({l:88,a:104,pe:98});
function fonte(c,x,y,t,perto){
 const im=imagem('fonte');if(!im)return false;
 const {l,a,pe}=FONTE,k=(perto?1.35:.9)+.14*sin(t*.004);
 c.save();c.globalAlpha=.4;mancha(c,x,y-9,42,13,'#05060f');c.globalCompositeOperation='lighter';
 for(const [s,cor] of [[-1,'#2fc4b0'],[1,'#8a4be0']])for(const [l,a] of [[30,14],[23,10],[16,6]]){c.globalAlpha=.075*k;mancha(c,x+s*30,y-8,l,a,cor)}
 c.restore();
 c.save();c.imageSmoothingEnabled=false;c.drawImage(im,F(t/(perto?70:100))%8*l,perto?a:0,l,a,R(x-l/2),R(y-pe),l,a);c.restore();
 // Gotas de luz sobem de cada água, na cor dela.
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0,n=perto?12:6;i<n;i++){
  const s=i%2?1:-1,q=(t*(perto?.0005:.00032)+i*.381)%1,z=i%3?1:2;
  c.globalAlpha=sin(q*PI)*.85;px(c,x+s*(13+(i*7)%16)+sin(t*.002+i*2.1)*3,y-28-q*(perto?58:40),z,z,s<0?'#8df2d8':'#d6a2fb');
 }
 c.restore();
 return true;
}
g.MXEncontros=Object.freeze({preparar,mercador,espirito,fonte,fatuos});
})(globalThis);
