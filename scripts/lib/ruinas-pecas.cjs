/* Peças das salas com cenário próprio: pedras que cantam, carrancas de empurrar, teatro, encanamento e eco. */
module.exports=K=>{
const {uma,varias,area,sombra,tom,trama,ruido,acaso,olho,marmore,M,lat,silhar,ROCHEDO,LAJEDO,DOURADO,TRONCO0,ROCHA,FOLHA,AZUL,VEU,RUBRO,CANTO,RUNA,SANGUE,R,F,abs,min,max,hypot,sin,cos,PI,Tela}=K;
const NOITE='#04050f',FUNDO='#070919';

/* ── Pedras que cantam ── Menires com rosto. Quatro quadros por pedra: dorme, canta, canta alto, reclama. */
const runa=()=>varias(20,50,68,25,58,(t,n)=>{
 const i=n>>2,q0=n&3,on=q0===1||q0===2,mal=q0===3,cs=mal?RUBRO:CANTO[i],CX=25,B=58,h=[42,44,46,44,42][i],m=[14,13,14.6,13,14][i];sombra(t,CX+2,B+1,20,6);
 t.peca(NOITE,q=>{for(const [w,y,a] of [[19,B-5,7],[16,B-9,5]])area(q,CX-w,y,CX+w,y+a-1,(x,v)=>tom(ROCHEDO,(v===y?5.6:v===y+a-1?1.4:3.4)-(x-CX)/w*1.2,0,x,v))});
 t.peca(NOITE,q=>area(q,CX-18,B-10-h,CX+18,B-9,(x,y)=>{
  const k=(B-9-y)/h,e=x-CX-sin(k*2.4+i)*1.1,larg=m*(1-k*.12)*(k>.76?max(0,1-((k-.76)/.24)**2*.94)**.5:1)+(ruido(y*.3,i*5+(e>0?3:0))-.5)*1.8;if(abs(e)>larg)return null;
  const u=e/larg;let v=4.7-(u+.35)*2.3+(ruido(x*.18+i*7,y*.2)-.5)*1.7+(k>.92?1.2:0)-(k<.1?1:0);if(u>.88&&k<.85)v=4.8;if(acaso(x,y+i*9)>.975)v-=1.4;return tom(LAJEDO,v,0,x,y)}));
 // testa: a runa funda, com a luz saindo de dentro
 const y0=B-h-4;RUNA[i].forEach((l,j)=>[...l].forEach((c,k)=>{if(c==='#')t.caixa(CX-9+k*2,y0+j*2+1,2,2,on||mal?cs[2]:'#05071a')}));
 RUNA[i].forEach((l,j)=>[...l].forEach((c,k)=>{if(c!=='#')return;const x=CX-9+k*2,y=y0+j*2;t.caixa(x,y,2,2,on?(q0===2||abs(k-4)+abs(j-4)<3?'#ffffff':cs[5]):mal?cs[3]:cs[2]);if(!on&&!mal)t.ponto(x,y,cs[3])}));
 // rosto embaixo da runa
 const Y=y0+22,esc='#05071a',cl=LAJEDO[0][6];
 for(const s of [-1,1]){const x=CX+s*6;
  if(mal){t.linha(x-s*-3,Y-3,x-s*2,Y-1,esc,2);t.caixa(x-1,Y+1,3,2,esc);t.ponto(x,Y+1,RUBRO[4])}
  else if(on){t.linha(x-3,Y-3+(s<0?0:-1),x+2,Y-3+(s<0?-1:0),cl);t.caixa(x-2,Y-1,5,q0===2?4:3,esc);t.caixa(x-1,Y-1,3,q0===2?3:2,cs[4]);t.ponto(x,Y,'#ffffff')}
  else{t.linha(x-2,Y,x+2,Y,esc);t.ponto(x-3,Y-1,esc);t.ponto(x+3,Y-1,esc);t.linha(x-2,Y+1,x+2,Y+1,cl)}}
 t.poli([CX-1,Y,CX+2,Y,CX+3,Y+5,CX-2,Y+5],LAJEDO[0][5]);t.caixa(CX-2,Y+5,5,1,esc);
 if(on){const a=q0===2?6:3,b=q0===2?4:5;area(t,CX-b,Y+7,CX+b,Y+7+a,(x,y)=>hypot((x-CX)/(b+.4),(y-Y-7-a/2)/(a/2+.5))>1?null:hypot((x-CX)/(b-.8),(y-Y-7-a/2)/(a/2-.4))>1?esc:cs[y<Y+8+a*.4?3:2])}
 else if(mal){t.traco([CX-6,Y+12,CX-3,Y+9,CX+3,Y+9,CX+6,Y+12],esc,2)}else{t.linha(CX-2,Y+9,CX+2,Y+9,esc,1);t.linha(CX-2,Y+10,CX+2,Y+10,cl)}
 // beira acesa
 if(on||mal)for(let y=B-9-h;y<B-9;y++)for(const s of [-1,1])for(let x=0;x<20;x++)if(t.cheio(CX+s*(20-x),y)&&!t.cheio(CX+s*(21-x),y)){t.ponto(CX+s*(19-x),y,cs[4]);if(trama(CX+x,y)>-.1)t.ponto(CX+s*(18-x),y,cs[3]);break}
 for(let k=0;k<13;k++){const s=k%2?1:-1;t.caixa(CX+s*(8+F(acaso(k,i)*10)),B-9+F(acaso(k,i+4)*5),2,1,FOLHA[2+k%4])}
});

/* ── Pedras teimosas ── Quadros: emburrada, piscando, fazendo força, contente, rindo. */
const bloco=()=>varias(5,40,50,20,42,(t,n)=>{
 const X=4,Y=6,on=n>2;sombra(t,21,41,18,6);
 t.peca(NOITE,q=>{
  area(q,X,Y+15,X+31,Y+35,(x,y)=>{const i=x-X,j=y-Y-15,b=min(i,31-i,20-j);if(b===0&&(i<1||i>30)&&j>18)return null;return tom(ROCHEDO,(j===0?1:b===0?1.4:b===1?(i<16?5.4:2.2):4.1)-i/31*1.3-j*.035+(ruido(x*.25,y*.3)-.5)*1,0,x,y)});
  area(q,X,Y,X+31,Y+14,(x,y)=>{const i=x-X,j=y-Y,b=min(i,31-i,j,14-j);if(b===0&&(i===0||i===31)&&j===0)return null;return tom(LAJEDO,(b===0?(j===0||i===0?6.6:3.2):b===1?5.3:b===3?2.2:5)-i/31*.7+(ruido(x*.2,y*.3+4)-.5)*.8,0,x,y)});
 });
 for(const [x,y] of [[6,3],[25,3],[6,10],[25,10]]){t.caixa(X+x,Y+y,2,2,DOURADO[0][5]);t.ponto(X+x,Y+y,DOURADO[0][7]);t.ponto(X+x+1,Y+y+2,'#0a0c20')}
 olho(t,X+16,Y+7,on?AZUL[4]:'#0a0c20');
 // lascas nas quinas
 for(const [x,y,w] of [[0,24,2],[29,31,3],[1,33,2]])t.caixa(X+x,Y+y,w,2,ROCHEDO[0][2]);
 const e='#080a1c',cl=ROCHEDO[0][6],med=ROCHEDO[0][5],ey=Y+22;
 // sobrancelhas de laje, salientes
 const so=[[0,3],[0,3],[-1,4],[2,0],[2,0]][n];
 for(const s of [-1,1]){const a=X+16+s*11,b=X+16+s*3;t.linha(a,Y+17+so[0],b,Y+17+so[1],e,2);t.linha(a,Y+16+so[0],b,Y+16+so[1],s<0?cl:med,1);t.linha(a,Y+17+so[0],b,Y+17+so[1],s<0?med:ROCHEDO[0][4],1)}
 for(const s of [-1,1]){const x=X+16+s*7-2;
  if(n===1){t.caixa(x,ey+1,5,1,e);continue}
  if(n===4){t.traco([x,ey+2,x+2,ey,x+4,ey+2],e,1);t.traco([x,ey+1,x+2,ey-1,x+4,ey+1],AZUL[4],1);continue}
  t.caixa(x,ey,5,n===2?2:3,e);t.caixa(x+(on?1:s<0?2:1),ey,2,n===2?1:2,on?AZUL[4]:'#cfe2f4');if(on)t.ponto(x+2,ey,'#ffffff')}
 t.poli([X+15,ey+1,X+18,ey+1,X+19,ey+5,X+14,ey+5],med);t.caixa(X+18,ey+2,1,4,ROCHEDO[0][2]);t.caixa(X+14,ey+5,5,1,e);
 if(n<2){t.traco([X+10,Y+32,X+13,Y+30,X+20,Y+30,X+23,Y+32],e,2);t.linha(X+13,Y+32,X+20,Y+32,med)}
 else if(n===2){t.caixa(X+10,Y+29,13,5,e);for(let k=0;k<4;k++)t.caixa(X+11+k*3,Y+30,2,3,'#cfe2f4')}
 else{t.poli([X+9,Y+29,X+24,Y+29,X+21,Y+34,X+12,Y+34],e);t.caixa(X+12,Y+29,9,n===4?2:1,'#cfe2f4')}
});
/* Coluna partida que tranca uma casa. Três restos diferentes. */
const coluna=()=>varias(3,40,60,20,50,(t,n)=>{
 const CX=20,B=50,alto=[37,30,17][n];sombra(t,CX+2,B,17,6);
 t.peca(NOITE,q=>{for(const [m,y,h] of [[15,B-7,8],[13,B-11,5]])area(q,CX-m,y,CX+m,y+h-1,(x,v)=>tom(ROCHEDO,(v===y?6:v===y+h-1?1.3:3.6)-(x-CX)/m*1.2,0,x,v));
  area(q,CX-10,B-11-alto,CX+10,B-11,(x,y)=>{const topo=B-11-alto+ruido(x*.35,n*4+2)*(n===2?6:11)+(n===1?abs(x-CX-4)*.35:n?(CX+8-x)*.35:(x-CX+10)*.3);if(y<topo)return null;const e=(x-CX)/10,s=(B-11-y)%13;return y<topo+2.4?tom(LAJEDO,6.2-e,0,x,y):tom(ROCHEDO,4.7-abs(e+.4)*2.5-(abs(x-CX)%4===3?.8:0)+(s===12?-1.5:s===0?.8:0)+(e>.85?1.8:0),0,x,y)})});
 if(n===2)t.peca(NOITE,q=>q.tubo([[8,B-5,5.4],[24,B-1,5.4]],(x,y,nx,ny,s)=>tom(ROCHEDO,4.2-nx-ny*2+(R(s)%5===0?-1.2:0)+(s>15?1.4:0),0,x,y)));
 for(let k=0;k<12;k++){const x=CX-12+F(acaso(k,n+2)*24);t.caixa(x,B-8+F(acaso(k,n+7)*5),2,1,FOLHA[2+k%4])}
 if(n===1)for(let j=0;j<20;j++){const x=CX-8+sin(j*.4)*1.6;t.caixa(x,B-34+j,2,1,FOLHA[2+j%3]);if(j%4===0)t.caixa(x-2,B-34+j,2,2,FOLHA[4])}
});
/* Sineta de bronze. Quadros do balanço: parada, meio e fundo para cada lado. */
const sineta=()=>varias(5,46,62,23,54,(t,i)=>{
 const CX=23,B=54,g=[0,3.4,7,-3.4,-7][i];sombra(t,CX+1,B+1,14,4);
 t.peca(NOITE,q=>{area(q,CX-13,B-5,CX+13,B,(x,y)=>tom(ROCHEDO,(y===B-5?6:y===B?1.4:3.6)-(x-CX)/11,0,x,y));for(const s of [-1,1]){area(q,CX+s*14-2,B-43,CX+s*14+1,B-4,(x,y)=>TRONCO0[max(1,min(5,(x-CX-s*14<-1?4:x-CX-s*14>0?1:3)-(y%9===0?1:0)))]);q.poli([CX+s*14,B-34,CX+s*5,B-43,CX+s*8,B-43,CX+s*14,B-37],TRONCO0[2])}
  area(q,CX-19,B-48,CX+19,B-44,(x,y)=>TRONCO0[y===B-48?5:y===B-44?1:3-(x>CX+6?1:0)])});
 for(const s of [-1,1])t.caixa(CX+s*14-2,B-42,4,2,DOURADO[0][5]);
 t.peca(NOITE,q=>{q.caixa(CX-1,B-44,3,4,DOURADO[0][4]);for(let j=0;j<21;j++){const k=j/20,m=3.2+k**.6*4+(k>.75?(k-.75)*13:0),dx=g*k,sobe=abs(g)*.12*k;for(let u=-R(m);u<=R(m);u++)q.caixa(CX+u+dx,B-41+j-sobe-u*g*.035,g&&u<m-1?2:1,g&&j<20?2:1,lat(5.6-(u/m+.4)*2.5-(j===17?1.8:0)+(j===15||j===5?1:0),CX+u,j))}});
 t.peca(NOITE,q=>q.bola(CX+g*1.55,B-18-abs(g)*.2,2.2,2.4,(x,y,nx,ny)=>lat(4.8-nx-ny,x,y)));
 if(abs(g)>5)for(const s of [-1,1])for(let k=0;k<3;k++)t.linha(CX+s*(15+k),B-36+k*5,CX+s*(19+k),B-38+k*5,DOURADO[2][6]);
});

/* ── Teatro ── Lençol remendado num varal de latão; quatro quadros de vento. */
const LENCOL=['#1c2550','#33427c','#5268a6','#7f98cb','#adc4e6','#d3e4f7','#f4faff'];
const pano=()=>varias(4,220,108,110,98,(t,n)=>{
 const CX=110,B=98,f=n*PI/2;sombra(t,CX,B,102,5);
 t.peca(NOITE,q=>{for(const s of [-1,1]){const x0=CX+s*103;area(q,x0-3,9,x0+2,B,(x,y)=>lat((x-x0<-1?5.4:x-x0>1?1.6:3.8)-(y%22<2?1.8:0)+(y%22===2?1:0),x,y));for(const [m,y] of [[8,B-4],[6,B-8]])area(q,x0-m,y,x0+m-1,y+4,(x,v)=>tom(ROCHEDO,(v===y?6:3)-(x-x0)/8,0,x,v));q.bola(x0-.5,7,4.6,4.6,(x,y,nx,ny)=>AZUL[max(1,min(5,F(3.6-nx*1.6-ny*1.8)))])}area(q,CX-103,11,CX+103,14,(x,y)=>lat(y===11?5.6:y===14?1.4:3.6,x,y))});
 t.peca(NOITE,q=>area(q,CX-97,13,CX+97,B-3,(x,y)=>{
  const u=(x-CX)/97,k=(y-13)/80,cai=B-9+sin(x*.13+f)*2.4+(abs(u)>.93?1:0);if(y>cai)return null;const dob=sin(x*.17+sin(y*.03+f*.5)*1.5+f*(.3+k*.7))*.5+sin(x*.071+2+f)*.35,luz=hypot(u*1.05,(y-48)/64);
  let v=6.1-luz*luz*2.9+dob*(.25+luz*.9+k*.25);if(y<16)v-=1.4;if(y>cai-5)return ((x+(y&1))%3?1:0)||y<cai-3?VEU[max(1,min(5,F(3.4+dob*1.5-luz)))]:null;if(y>cai-7)return lat(4+dob*2,x,y);return LENCOL[max(0,min(6,F(v+trama(x,y)*.5)))]}));
 for(let x=-95;x<=95;x+=19)t.peca(NOITE,q=>{q.caixa(CX+x-1,9,4,7,DOURADO[0][5]);q.caixa(CX+x-1,9,1,7,DOURADO[0][7])});
 for(const [x,y,w,h,c] of [[-93,66,13,12,1],[80,20,12,11,2]]){area(t,CX+x,y,CX+x+w,y+h,(a,b)=>[null,VEU[3],AZUL[2]][c]+(trama(a,b)>.1?'d0':'b0'));for(let k=0;k<w;k+=3){t.ponto(CX+x+k,y-1,'#f0f8ff');t.ponto(CX+x+k,y+h+1,'#24305c')}}
});
/* Gárgula de corvo num prato giratório: doze quadros de uma volta inteira, a partir de quem olha de frente. */
const totem=()=>varias(12,62,86,31,76,(t,n)=>{
 const CX=31,B=76,g=n*PI/6,de=f=>[sin(f+g),cos(f+g)];sombra(t,CX+2,B+1,20,7);
 t.peca(NOITE,q=>{for(const [m,y,h] of [[18,B-6,8],[15,B-14,8]])area(q,CX-m,y,CX+m,y+h-1,(x,v)=>tom(ROCHEDO,(v===y?5.8:v===y+h-1?1.3:3.5)-(x-CX)/m*1.2,0,x,v));
  area(q,CX-17,B-19,CX+17,B-15,(x,y)=>{const a=Math.asin(max(-1,min(1,(x-CX)/17)))-g,d=((a/(PI/6)+48)%1);return lat((y===B-19?6:y===B-15?1.4:3.4)-(x-CX)/11+(y>B-19&&d<.24?-1.8:0),x,y)})});
 const topo=B-20,marm=marmore(4),PARTES=[];
 // cauda em leque
 {const [s,z]=de(PI);PARTES.push([z*12,()=>t.peca(NOITE,q=>q.poli([CX+s*7-4,topo-14,CX+s*7+4,topo-14,CX+s*19+5*abs(z)+2,topo+1,CX+s*13,topo+4,CX+s*19-5*abs(z)-2,topo+1],(x,y)=>M(3.6-s*.8-((x*2+y+300)%5===0?1.5:0)+z*.4,x,y)))])}
 // asas dobradas
 for(const w of [-1,1]){const [s,z]=de(w*1.72),x0=CX+s*11.5,m=3.4+5.6*abs(z);PARTES.push([z*9+.2,()=>t.peca(NOITE,q=>area(q,x0-m-2,topo-27,x0+m+2,topo+1,(x,y)=>{const k=(y-topo+27)/28,l=m*sin(min(1,k*1.5+.25)*PI*.5)*(1-max(0,k-.55)*1.7),e=(x-x0-s*k*3)/max(.6,l);if(abs(e)>1)return null;const pena=((y+F(abs(e)*3)+200)%6);return M(4.5-e*1.1-k*.9+(z<0?-.8:0)-(k>.25&&pena===0?1.8:0)+(k<.12?.8:0),x,y)}))])}
 // orelhas de pena
 for(const w of [-1,1]){const [s,z]=de(w*1.2),x0=CX+s*7.5;PARTES.push([z*7+20,()=>t.peca(NOITE,q=>q.poli([x0-3-abs(z)*1.4,topo-37,x0+s*5,topo-52,x0+3+abs(z)*1.4,topo-36],(x,y)=>M(4.4-s*1.4+(x<x0+s*2?.6:-.6),x,y)))])}
 // garras
 for(const w of [-1,1]){const [s,z]=de(w*.42);PARTES.push([z*13,()=>{if(z>-.3)t.peca(NOITE,q=>q.bola(CX+s*10,topo-1+z*1.5,3.6,2.4,(x,y,nx,ny)=>lat(4.6-nx-ny*1.4+(x%2?-.8:0),x,y)))}])}
 PARTES.push([0,()=>t.peca(NOITE,q=>q.bola(CX,topo-12,11.4,13.4,marm))]);
 // peito de escamas ou espinhaço
 PARTES.push([.1,()=>{for(let l=0;l<4;l++)for(let k=-2;k<=2;k++){const [s,z]=de(k*.3+(l%2)*.15);if(z<.25)continue;const x=CX+s*10.5,y=topo-18+l*4.6;t.linha(x-1.4*z,y,x+1.4*z,y+1,ROCHA[2]);t.ponto(x,y-1,ROCHA[6])}
  const [s,z]=de(PI);if(z>.2)for(let k=0;k<5;k++)t.caixa(CX+s*10-1,topo-24+k*4.4,3,2,ROCHA[2+k%2])}]);
 PARTES.push([21,()=>t.peca(NOITE,q=>q.bola(CX,topo-32,10.6,10,marmore(8,.2)))]);
 // bico de latão e olhos
 {const [s,z]=de(0);PARTES.push([21+z*9,()=>{const y=topo-34,bx=CX+s*9;t.peca(NOITE,q=>q.poli([bx-4.4*abs(z)-s*2,y,bx+4.4*abs(z)-s*2,y,CX+s*23,y+5+max(0,z)*7,bx-s*1,y+8],(x,v)=>lat(5.8-(v-y)*.42-(x-bx)*s*.05,x,v)))}])}
 for(const w of [-1,1]){const [s,z]=de(w*.62);if(z>.12)PARTES.push([31+z,()=>{const x=CX+s*10,y=topo-37,l=max(1,R(z*2));t.caixa(x-l,y-1,l*2+1,4,NOITE);t.caixa(x-l+(l>1?1:0),y,max(1,l*2-1),2,AZUL[4]);t.ponto(x,y,'#ffffff');t.linha(x-l-1,y-2-(s*w<0?0:1),x+l+1,y-2,ROCHA[6])}])}
 for(const [,fn] of PARTES.sort((a,b)=>a[0]-b[0]))fn();
});

/* ── Encanamento ── Cano de bronze com visor de vidro. Seis formas: secas, e duas vezes com água passando. */
const cano=()=>varias(18,36,30,18,15,(t,n)=>{
 const f=n%6,mol=F(n/6),CX=17.5,CY=14.5,rx=6.3;
 const BO=f<2?(f?[0,2]:[1,3]):[[0,1],[1,2],[2,3],[3,0]][f-2],D=[[0,-1],[1,0],[0,1],[-1,0]];
 const dist=(x,y)=>{let d=99,ao=0,s=0;for(const [i,b] of BO.entries()){const [a,c]=D[b],lon=a?16:13,u=max(0,min(lon,(x-CX)*a+(y-CY)*c)),e=hypot(x-CX-a*u,y-CY-c*u);if(e<d){d=e;ao=u/lon;s=i?u:-u}}return [d,ao,s]};
 area(t,2,1,34,30,(x,y)=>dist(x-1,y-3)[0]<rx?'#050818a0':null);
 t.peca(NOITE,q=>area(q,1,0,34,29,(x,y)=>{const [d,ao,s]=dist(x,y),luva=ao>.68&&ao<.96;if(d>rx-.6+(luva?1.7:0))return null;
  const vidro=ao<.6;if(d<2.9&&vidro){if(!mol)return d<1.6?'#080a1c':'#141a38';const o=sin(s*.75+mol*PI+d*.6);return d<2.9&&dist(x-1,y-1)[0]>d&&d>1.7?AZUL[5]:AZUL[max(2,min(5,F(3.3+o*1.1+trama(x,y)*.6)))]}
  if(d<3.7&&vidro)return tom(DOURADO,.9,0,x,y);
  const l=dist(x-1,y-1)[0]-d,v=3.8+(l>0?1:-1)*min(1,d/rx)*2.1;return tom(DOURADO,v+(luva?.8:0)-(ao>.66&&ao<.7?2.4:0)-(ao>.8&&ao<.84?1.2:0),mol?.12:0,x,y)}));
 // reflexo do vidro e rebites
 if(!mol)for(const b of BO){const [a,c]=D[b];t.caixa(CX+a*4-1-abs(c),CY+c*4-1-abs(a),1+abs(a)*2,1+abs(c)*2,'#5d71a3')}
 for(const b of BO){const [a,c]=D[b],lon=a?13:10;t.ponto(CX+a*lon+c*4.4,CY+c*lon-a*4.4,DOURADO[0][7])}
});
/* Bica de onde a água vem: caldeira com volante que gira em quatro quadros. */
const registro=()=>varias(4,58,66,48,38,(t,n)=>{
 sombra(t,24,53,20,6);t.peca(NOITE,q=>{area(q,4,40,38,52,(x,y)=>tom(ROCHEDO,(y===40?6:y===52?1.4:3.6)-(x-21)/17*1.2,0,x,y));area(q,26,32,49,43,(x,y)=>{const e=(y-37.5)/6,b=x>43;return abs(e)>(b?1.15:.88)?null:lat(5-(e+.4)*2.4+(b?.6:0)-(x===43||x===28?1.8:0),x,y)});area(q,9,26,33,47,(x,y)=>{const r=hypot((x-21)/12,(y-37)/11);return r>1?null:lat(5.6-(x-21)/12*1.8-(y-37)/11*1.9-(abs(y-38)<1?1.4:0),x,y)})});
 for(let k=0;k<6;k++)t.ponto(12+k*3.6,40,DOURADO[0][7]);
 // manômetro
 t.peca(NOITE,q=>q.bola(20,36,4.6,4.6,(x,y,nx,ny)=>hypot(nx,ny)>.74?lat(5.6-nx-ny,x,y):'#e9fdff'));t.linha(20,36,[17,19,21,23][n],[35,33,33,35][n],SANGUE[3]);
 t.peca(NOITE,q=>{q.caixa(20,14,3,13,DOURADO[0][4]);q.caixa(20,14,1,13,DOURADO[0][6]);for(let a=0;a<48;a++){const c=cos(a/24*PI),s=sin(a/24*PI);q.caixa(21+c*12-.5,12+s*5.4-.5,2,3,SANGUE[s>.2?4:s<-.4?2:3])}for(let k=0;k<4;k++){const a=k*PI/2+n*PI/8+.2;q.linha(21,12,21+cos(a)*10,12+sin(a)*4.4,SANGUE[3],1)}q.caixa(19,10,5,4,DOURADO[0][6]);q.ponto(20,10,'#fffbe2')});
 for(const x of [8,33])t.caixa(x,43,2,2,DOURADO[0][6]);
});
/* Fonte do peixe rabugento: bacia de dois degraus e um peixe de pé, de bochecha cheia. Seco e quatro tempos jorrando. */
const fonte=()=>varias(5,72,90,36,76,(t,i)=>{
 const CX=36,B=76,on=i>0;sombra(t,CX+2,B+1,31,8);
 t.peca(NOITE,q=>{area(q,CX-30,B-7,CX+30,B,(x,y)=>abs(x-CX)>30-(y-B+7)*.3?null:tom(ROCHEDO,(y===B-7?5.8:y===B?1.2:3.4)-(x-CX)/30*1.3+(abs(x-CX)%12===6&&y>B-7?-1.4:0),0,x,y));
  area(q,CX-27,B-20,CX+27,B-7,(x,y)=>{const m=27-((y-B+20)/13)**1.6*7;return abs(x-CX)>m?null:tom(ROCHEDO,(y>B-9?1.4:4)-(x-CX)/m*1.5+(abs(x-CX)%9===4&&y>B-16?-1.3:0)+(y===B-16?1.6:y===B-15?-1:0),0,x,y)});
  q.bola(CX,B-20,28,7,(x,y,nx,ny)=>hypot(nx,ny)>.84?tom(ROCHEDO,6.2-nx-ny,0,x,y):on?AZUL[max(1,min(5,F(3-nx*.6+sin(hypot(nx*3,ny*3)*4-i*PI/2)*1.1+trama(x,y)*.8)))]:tom(ROCHEDO,1.3-ny,0,x,y))});
 const Y=B-43,cor=(x,y,m=0)=>M(4.6-(x-CX)/11-(y-Y)/16+m,x,y);
 // nadadeiras laterais e crista
 for(const s of [-1,1])t.peca(NOITE,q=>q.poli([CX+s*10,Y-4,CX+s*23,Y-12,CX+s*21,Y-4,CX+s*25,Y,CX+s*20,Y+4,CX+s*21,Y+10,CX+s*10,Y+9],(x,y)=>M((s<0?5:3)-((abs(x-CX)*.5+y*(1)+200|0)%4===0?1.8:0),x,y)));
 t.peca(NOITE,q=>q.poli([CX-12,Y-13,CX-9,Y-24,CX-5,Y-19,CX,Y-30,CX+5,Y-19,CX+9,Y-24,CX+12,Y-13],(x,y)=>M(4.6-(x-CX)/12-((x-CX+40)%4===0?1.8:0),x,y)));
 // corpo largo em cima, pescoço que some na água
 t.peca(NOITE,q=>area(q,CX-17,Y-18,CX+17,Y+24,(x,y)=>{const k=(y-Y+18)/42,m=k<.5?16.5*sin((k*1.5+.25)*PI*.5)**.8:16.2-(k-.5)*15;if(abs(x-CX)>m)return null;const e=(x-CX)/m,esc=y>Y+12&&((F(y/3)%2?x:x+2)%4+4)%4===0&&y%3===0;return tom(ROCHA8,5.1-(e+.35)*2.3-k*1.1+(k<.1?.8:0)-(esc?1.6:0)+(e>.88?1.5:0),0,x,y)}));
 // olhos saltados com pálpebra pesada
 for(const s of [-1,1]){const x0=CX+s*9,y0=Y-7;t.peca(NOITE,q=>q.bola(x0,y0,5.6,5.2,(x,y,nx,ny)=>y<y0-1+(x-x0)*s*-.35?M(5.4-nx-ny*.6,x,y):on?AZUL[4]:'#aebfdc'));t.caixa(x0-1-s,y0,3,3,'#05071a');t.ponto(x0-1-s,y0,on?'#ffffff':'#dfe8f6');t.linha(x0-s*5,y0+1,x0+s*5,y0-3,'#05071a')}
 for(const s of [-1,1]){t.ponto(CX+s*2,Y-1,'#05071a');t.linha(CX+s*14,Y+1,CX+s*12,Y+6,'#1b2247')}
 // beiço em bico
 t.peca(NOITE,q=>q.bola(CX,Y+7,7.6,5.8,(x,y,nx,ny)=>hypot(nx,ny)>.6?M(5.8-nx*1.2-ny*1.6,x,y):'#05071a'));
 if(on){for(let y=Y+7;y<B-19;y++){const k=(y-Y-7)/17,m=3+k*1.8;for(let u=-R(m);u<=R(m);u++)t.ponto(CX+u,y,AZUL[max(2,min(5,F(5.5-abs(u)*.55-((y+i*5+abs(u)*2)%8<2?1.7:0)+(u<0?.4:0))))])}
  for(let k=0;k<14;k++){const a=acaso(k,3)*2*PI,f=(k/14+i/4)%1,d=5+f*13;t.caixa(CX+cos(a)*d,B-20+sin(a)*d*.25-sin(f*PI)*8,f<.6?2:1,f<.6?2:1,AZUL[k%2?5:4])}
  // transborda pelos lados
  for(const s of [-1,1])for(let j=0;j<13;j++){const x=CX+s*(24-(j/13)**1.6*6);t.caixa(x-1,B-18+j,3,1,AZUL[(j+i*2)%5<2?5:3])}}
});
const ROCHA8=[['#070919',...ROCHA],['#070919',...ROCHA],['#070919',...ROCHA],['#070919',...ROCHA]];

/* ── Eco ── Mureta partida por um veio de cristal; a luz sobe em quatro quadros. */
const mureta=()=>varias(4,38,56,19,46,(t,n)=>{
 t.peca(NOITE,q=>{area(q,3,32,34,45,(x,y)=>tom(ROCHEDO,(y===32?1.2:y===45?1.5:3.9)-(x-3)/31*1.2+silhar(x,y,7,13,5)*.7,0,x,y));area(q,3,19,34,31,(x,y)=>tom(LAJEDO,(y===19||x===3?6.4:y===31||x===34?2.2:4.7)-(x-3)/31*.6+(ruido(x*.2,y*.3)-.5)*.9,0,x,y))});
 for(const s of [-1,1])area(t,19+s*11-1,19,19+s*11,31,(x,y)=>lat(y===19?6:3.4,x,y));
 for(const [x,h,m,k] of [[11,11,3,2],[27,9,3,3],[19,20,4.6,0],[14,14,3.2,1],[23.5,15,3.4,2]]){const cs=x<19?AZUL:x>19?VEU:null,luz=(k+n)%4===0?1:0;t.peca(FUNDO,q=>q.poli([x-m,28,x-m*.8,28-h*.62,x+.5,28-h,x+m*.9,28-h*.55,x+m,28],(u,v)=>{const c=cs||(u<19?AZUL:VEU);return c[max(1,min(5,F((u<x?4.2:2.4)+luz+(28-v)/h*.8+trama(u,v)*.6)))]}));t.linha(x-m*.3,27,x,28-h+3,'#ffffff')}
});
return {runa,bloco,coluna,sineta,pano,totem,cano,registro,fonte,mureta};
};
