/* Abertura do capítulo VII: a górgona de pedra que é a fachada do coliseu dorme diante do eclipse.
   O cabelo vira cobra, os olhos abrem, a boca se abre em portão, e a revoada que passava cai no mar
   petrificada. A arte vem solta de scripts/build-travessia-arena.cjs; as cobras são as do chefe (MXSerpe). */
(function(g){
'use strict';
const {sin,cos,PI,abs,hypot,min,max,round:R,floor:F,atan2}=Math;
const u01=v=>v<0?0:v>1?1:v,suave=v=>{v=u01(v);return v*v*(3-2*v)},mist=(a,b,k)=>a+(b-a)*k;
const sorte=(x,y=0)=>{const n=sin(x*127.1+y*311.7)*43758.5453;return n-F(n)};
const GW=132,GH=140,CX=520,CY=184,GX=CX-66,GY=CY-70,MAR=252;
/* Instantes da cena, em segundos. */
const T=Object.freeze({racha:1.05,viva:1.25,solta:2.35,abre:2.45,varre:2.95,fim:3.75});
const OLHOS=[[CX-20,CY-6],[CX+20,CY-6]];

let folha=null;
function imagem(){if(!folha){folha=new Image();folha.src='assets/crossings/7-gorgona.png'}return folha}
const caixa=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),max(1,R(w)),max(1,R(h)))};
/* Cabelo: raiz em volta da testa, ângulo de saída, comprimento, curva e grossura. As de trás abrem o
   leque contra o eclipse; as da frente nascem no diadema e caem por cima da muralha. */
const FIOS=Object.freeze([
 ...[[-3.02,70,.8],[-2.7,84,-.8],[-2.38,82,.8],[-2.06,88,-.8],[-1.74,80,.7],[-1.4,80,-.7],[-1.08,88,.8],[-.76,82,-.8],[-.44,84,.8],[-.12,70,-.8]].map(([a,l,q],i)=>({a,l,q,r:7.6,x:CX+cos(a)*38,y:CY-34+sin(a)*24,i,atras:true})),
 ...[[-2.7,52,-1.35,-24,-50],[-.44,52,1.35,24,-50],[-2.25,46,-1.6,-10,-58],[-.9,46,1.6,10,-58],[-3.2,60,-1.15,-42,-34],[.06,60,1.15,42,-34]].map(([a,l,q,x,y],i)=>({a,l,q,r:6.2,x:CX+x,y:CY+y,i:i+10,atras:false}))
]);
/* Curva do fio, em unidades dobradas: cada ponto do corpo cobre um pixel desta tela. */
function fio(f,t,vida){
 const n=20,P=[];let x=f.x,y=f.y,a=f.a;const passo=f.l/n;
 for(let i=0;i<=n;i++){
  const u=i/n;P.push([x*2,y*2,mist(f.r,f.atras?4.6:4,u)*2]);
  const mexe=vida*(sin(t*2.1+f.i*1.7-u*4.2)*.1+sin(t*3.7+f.i*2.9-u*7)*.05)*u;
  a+=f.q*(sin(u*PI*(f.atras?1.7:1)+.3))*.17+mexe*1.5;x+=cos(a)*passo;y+=sin(a)*passo;
 }
 return P;
}
function cobra(c,f,t,parado){
 const S=g.MXSerpe;if(!S)return;
 const vida=parado?1:suave((t-T.viva-f.i*.03)/1),P=fio(f,t,vida),n=P.length,k=parado?n:F(u01((t-T.viva-(f.i%5)*.09)/.8)*(n+2)),op={cresce:0};
 if(k<=1)S.corpo(c,P,{pele:'marmore'});else if(k>=n)S.corpo(c,P,{pele:'sombra'});
 else{S.corpo(c,P.slice(k-1),{pele:'marmore'});S.corpo(c,P.slice(0,k+1),{pele:'sombra'})}
 const [x,y]=P[n-1],[u,v]=P[n-3],viva=k>=n,bote=viva&&!parado&&(t>T.abre&&t<T.abre+.7||sin(t*1.7+f.i*2.4)>.9);
 S.cabeca(c,x,y,atan2(y-v,x-u),{...op,pele:viva?'sombra':'marmore',boca:bote?2:viva&&sin(t*2.6+f.i*1.3)>.55?1:0,esc:f.atras?2:1.5});
 // A casca de pedra solta lascas por onde a cor passa.
 if(k>1&&k<n+2)for(let q=0;q<4;q++){const w=(t*3+q*.27+f.i*.13)%1,[a,b]=P[min(n-1,k)];caixa(c,a+(sorte(q,f.i)-.5)*26,b+w*w*70,4,q%2?4:2,q%2?'#c0b2c4':'#5f5580')}
}
const tremida=(t,parado)=>!parado&&t>T.racha&&t<T.solta?(F(t*24)%2?1:-1):0,aberta=(t,parado)=>parado||t>T.abre;
function cabelo(c,t,parado,atras){c.save();c.translate(tremida(t,parado),0);c.scale(.5,.5);for(const f of FIOS)if(f.atras===atras)cobra(c,f,t,parado);c.restore()}
/* O rosto, na frente da muralha: a folha tem os dois estados lado a lado. */
function rosto(c,t,glow,parado){
 const im=imagem(),viva=aberta(t,parado),p=!viva?0:parado?1:u01((t-T.abre)/.15);
 c.save();c.translate(tremida(t,parado),0);
 if(im.complete&&im.naturalWidth){
  c.drawImage(im,0,0,GW,GH,GX,GY,GW,GH);
  if(viva){c.globalAlpha=parado?1:u01((t-T.abre)/.12);c.drawImage(im,GW,0,GW,GH,GX,GY,GW,GH);c.globalAlpha=1}
 }
 c.restore();cabelo(c,t,parado,false);
 // Poeira caindo do rosto enquanto a pedra racha.
 if(!parado&&t>T.racha&&t<T.fim)for(let i=0;i<34;i++){const k=(t*.9+i*.173)%1,x=CX+(sorte(i,3)-.5)*96,y=CY-52+sorte(i,7)*70+k*k*70;c.globalAlpha=(1-k)*u01((T.fim-t)*2);caixa(c,x,y,i%3?1:2,i%3?2:3,i%2?'#c0b2c4':'#5f5580')}
 c.globalAlpha=1;
 if(!viva)return;
 const pisca=.85+.15*sin(t*5)+(parado?0:max(0,1-(t-T.abre)/.5)*1.1);for(const [x,y] of OLHOS)glow(x,y,18*p*pisca,'#c06bffd8');
 // O clarão que sai do portão lambe a escada e a água.
 glow(CX,CY+50,(40+4*sin(t*3.1))*p,'#a45cf0a0');
 for(let i=0;i<9;i++){const k=(t*.5+i*.111)%1;c.globalAlpha=(1-k)*.8*p;caixa(c,CX+(sorte(i,5)-.5)*34,CY+62-k*46,1,2,i%3?'#d9a8ff':'#fbeeff')}c.globalAlpha=1;
}
/* A revoada: cada ave vira pedra quando o olhar passa por ela e cai no mar. */
const AVES=Object.freeze(Array.from({length:9},(_,i)=>({x:(i%2?-1:1)*F((i+1)/2)*15-F((i+1)/2)*4,y:F((i+1)/2)*8+(i%3)*2,hora:T.varre+.12+i*.055,fase:i*.8})));
const ondeVoa=t=>[232+t*58,92-t*7+sin(t*1.7)*4];
function ave(c,x,y,asa,pedra){
 const a=pedra?'#c0b2c4':'#0b0817',b=pedra?'#5f5580':'#2a2345';
 for(const s of [-1,1])for(let i=0;i<8;i++){const v=y-asa*(i<4?i*1.05:4.2-(i-4)*.35)+(i>4?(i-4)*.5:0);caixa(c,x+s*(1+i),v,1,i<4?3:i<7?2:1,i%3===2?b:a)}
 caixa(c,x-1,y-1,3,5,a);caixa(c,x,y-3,2,2,a);if(pedra)caixa(c,x-1,y-1,1,4,'#f3e8dc');
}
function revoada(c,t,parado){
 if(parado)return;
 for(const p of AVES){
  const [x0,y0]=ondeVoa(min(t,p.hora)),x=x0+p.x,y=y0+p.y;
  if(t<p.hora){ave(c,x,y,sin(t*9+p.fase),false);continue}
  const q=t-p.hora,fim=MAR+12+(p.fase*7%22),queda=max(0,q-.16),Y=y+queda*queda*300,X=x+queda*16;
  if(Y<fim){ave(c,X,Y,.75,true);if(q<.2)for(let i=0;i<6;i++)caixa(c,x+cos(i*1.05)*(4+q*50),y+sin(i*1.05)*(4+q*50),2,2,i%2?'#e0a6ff':'#fff4ff');continue}
  // Bateu na água: coroa de respingos e um anel que se abre.
  const k=q-.16-Math.sqrt(max(0,(fim-y)/300));if(k>.9)continue;
  const lx=x+16*Math.sqrt(max(0,(fim-y)/300));
  for(let i=0;i<9;i++){const s=(i/8-.5)*2,py=fim-(26-abs(s)*10)*4*u01(k/.55)*(1-u01(k/.55));if(k<.55)caixa(c,lx+s*(5+k*26),py,2,3,i%2?'#ffd9e0':'#c98fd0')}
  c.globalAlpha=1-k/.9;for(const s of [-1,1])caixa(c,lx+s*(4+k*30)-3,fim+1,7,1,'#ffd9e0');caixa(c,lx-3-k*18,fim+3+k*3,6+k*36,1,'#c98fd0');c.globalAlpha=1;
 }
}
/* O olhar: dois fachos em blocos que varrem do céu até a água. */
function olhar(c,t,glow,parado){
 if(parado||t<T.varre||t>T.fim)return;
 const k=suave((t-T.varre)/(T.fim-T.varre)),alvo=[mist(424,250,k),mist(64,282,k*k)],some=u01((T.fim-t)/.18)*u01((t-T.varre)/.08);
 for(const [ox,oy] of OLHOS){
  const dx=alvo[0]-ox,dy=alvo[1]-oy,l=hypot(dx,dy),n=F(l/3);
  for(const [w,cor,a] of [[1,'#8a3fd6',.2],[.6,'#c06bff',.3],[.22,'#fff4ff',.75]]){c.globalAlpha=a*some;for(let i=0;i<=n;i++){const u=i/n,h=(4+u*22)*w;if((i+F(t*30))%7===0&&w<.5)continue;caixa(c,ox+dx*u-2,oy+dy*u-h/2,4,h,cor)}}
 }
 c.globalAlpha=1;glow(alvo[0],alvo[1],26*some,'#d79bffb0');
}
/* Atrás da muralha: o eclipse que respira e o leque de cobras recortado nele. */
function ceu(c,t,parado,glow){
 for(let i=0;i<24;i++){const a=i*PI/12+.065,l=6+9*(.5+.5*sin(t*1.5+i*2.4));for(let j=0;j<l;j+=2){c.globalAlpha=.55*(1-j/l);caixa(c,520+cos(a)*(85+j),106+sin(a)*(85+j),2,2,j<5?'#fff0c8':'#d3a8ff')}}c.globalAlpha=1;
 cabelo(c,t,parado,true);
}
/* Na frente do coliseu: o rosto, os arcos em chamas, a plateia de pé, reflexos, aves e o olhar. */
const TORCIDA=Object.freeze([377,386,398,405,417,425,438,449,460].map((x,i)=>({x,y:R(140+16*Math.sqrt(1-((x-CX)/164)**2)),h:4+i%4,f:i*1.7})));
function cena(c,t,glow,parado){
 for(let i=0;i<9;i++){const x=374+i*37;if(abs(x-CX)<46)continue;glow(x,238+4*cos((x-CX)/60),(13+3*sin(t*(5+i%3)+i*2)),'#f0a04a5c')}
 rosto(c,t,glow,parado);
 // A plateia pula quando os olhos abrem: sombras na beira do muro e luzes nos degraus do outro lado.
 const festa=parado?.35:u01((t-T.abre)/.3)*(t>T.fim+.6?.45:1);
 if(festa>.02)for(const p of TORCIDA){const y=p.y-max(0,sin(t*p.h*1.4+p.f))*4*festa;caixa(c,p.x,y-4,3,6,'#070512');caixa(c,p.x,y-6,2,2,'#070512');caixa(c,p.x+2,y-4,1,3,'#a98ae0');if(sin(t*3+p.f)>.1){caixa(c,p.x-1,y-9,1,5,'#070512');caixa(c,p.x+3,y-9,1,5,'#070512')}}
 for(let i=0;i<34;i++){const x=592+sorte(i,1)*74,y=176+F(sorte(i,2)*6)*7+(x-592)*.24,k=sin(t*(3+sorte(i,4)*4)+i);if(k<.2-festa*.7)continue;caixa(c,x,y-max(0,k)*2*festa,1,2,['#f0b04a','#d9a8ff','#b8323f','#ffe6a0'][i%4])}
 if(aberta(t,parado)){const a=parado?.7:u01((t-T.abre)/.3);for(let j=0;j<26;j++){c.globalAlpha=a*(1-j/26)*.55;const w=16+j*1.1+sin(t*5+j*1.3)*5;caixa(c,CX-w/2+sin(j*1.9+t*3)*4,MAR+8+j*3,w,1,j%3?'#b86cff':'#fbeeff')}c.globalAlpha=1}
 olhar(c,t,glow,parado);revoada(c,t,parado);
 if(!parado){const q=t-T.abre;if(q>0&&q<.3){c.globalAlpha=.34*(1-q/.3);caixa(c,0,0,704,MAR,'#d79bff');c.globalAlpha=1}}
}
/* Na frente de tudo, atrás dos heróis: as rosas que a plateia joga e o vento traz. */
function frente(c,t){
 for(let i=0;i<16;i++){const k=(t*(.09+sorte(i,1)*.06)+sorte(i,2))%1,x=704-(sorte(i,3)*420+k*210)+sin(t*1.6+i)*9,y=k*360-10;c.globalAlpha=min(1,(1-k)*4)*.9;const vira=sin(t*4+i*2)>0;caixa(c,x,y,vira?3:2,vira?2:3,i%3?'#b8323f':'#821d36');caixa(c,x,y,1,1,'#e8705a')}c.globalAlpha=1;
}
/* A pedra racha tremendo e os olhos abrem num tranco. */
function tremor(t,parado){
 if(parado)return 0;if(t>T.racha&&t<T.solta)return R(sin(t*52)*(.6+u01((t-T.racha)/1.3)));
 const q=t-T.abre;return q>0&&q<.6?R(sin(t*60)*3*(1-q/.6)):0;
}
g.MXTravessiaArena=Object.freeze({T,FIOS,AVES,OLHOS,fio,ceu,cena,frente,tremor,preparar(){imagem()}});
})(window);
