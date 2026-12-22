/* Abertura do capítulo VI: a tempestade, o navio e as três cabeças que sobem do mar.
   A arte vem solta de scripts/build-travessia-navio.cjs; aqui ela ganha movimento. */
(function(g){
'use strict';
const {sin,cos,PI,abs,hypot,min,max,round:R,floor:F,ceil,exp}=Math,W=704,HOR=246;
const u01=v=>v<0?0:v>1?1:v,suave=v=>{v=u01(v);return v*v*(3-2*v)},salta=v=>{v=u01(v);return 1+1.9*(v-1)**3+.9*(v-1)**2};
const DIR='assets/crossings/6-',arte={};
function imagem(n){if(!arte[n]){arte[n]=new Image();arte[n].src=DIR+n+'.png'}return arte[n]}
const pronta=im=>im.complete&&im.naturalWidth>0;
/* x,y = canto do quadro; agua = linha d'água; sobe = [começo, fim]; ruge = quando abre a boca. */
const CABECAS=Object.freeze([
 {n:'rei',x:426,y:14,w:220,h:272,agua:259,sobe:[1.5,2.75],ruge:[2.85,4.15],olhos:[[94,90],[126,90]],vai:5,pe:[118,34]},
 {n:'esquerda',x:268,y:84,w:196,h:190,agua:264,sobe:[.35,1.4],ruge:[1.35,2.05],olhos:[[118,55]],vai:8,pe:[58,30]},
 {n:'direita',x:534,y:96,w:196,h:190,agua:265,sobe:[.8,1.85],ruge:[1.95,2.65],olhos:[[79,59]],vai:-8,pe:[134,30]}
]);
/* Cada raio: quando cai, de onde, até onde, força. Depois da abertura a tempestade se repete. */
const RAIOS=Object.freeze([{t:.42,x:196,u:232,f:.75},{t:1.62,x:668,u:640,f:.8},{t:2.86,x:470,u:566,f:1},{t:4.35,x:312,u:262,f:.7},{t:5.5,x:640,u:688,f:.8}]);
const CICLO=6.4,DURA=.62;
function sorteio(n){n>>>=0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
/* Quebra o traço ao meio várias vezes: é isso que dá o recorte de raio, e não um zigue-zague. */
function quebra(r,p,forca){
 for(let e=forca;e>1.1;e*=.53){const q=[p[0]];for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],l=hypot(c-a,d-b)||1,k=(r()-.5)*2*e;q.push([(a+c)/2-(d-b)/l*k,(b+d)/2+(c-a)/l*k*.45],p[i])}p=q}
 return p;
}
const telas=new Map();
function raioPronto(i){
 if(telas.has(i))return telas.get(i);
 const b=RAIOS[i],r=sorteio(977+i*7919),el=document.createElement('canvas');el.width=240;el.height=HOR+4;
 const c=el.getContext('2d'),ox=120-(b.x+b.u)/2,ramos=[];
 const tronco=quebra(r,[[b.x+ox,-6],[b.x+ox+(b.u-b.x)*.35+(r()-.5)*30,HOR*.42],[b.u+ox,HOR+1]],26);
 ramos.push([tronco,3.4]);
 for(let k=0;k<7;k++){
  const at=F(tronco.length*(.12+k*.11+r()*.05)),[x,y]=tronco[min(at,tronco.length-1)],lado=k%2?1:-1,l=(26+r()*52)*(1-k*.07);
  const p=quebra(r,[[x,y],[x+lado*l*.55,y+l*.4],[x+lado*l*(.8+r()*.3),y+l*(.95+r()*.35)]],l*.2);ramos.push([p,1.5-k*.08]);
  if(k<4){const [a,d]=p[F(p.length*.55)];ramos.push([quebra(r,[[a,d],[a+lado*l*.1,d+l*.3],[a-lado*l*.12,d+l*.55]],l*.13),.9])}
 }
 const traco=(p,w,cor,a,afina)=>{c.fillStyle=cor;c.globalAlpha=a;for(let q=1;q<p.length;q++){const [x,y]=p[q-1],[u,v]=p[q],n=ceil(max(1,abs(u-x),abs(v-y))),k=max(1,R(w*(afina?1-q/p.length*.65:1)));for(let j=0;j<n;j++)c.fillRect(R(x+(u-x)*j/n-k/2),R(y+(v-y)*j/n-k/2),k,k)}};
 for(const [w,cor,a] of [[15,'#2f7fd0',.012],[9,'#58b6f0',.035],[5,'#8fe2ff',.12]])for(const [p,k] of ramos)traco(p,w*(k/2.6)**.6,cor,a);
 for(const [p,k] of ramos)traco(p,k+1.6,'#a9ecff',.85,true);
 for(const [p,k] of ramos)traco(p,k*.75,'#ffffff',1,true);
 telas.set(i,el);return el;
}
/* Força do clarão: o risco desce, acende, falha uma vez e apaga devagar. */
function pulso(i,t){
 const q=(t%CICLO+CICLO)%CICLO-RAIOS[i].t;if(q<0||q>DURA)return null;
 const luz=q<.07?q/.07*.35:q<.13?1:q<.19?.42:q<.26?.85:.85*(1-(q-.26)/(DURA-.26))**1.7;
 return {desce:u01(q/.07),luz:luz*RAIOS[i].f};
}
function tempestade(t,parado){
 const lista=[];let luz=0;if(parado)return {lista,luz};
 for(let i=0;i<RAIOS.length;i++){const p=pulso(i,t);if(p){lista.push({i,...p});luz=max(luz,p.luz)}}
 return {lista,luz};
}
/* Desenha linha por linha: a base fica presa na água e o alto balança. */
function onda(c,im,sx,sy,w,h,x,y,corte,desvio){
 const n=min(h,corte-y);
 for(let j=max(0,-y);j<n;){
  const d=R(desvio(1-j/h));let k=j+1;while(k<n&&R(desvio(1-k/h))===d)k++;
  c.drawImage(im,sx,sy+j,w,k-j,x+d,y+j,w,k-j);j=k;
 }
}
const caixa=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),max(1,R(w)),max(1,R(h)))};
function espuma(c,x,y,l,t,forca){
 // Anel de espuma e gotas em arco enquanto o pescoço rompe a água.
 for(let i=0;i<26;i++){const k=(t*.42+i*.271)%1,a=i*2.4,d=l*(.72+k*.62);c.globalAlpha=(1-k)*.8;caixa(c,x+cos(a)*d-3,y+sin(a)*d*.16+1,4+(i%4)*2,1,i%3?'#cdf5e8':'#7cc4bb')}
 if(forca>0)for(let i=0;i<44;i++){
  const k=(t*1.25+i*.137)%1,a=(i*.618%1-.5)*2,v=34+(i*37%50),px=x+a*l*(.7+k*1.1),py=y-(v*k*2.1-v*2.3*k*k)*forca;if(py>y+2)continue;
  c.globalAlpha=(1-k*.7)*forca;caixa(c,px,py,i%5?2:3,i%3?3:5,i%4?'#d8fff2':'#8fd8d2');
 }
 c.globalAlpha=1;
}
/* Fundo: clarão por dentro das nuvens perto do raio, e o próprio raio. */
function ceu(c,t,parado){
 const {lista}=tempestade(t,parado),nuvem=imagem('clarao');
 for(const {i,desce,luz} of lista){
  const b=RAIOS[i],m=(b.x+b.u)/2;
  if(pronta(nuvem))for(let x=0;x<W;x+=16){const a=luz*(.22+.78*exp(-(((x+8-m)/150)**2)));if(a>.02){c.globalAlpha=min(1,a);c.drawImage(nuvem,x,0,16,HOR,x,0,16,HOR)}}
  const el=raioPronto(i),h=ceil(el.height*desce);c.globalAlpha=min(1,.25+luz*1.1);c.drawImage(el,0,0,240,h,R(m-120),0,240,h);
 }
 c.globalAlpha=1;
}
function boca(m,t){
 const [a,b]=m.ruge;if(t<a)return t>m.sobe[1]-.35?1:0;if(t<b)return t<a+.12||t>b-.14?1:2;
 return sin(t*1.15+m.x)>.86?1:0;
}
function subida(m,t,parado){if(parado)return 0;const k=salta((t-m.sobe[0])/(m.sobe[1]-m.sobe[0]));return R((m.agua-m.y+8)*(1-k))}
function cena(c,t,glow,parado){
 const tp=parado?5:t,{lista,luz}=tempestade(t,parado);
 // Trilha do raio no mar.
 for(const {i,luz:l} of lista){const x=RAIOS[i].u;for(let j=0;j<16;j++){c.globalAlpha=l*(1-j/16)*.8;const w=5+j*3+sin(t*30+j*2)*5;caixa(c,x-w/2+sin(j*1.7+t*9)*4,HOR+1+j*3,w,1,'#e6fdff')}}
 c.globalAlpha=1;
 for(const m of CABECAS){
  const im=imagem('hidra-'+m.n);if(!parado&&t<m.sobe[0]-.25)continue;
  const dy=subida(m,t,parado),bi=boca(m,tp),rosna=bi===2?R(sin(t*46)):0,sobe=parado?0:u01(1-(t-m.sobe[1])/.5)*u01((t-m.sobe[0]+.25)/.3);
  const desvio=k=>k<=0?0:m.vai*sin(tp*1.05+m.x*.01-k*1.9)*k**1.25+(k>.45?rosna:0);
  if(pronta(im)){
   onda(c,im,bi*m.w,0,m.w,m.h,m.x,m.y+dy,m.agua,desvio);
   if(luz>.03){c.globalAlpha=min(1,luz);onda(c,im,bi*m.w,m.h,m.w,m.h,m.x,m.y+dy,m.agua,desvio);c.globalAlpha=1}
  }
  // Olhos acesos assim que saem da água.
  const brasa=.75+.25*sin(t*3+m.x)+(bi===2?.35:0);
  for(const [x,y] of m.olhos){const k=1-y/m.h,X=m.x+x+R(desvio(k)),Y=m.y+y+dy;if(Y<m.agua-6)glow(X,Y,(m.n==='rei'?15:13)*brasa,'#ffc23dc8')}
  // Água escorrendo do queixo e das escamas depois de emergir.
  if(!parado){const seca=u01(1-(t-m.sobe[1])/2.6);if(seca>0&&t>m.sobe[0]+.3)for(let i=0;i<34;i++){const q=(t*1.5+i*.293)%1,x=m.x+m.w*(.2+.6*((i*.618)%1)),y=m.y+dy+m.h*.3+(i*29%60)+q*q*120;if(y>m.agua)continue;c.globalAlpha=seca*(1-q*.5);caixa(c,x,y,1,3+q*5,'#bdf3ea')}c.globalAlpha=1}
  espuma(c,m.x+m.pe[0],m.agua,m.pe[1],t,sobe);
 }
 // O navio joga nas ondas; quando o rei ruge, ele empina.
 const casco=imagem('navio'),susto=parado?0:u01((t-2.8)/.3)*u01(1-(t-4)/.8),by=130+R(sin(tp*1.35)*1.7-susto*2),giro=k=>k*(sin(tp*.95)*3.2+susto*5);
 if(pronta(casco)){
  onda(c,casco,0,0,200,160,366,by,by+160,k=>giro(k-.1));
  if(luz>.05){c.globalAlpha=luz*.35;c.globalCompositeOperation='lighter';onda(c,casco,0,0,200,160,366,by,by+160,k=>giro(k-.1));c.globalCompositeOperation='source-over';c.globalAlpha=1}
 }
 glow(544,by+92,20+3*sin(t*7),'#ffb04a80');glow(520,by+114,15,'#ff9d3a5c');
 for(let j=0;j<46;j++){const k=(t*.5+j*.317)%1,x=406+j*53%136;c.globalAlpha=sin(k*PI)*.85;caixa(c,x-k*14,by+142+j%5,3+j%6,1,j%4?'#e6fff4':'#8fd2c8')}
 c.globalAlpha=1;
 // Bruma baixa encobre o pé das cabeças.
 for(let j=0;j<20;j++){const x=(j*97+t*(6+j%3*4))%760-40,y=HOR+8+j*5%22;c.globalAlpha=.1+.05*sin(t+j);caixa(c,x,y,60+j*13%50,2,'#a9ddd2')}
 c.globalAlpha=1;
}
/* Tremor curto no rugido do rei. */
function tremor(t,parado){if(parado||t<2.86||t>3.7)return 0;const k=1-(t-2.86)/.84;return R(sin(t*58)*2.4*k)}
g.MXTravessiaNavio=Object.freeze({CABECAS,RAIOS,ceu,cena,tremor,tempestade,preparar(){for(const n of ['clarao','navio',...CABECAS.map(m=>'hidra-'+m.n)])imagem(n)}});
})(window);
