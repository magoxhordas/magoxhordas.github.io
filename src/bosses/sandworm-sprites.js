/* Verme Devorador: as peças do corpo. As folhas saem de scripts/build-devorador.cjs e as
   medidas aqui repetem as de lá. O corpo é uma fila de anéis no espaço: cada um escolhe o
   desenho pela direção em que aponta, e os de trás são pintados primeiro. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,atan2,hypot,PI,SQRT1_2:S}=Math;
 const DIR='assets/bosses/sandworm/',imagens={};
 const img=n=>{const im=imagens[n]??=Object.assign(new Image(),{src:DIR+n+'.png'});return im.complete&&im.naturalWidth?im:null};
 for(const n of ['cabeca','aneis','areia','redemoinho'])img(n);
 const GIRO_C=[-.75,-.35,0,.35,.7,1],GIRO_A=[-.85,-.45,0,.45,.85],BOCA=[0,.45,1,1.3];
 const GROSSURA=[[20,64],[17,56],[13,44],[9,32]].reduce((l,[raio,n])=>{l.push({raio:raio*2,n,y:l.length?l.at(-1).y+l.at(-1).n*10:0});return l},[]),CAUDA_Y=GROSSURA.at(-1).y+GROSSURA.at(-1).n*10;
 const AREIA={golaTras:[0,6],gola:[1,6],onda:[2,6],jorro:[3,8],cova:[4,6],poca:[5,6],gota:[6,4]};
 const perto=(l,v)=>l.reduce((m,x,i)=>A(x-v)<A(l[m]-v)?i:m,0);
 /* Direção no mundo (y desce na tela, z sobe) para coluna, giro e espelho da folha. */
 function mira(d){
  const X=d.x,Y=(d.y-d.z)*S,Z=(d.y+d.z)*S,n=hypot(X,Y,Z)||1,vira=X<-1e-6;
  return {col:max(0,min(12,R((atan2(Y,A(X))+PI/2)/(PI/12)))),f:Z/n,vira};
 }
 /* `corte`: linha da areia; nada aparece abaixo dela. */
 function cola(c,im,sx,sy,n,x,y,vira,corte){
  const X=R(x/2)*2,Y=R(y/2)*2-n,h=corte===undefined?n:min(n,F((corte-Y)/2));if(h<=0)return;
  if(!vira)return c.drawImage(im,sx,sy,n,h,X-n,Y,n*2,h*2);
  c.save();c.translate(X,0);c.scale(-1,1);c.drawImage(im,sx,sy,n,h,-n,Y,n*2,h*2);c.restore();
 }
 function cabeca(c,x,y,d,ab,corte){const im=img('cabeca');if(!im)return false;const m=mira(d);cola(c,im,m.col*100,(perto(GIRO_C,m.f)*4+perto(BOCA,ab))*100,100,x,y,m.vira,corte);return true}
 function anel(c,x,y,d,g=0,tipo=0,corte,fechado){const im=img('aneis');if(!im)return false;const m=mira(d);if(fechado)m.f=0;const q=GROSSURA[g];cola(c,im,m.col*q.n,q.y+(tipo*5+perto(GIRO_A,m.f))*q.n,q.n,x,y,m.vira,corte);return true}
 function cauda(c,x,y,d,corte){const im=img('aneis');if(!im)return false;const m=mira(d);cola(c,im,m.col*64,CAUDA_Y+perto(GIRO_A,m.f)*64,64,x,y,m.vira,corte);return true}
 /* Peça de areia de 96x96, com o chão em y=72. */
 function areia(c,nome,q,x,y,esc=1,alfa=1){
  const im=img('areia');if(!im||alfa<=0)return;const [l,n]=AREIA[nome],w=R(96*esc)*2;
  c.save();c.globalAlpha*=alfa;c.imageSmoothingEnabled=false;c.drawImage(im,(nome==='jorro'||nome==='cova'?max(0,min(n-1,F(q))):((F(q)%n)+n)%n)*96,l*96,96,96,R(x/2)*2-w/2,R(y/2)*2-R(144*esc),w,w);c.restore();
 }
 function redemoinho(c,q,x,y,esc=1,alfa=1){const im=img('redemoinho');if(!im||esc<=0)return;const i=((F(q)%8)+8)%8,w=R(232*esc)*2,h=R(168*esc)*2;c.save();c.globalAlpha*=alfa;c.imageSmoothingEnabled=false;c.drawImage(im,(i%4)*232,(i>>2)*168,232,168,R(x)-w/2,R(y)-h/2,w,h);c.restore()}
 /* De trás para a frente. Entre dois anéis vizinhos manda o lado para onde o trecho aponta:
    se ele se afasta de quem olha, o anterior cobre o seguinte. Só a profundidade não basta
    na curva do pescoço, onde o fundo de um anel apareceria aberto. */
 function ordena(l){
  const n=l.length,espera=Array(n).fill(0),solta=Array.from({length:n},()=>[]);
  for(let j=1;j<n;j++){const a=l[j-1],b=l[j];if(b.i-a.i!==1)continue;const f=b.p.y-a.p.y+b.p.z-a.p.z,[x,y]=f<0?[j,j-1]:[j-1,j];solta[x].push(y);espera[y]++}
  const fila=l.map((_,j)=>j),r=[];
  while(fila.length){let m=-1;for(let q=0;q<fila.length;q++)if(!espera[fila[q]]&&(m<0||l[fila[q]].k<l[fila[m]].k))m=q;const [j]=fila.splice(m,1);r.push(l[j]);for(const y of solta[j])espera[y]--}
  for(let j=0;j<n;j++)l[j]=r[j];
 }
 /* nos: do rabo para a cabeça, [{x,y,z,g,tipo}]. A direção de cada anel vem dos vizinhos.
    `fim` põe a cabeça {d,ab} no último nó e `rabo` o ferrão no primeiro. */
 function corpo(c,nos,{fim,rabo,enfeites,solto}={}){
  const l=[],n=nos.length;if(!img('aneis'))return false;
  for(let i=0;i<n;i++){
   const p=nos[i],a=nos[max(0,i-1)],b=nos[min(n-1,i+1)],q=GROSSURA[p.g||0].raio;if(p.z<-q*.9)continue;
   p.d=i===n-1&&fim?fim.d:{x:b.x-a.x,y:b.y-a.y,z:b.z-a.z};
   l.push({p,i,k:p.y+p.z+(i===n-1&&fim?6:0),corte:!solto&&p.z<q*1.3?p.y+q*.52:undefined});
  }
  // O lado aberto de um anel só pode aparecer se o vizinho estiver ali para tampar.
  const lado=(a,b)=>a&&b&&b.i-a.i===1?b.p.y-a.p.y+b.p.z-a.p.z:0;l.forEach((o,j)=>{const f=o.p.d.y+o.p.d.z;o.fechado=f<0?lado(l[j-1],o)>=0:lado(o,l[j+1])<=0});
  ordena(l);c.save();c.imageSmoothingEnabled=false;
  for(const {p,i,corte,fechado} of l){
   if(i===n-1&&fim)cabeca(c,p.x,p.y-p.z,p.d,fim.ab,corte);
   else if(i===0&&rabo)cauda(c,p.x,p.y-p.z,p.d,corte);
   else anel(c,p.x,p.y-p.z,p.d,p.g||0,p.tipo?1:0,corte,fechado);
   enfeites?.(c,p,i);
  }
  c.restore();return true;
 }
 /* Arpão velho cravado na couraça, com o resto da corda. */
 function arpao(c,p,lado,t,s){
  const d=p.d,X=d.x,Y=d.y-d.z,n=hypot(X,Y)||1,ux=-Y/n*lado,uy=X/n*lado,r=GROSSURA[p.g||0].raio,x=p.x+ux*r*.72,y=p.y-p.z+uy*r*.72,dx=ux*.86-X/n*.5,dy=uy*.86-Y/n*.5-.2,q=(k,j,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R((x+dx*k)/2)*2+j,R((y+dy*k)/2)*2,w,h)};
  for(let k=0;k<=38;k+=2)q(k,-3,6,4,'#0b0508');for(let k=0;k<=36;k+=2){q(k,-2,4,2,k<8?'#7d8794':'#6b4326');q(k,-2,2,2,k<8?'#c4ced8':'#a8713f')}
  for(let k=0;k<7;k++){const a=t*.003+s+k*.5;c.fillStyle=k%2?'#c9a46a':'#8a6a3c';c.fillRect(R((x+dx*34+sin(a)*k*.9)/2)*2,R((y+dy*34)/2)*2+k*4,2,4)}
 }
 /* Passagem rasante pela areia (tremor da campanha): x é a cabeça, d o lado para onde ela vai. */
 function passa(c,x,y,d,t){
  const nos=[],f=t*.012;
  for(let i=21;i>=0;i--){const s=i*17,z=i<11?20-(i-3.4)**2*.62+sin(f-i*.5)*3:16-(i-16)**2*1.5+sin(f-i*.5)*3;nos.push({x:x-d*s,y:y+16,z,g:i<12?1:i<17?2:3,tipo:i%4===2})}
  return corpo(c,nos,{fim:{d:{x:d,y:.14,z:-.1+sin(f)*.12},ab:F(t/110)%4===0?.45:1},rabo:true});
 }
 g.SandwormSprites={img,cabeca,anel,cauda,areia,redemoinho,corpo,arpao,passa,GROSSURA,pronto:()=>!!(img('cabeca')&&img('aneis'))};
})(typeof window!=='undefined'?window:globalThis);
