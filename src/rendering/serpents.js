/* Serpentes desenhadas ao vivo: o corpo é um cano de escamas que segue qualquer curva e a cabeça vem
   pronta de assets/bosses/medusa/serpes.png (16 direções, 3 aberturas de boca, 3 peles). As últimas linhas
   da folha têm as pontas de cauda e de língua.
   Usado pela cauda da Quimera, pelo cabelo e pelas cobras gigantes da Medusa. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,ceil:C,min,max,sin,cos,hypot,atan2,sqrt,PI}=Math,LADO=64;
 const PELES={
  verde:{y:0,cs:['#08242a','#0f4644','#1b7460','#38a677','#7fd68c','#d2f7a8'],barriga:['#7c6a3a','#c2ae62','#efe0a0']},
  noite:{y:3,cs:['#0d0a24','#1f1c4a','#36377c','#565cae','#8b96d8','#d6e2ff'],barriga:['#5a3a68','#a07aa8','#e6c8e0']},
  lingua:{y:0,lisa:true,cs:['#3c0814','#6a0f22','#a01c34','#d63a4a','#ff6a6a','#ffb0a8'],barriga:['#6a0f22','#a01c34','#d63a4a']},
  // As duas da abertura do capítulo: contra a luz do eclipse, com a cabeça escurecida no mesmo tom.
  sombra:{y:0,veu:'rgba(6,10,38,.46)',cs:['#04101c','#08242e','#0e443f','#1d6a55','#3c9169','#8fcf93'],barriga:['#4a4038','#857650','#c4b27a']},
  marmore:{y:6,veu:'rgba(24,14,58,.38)',cs:['#151028','#2a2345','#403860','#5f5580','#8a80a4','#c0b2c4'],barriga:['#4c4366','#736989','#a197ab']},
  // Cauda da Medusa nas duas fases: losango de ouro e, sem a máscara, de sangue.
  cauda:{y:0,cs:['#06191f','#0a3439','#115a56','#1f8468','#46b07c','#93dc93'],barriga:['#8e6250','#cba277','#efd6a4'],sela:['#2c1410','#653414','#a5661d','#dc9d36','#fbcf6a','#fff4bc']},
  alva:{y:0,cs:['#2a2140','#64587c','#9f95b2','#cfc7d4','#f1ecec','#ffffff'],barriga:['#6f6188','#a99cb8','#d9d0dc'],sela:['#22040e','#4c0a1a','#7a1224','#a81c2e','#cb2c38','#e8504c']},
  pedra:{y:6,cs:['#1c1626','#3a2f45','#5f5063','#8a7580','#b8a59a','#efe2c8'],barriga:['#6b5b6b','#a08f92','#d8c8b8']},
 };
 const cor32=h=>{const v=parseInt(h.slice(1),16);return (255<<24|(v&255)<<16|(v&0xff00)|v>>16)>>>0},TINTA=cor32('#130f1c');
 for(const k in PELES){PELES[k].t=PELES[k].cs.map(cor32);PELES[k].b=PELES[k].barriga.map(cor32);PELES[k].s=PELES[k].sela?.map(cor32)}
 let folha=null,tela=null,lapis=null,dados=null,buf=null,pintados=null,TL=0,TA=0;
 const img=()=>{if(typeof Image==='undefined')return null;folha??=Object.assign(new Image(),{src:'assets/bosses/medusa/serpes.png'});return folha.complete&&folha.naturalWidth?folha:null};
 const veladas={};
 function velada(im,cor){
  if(veladas[cor])return veladas[cor];const a=document.createElement('canvas');a.width=im.naturalWidth;a.height=im.naturalHeight;const k=a.getContext('2d');
  k.drawImage(im,0,0);k.globalCompositeOperation='source-atop';k.fillStyle=cor;k.fillRect(0,0,a.width,a.height);return veladas[cor]=a;
 }
 img();
 function limpa(w,h){
  if(typeof document==='undefined'||!(w>0&&h>0)||w>1400||h>1000)return false;
  if(w>TL||h>TA){TL=max(TL,C(w/32)*32);TA=max(TA,C(h/32)*32);tela??=document.createElement('canvas');tela.width=TL;tela.height=TA;lapis=tela.getContext('2d');dados=lapis.createImageData(TL,TA);buf=new Uint32Array(dados.data.buffer);pintados=new Int32Array(TL*TA)}
  for(let y=0;y<h;y++)buf.fill(0,y*TL,y*TL+w);return true;
 }
 /* P = [[x,y,raio]…] em unidades do mapa, da raiz para a cabeça. Cada pixel cobre `px` unidades. */
 function corpo(c,P,{pele='verde',cresce=0,alfa=1,contorno=TINTA,emenda=0,px=2,brilho=0}={}){
  let a=1e9,b=1e9,d=-1e9,e=-1e9;for(const [x,y,r] of P){a=min(a,x-r);d=max(d,x+r);b=min(b,y-r);e=max(e,y+r)}
  const x0=F(a/px)-2,y0=F(b/px)-2,w=C(d/px)-x0+3,h=C(e/px)-y0+3,q=PELES[pele];if(!limpa(w,h))return;let s=cresce/px,fase=s/24,np=0;
  for(let i=1;i<P.length;i++){
   const [ax,ay,ar]=P[i-1],[bx,by,br]=P[i],l=hypot(bx-ax,by-ay)/px;if(l<.01)continue;const tx=(bx-ax)/px/l,ty=(by-ay)/px/l,n=C(l/.5),df=l/(((ar+br)/2/px+1.4)*2.15),hh=hypot(.41*tx,.91);
   for(let j=0;j<n;j++){
    const k=j/n,X=(ax+(bx-ax)*k)/px-x0,Y=(ay+(by-ay)*k)/px-y0,r=(ar+(br-ar)*k)/px,z=s+l*k,faixa=(z%13+13)%13<3.2;
    for(let o=-r;o<=r;o+=.6){
     const x=R(X-ty*o),y=R(Y+tx*o);if(x<1||y<1||x>=w-1||y>=h-1)continue;const v=o/(r+.3),lu=ty*v*.5-tx*v*.7+sqrt(1-v*v)*.5,risco=((z+(F(v*3+9)%2)*1.6)%3.2+3.2)%3.2<.8;
     // A barriga fica do lado de baixo da curva.
     const baixo=tx>=0?v:-v,id=y*TL+x;let cs=q.t,d=0;if(!buf[id])pintados[np++]=id;
     // Losango no lombo, que fica para cima quando o corpo está deitado.
     if(q.s){const f=fase+df*k,lat=(-v*.91-sqrt(1-v*v)*.41*tx)/hh,p=A(((f%1)+1)%1-.5)*2.1+A(lat)*1.3;if(p<.3)d=-2;else if(p<.64)cs=q.s;else if(p<.8)d=-1.6}
     else if(q.lisa&&v>-.66&&v<-.3&&((z-brilho)%17+17)%17<9)d=1.7;
     buf[id]=baixo>(q.s?.95:.56)?q.b[max(0,min(2,F(1.1+lu*1.6)))]:cs[max(0,min(5,F(2.2+d+lu*3.3-(q.lisa?A(v)<.16?1:0:(risco?.7:0)+(faixa&&!q.s&&v>-.6&&v<.6?1.8:0)))))];
    }
   }
   s+=l;fase+=df;
  }
  // Ponta que continua em outro pedaço (emenda: 1 começo, 2 fim) fica sem linha de contorno.
  const n=P.length,corte=[[P[0],P[1],1],[P[n-1],P[n-2],2]].filter(q=>emenda&q[2]).map(([a,b])=>[a[0]/px-x0,a[1]/px-y0,b[0]-a[0],b[1]-a[1]]);
  const fora=28/px;for(let i=0;i<np;i++)for(const k of [pintados[i]-1,pintados[i]+1,pintados[i]-TL,pintados[i]+TL]){if(buf[k])continue;if(corte.length){const y=F(k/TL),x=k-y*TL;if(corte.some(q=>(x-q[0])*q[2]+(y-q[1])*q[3]<=0&&hypot(x-q[0],y-q[1])<fora))continue}buf[k]=contorno}
  lapis.putImageData(dados,0,0,0,0,w,h);c.save();c.globalAlpha*=alfa;c.imageSmoothingEnabled=false;c.drawImage(tela,0,0,w,h,x0*px,y0*px,w*px,h*px);c.restore();
 }
 /* Cabeça na ponta. boca: 0 fechada, 1 com a língua de fora, 2 dando o bote. */
 function cabeca(c,x,y,ang,{boca=0,pele='verde',esc=2,alfa=1}={}){
  // As gigantes têm folha própria, para o pixel ter o mesmo tamanho do resto do jogo.
  let im=img();if(!im)return;if(PELES[pele].veu)im=velada(im,PELES[pele].veu);const i=((R(ang/(PI/8))%16)+16)%16,l=LADO*esc;
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alfa;c.drawImage(im,i*LADO,(PELES[pele].y+boca)*LADO,LADO,LADO,R(x/2)*2-l/2,R(y/2)*2-l/2,l,l);c.restore();
 }
 /* Ponta de cauda ou de língua, colada no fim do corpo: guizo, ferrao, lingua0 (fechada) e lingua1 (aberta). */
 const PONTAS={guizo:9,ferrao:10,lingua0:11,lingua1:12};
 function ponta(c,tipo,x,y,ang,{esc=2,alfa=1}={}){
  const im=img();if(!im)return;const i=((R(ang/(PI/8))%16)+16)%16,l=LADO*esc;
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alfa;c.drawImage(im,i*LADO,PONTAS[tipo]*LADO,LADO,LADO,x-l/2,y-l/2,l,l);c.restore();
 }
 /* Curva com `n` pontos a partir de uma função f(u) -> [x,y,raio]. */
 const curva=(f,n=22,ate=1)=>{const l=[];for(let i=0;i<=n;i++)l.push(f(i/n*ate));return l};
 function inteira(c,P,o={}){const n=P.length,a=P[n-1],b=P[max(0,n-3)];corpo(c,P,o);cabeca(c,a[0],a[1],o.ang??atan2(a[1]-b[1],a[0]-b[0]),o)}
 g.MXSerpe={PELES,PONTAS,corpo,cabeca,ponta,curva,inteira};
})(globalThis);
