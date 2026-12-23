/* Baús em volume: caixa, tampa abaulada que gira na dobradiça e o que há dentro, tudo
   projetado com a mesma câmera inclinada dos bonecos. Cada tipo só diz como se pinta.
   l = para o lado · f = para quem olha · u = para cima. */
const {Tela,TRAMA}=require('./escultor.cjs');
const {sin,cos,PI,min,max,abs,round:R,floor:F,hypot,sqrt}=Math;
const N=88,ALT=80,CX=44,PE=66,W=21,D=11,H=16,LH=11,CU=.88,CF=.52,TINTA='#120d1a';
const tr=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)],lim=(v,n)=>max(0,min(n,F(v))),u01=k=>max(0,min(1,k)),suave=k=>k*k*(3-2*k);
const sorte=(a,b=0)=>{const n=sin(a*127.1+b*311.7)*43758.5453;return n-F(n)};
const pr=(l,f,u)=>[CX+l,PE+(f-D)*CF-u*CU,f*.85+u*.5];
const C={
 roxa:['#0f0818','#221035','#3b1c5c','#5c3088','#8450b4','#b988e0'],sombrio:['#0d0c18','#26243c','#474566','#77769c','#b4b4d4','#f0eeff'],
 maldito:['#2a0b52','#5b1c9c','#9a3fe0','#d58cff','#f6dcff','#ffffff'],osso:['#33283f','#66586c','#a0928f','#d6cab0','#f5edd3','#fffef4'],
 rubra:['#16060a','#330b10','#5e1518','#8f2a1f','#c04a2a','#ef8046'],ouro:['#3f1f0c','#7f4a16','#c07f25','#f0ba45','#ffe487','#fffbd8'],
 lava:['#7a160c','#d63a14','#ff7a22','#ffc04a','#fff0a8'],rubi:['#4a0716','#9c1230','#e8344e','#ff8f9a','#ffe6e6'],
 pedra:['#3a2519','#644326','#93683a','#c0915a','#e3c08a','#fbe9bf'],turq:['#063b42','#0f7f7e','#28c2ae','#86f2d6','#e6fff6'],
 carvalho:['#1d0f0a','#3e2212','#69401f','#97632f','#c58d49','#ecbf78'],aco:['#141626','#2c3350','#4f5d7e','#8397b6','#c4d4e8','#ffffff'],
 terra:['#1b1210','#3a2a20','#5e4631'],areia:['#6b4a2b','#a87d48','#d3a866','#f2d596']
};
/* Tela com profundidade: cada ponto do baú entra com a cor e a superfície de onde veio. */
class Cena{
 constructor(){this.z=new Float32Array(N*ALT).fill(-1e6);this.c=new Array(N*ALT).fill(null);this.s=new Int16Array(N*ALT).fill(-1)}
 pt([x,y,z],c,s){const X=R(x),Y=R(y);if(!c||X<0||Y<0||X>=N||Y>=ALT)return;const i=Y*N+X;if(z<this.z[i])return;this.z[i]=z;this.c[i]=c;this.s[i]=s}
 /* Varre a superfície em passos menores que um pixel; b de 0 a 1 é o arco da tampa. */
 sup(s,a0,a1,b0,b1,fn){const na=Math.ceil((a1-a0)*2.4)+1,nb=b1-b0<=1.01?90:Math.ceil((b1-b0)*2.6)+1;for(let j=0;j<=nb;j++)for(let i=0;i<=na;i++){const r=fn(a0+(a1-a0)*i/na,b0+(b1-b0)*j/nb);if(r)this.pt(r[0],r[1],s)}}
 pinta(t){for(let y=0;y<ALT;y++)for(let x=0;x<N;x++){const i=y*N+x;if(!this.c[i])continue;let c=this.c[i];for(const j of [i-1,i+1,i-N,i+N])if(this.c[j]&&this.s[j]!==this.s[i]&&this.z[j]-this.z[i]>2.2)c=TINTA;t.ponto(x,y,c)}}
}
const carimbo=(t,x,y,g,cs)=>g.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]!=='.')t.ponto(x-F(l.length/2)+i,y+j,cs[l[i]])});
/* Tábuas deitadas com veio, emenda e nó. `h` é a altura ao longo da tábua, já em pixels. */
function tabua(cs,l,h,luz,{larg=5,veio=1}={}){
 const n=F(h/larg),r=h-n*larg,x=R(l);if(r<.95)return cs[0];
 let v=2.5+luz-x*.022+(r>larg-1.2?.75:0)-(r<1.9?.5:0);
 if(veio){const g=sorte(F((x+n*9+90)/6),n);if(g>.66&&R(r)===2)v-=1;if(g<.12&&R(r)===3)v+=.7;if((x+n*17+90)%19===0)v-=1.6}
 return cs[lim(v+tr(x,h)*.35,cs.length-1)];
}
/* Cinta de metal com quina clara, quina escura e rebites. */
function cinta(cs,d,larg,h,luz,rebite=6){
 const k=d/larg,b=((R(h)%rebite)+rebite)%rebite;if(abs(d)<.8&&b===2)return cs[5];if(abs(d)<.8&&b===1)return cs[0];
 return cs[lim(2.6+luz-k*1.5,cs.length-1)];
}
/* Um baú inteiro. k = abertura da tampa (0 fechada, 1 aberta); q = quadro do que se mexe lá dentro. */
function bau(tipo,k,q,o={}){
 const T=TIPOS[tipo],c=new Cena(),t=new Tela(N,ALT),fi=k*1.92,cf=cos(fi),sf=sin(fi),fr=o.fresta??0;
 // Caixa: frente, e por dentro as quatro paredes.
 c.sup(1,-W,W,0,H,(l,u)=>[pr(l,D,u),T.frente(l,u*CU,-.25+u/H*.5)]);
 if(k>.001||fr){
  c.sup(2,-W+1,W-1,1,H,(l,u)=>[pr(l,-D+1,u),T.dentro(l,u,-.6)]);
  for(const s of [-1,1])c.sup(3,-D+1,D-1,1,H,(f,u)=>[pr(s*(W-1),f,u),T.dentro(f,u,s>0?0:-1.2)]);
  for(const s of [-1,1])c.sup(4,-D,D,-1.4,0,(f,e)=>[pr(s*W+s*e,f,H),T.borda(f,s>0?-.4:.3)]);
  c.sup(4,-W,W,-1.6,0,(l,e)=>[pr(l,D+e,H),T.borda(l,.7)]);c.sup(4,-W,W,0,1.4,(l,e)=>[pr(l,-D+e,H),T.borda(l,0)]);
  // O que há dentro: um monte que passa um pouco da borda.
  if(T.monte)c.sup(5,-W+2,W-2,-D+2,D-2,(l,f)=>{const m=(1-(l/W)**2)*(1-(f/D)**2);return [pr(l,f,H-5+T.monte*m),T.recheio(l,f,m,q,k)]});
 }
 // Tampa: meio cilindro que gira na dobradiça de trás; por dentro ela é forrada.
 const arco=LH+D*2,tampa=(b)=>{const a=PI*b,x=(D+.8)+cos(a)*(D+.8),y=sin(a)*LH;return [-D+x*cf-y*sf,H+x*sf+y*cf+fr]};
 c.sup(6,-W-1,W+1,0,1,(l,b)=>{
  const [f,u]=tampa(b),a=PI*b,nx=cos(a)/(D+.8),ny=sin(a)/LH,L=hypot(nx,ny),nf=(nx*cf-ny*sf)/L,nu=(nx*sf+ny*cf)/L,frente=nf*.85+nu*.5;
  // Ombros arredondados: a tampa afina um pouco no alto.
  const w=1-(sin(a)**2)*.045;return [pr(l*w,f,u),frente>=-.02?T.tampa(l,b*arco,arco,nf*.35+nu*.85-.2):abs(l)>W-1.4||b<.05||b>.95?T.borda(l,abs(l)>W-1.4?(l<0?.2:-1):b<.05?.6:-1.4):T.forro(l,b*arco,.9-abs(b-.36)*3.4-abs(l)/W*.7)];
 });
 return {c,t,T,ponta:b=>{const [f,u]=tampa(b);return pr(0,f,u)},k,q,fr};
}
const cranio=['x.........x','xx..www..xx','.xxwwwwwxx.','..wwwwwww..','..wEEwEEw..','..wEewEew..','..swwdwws..','...wwwww...','...wdwdw...','....s.s....'];
const gema=['...ggg...','..gGGGg..','.gGrrrGg.','gGrRRrrGg','gGrRrrrGg','.gGrrrGg.','..gGkGg..','...gkg...','....g....'];
const sol=['....ggg....','g..gTTTg..g','Gg.gTttg.gG','.GgGTTTGgG.','..GgGGGgG..','....gtg....','....gGg....','.....g.....'];
const chapa=['.ggggg.','gGGGGGs','gGGkGGs','gGkkkGs','gGGkGGs','gGGkGGs','.sssss.'];
/* Corrente frouxa entre dois pontos. */
function corrente(t,a,b,cai,cs,n=0){const L=hypot(b[0]-a[0],b[1]-a[1]),m=R(L/2.6);for(let i=0;i<=m;i++){const k=i/m,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k+sin(k*PI)*cai;if((i+n)%2){t.caixa(R(x)-1,R(y)-1,3,3,TINTA);t.caixa(R(x),R(y),1,1,cs[4])}else{t.caixa(R(x)-1,R(y)-1,3,3,cs[1]);t.ponto(R(x)-1,R(y)-1,cs[4]);t.ponto(R(x),R(y)-1,cs[3]);t.ponto(R(x)-1,R(y),cs[3]);t.ponto(R(x),R(y),TINTA)}}}
function cristal(t,x,y,h,w,g,cs){for(let j=0;j<h;j++){const k=j/h,l=k>.62?(1-k)/.38*w:w*(.8+k*.32),X=x+j*g;for(let i=-R(l);i<=R(l);i++)t.ponto(X+i,y-j,cs[i<0?4:i===0?3:2])}t.ponto(x+h*g,y-h,cs[5])}
const moeda=(t,x,y,f=0)=>{t.caixa(x-1,y,4,2,C.ouro[1]);t.caixa(x-1,y-1,4,2,C.ouro[3]);t.caixa(x,y-1,2,1,C.ouro[5]);if(f)t.ponto(x+1,y,C.ouro[2])};
const ouroSolto=(l,f,q)=>{const x=R(l),y=R(f*1.2),n=F((x+(F(y/2)&1)*2+60)/4),r=((x+(F(y/2)&1)*2+60)%4),g=sorte(n,F(y/2));return ((y%2)+2)%2?C.ouro[r===3?0:g>.5?2:1]:C.ouro[r===0?4:r===3?1:g>.8&&(n+q)%3===0?5:3]};
/* ── Os quatro tipos ── */
const TIPOS={
 /* Amaldiçoado: madeira roxa, ferro negro, corrente e uma caveira que serve de tranca. */
 amaldicoado:{
  frente:(l,h,z)=>abs(abs(l)-12.5)<2.4?cinta(C.sombrio,l-(l<0?-12.5:12.5),2.4,h,z):abs(l)>W-2.2?cinta(C.sombrio,l<0?l+W-1:l-W+1,2.2,h+3,z-.2):h<1.8||h>12.4?C.sombrio[h>13.2?4:h>12.4?2:1]:tabua(C.roxa,l,h,z),
  tampa:(l,s,m,z)=>s<2.4?C.sombrio[s<1?1:3]:abs(abs(l)-12.5)<2.4?cinta(C.sombrio,l-(l<0?-12.5:12.5),2.4,s,z*1.7):abs(l)>W-1.6?cinta(C.sombrio,l<0?l+W:l-W,2.2,s+3,z*1.6):tabua(C.roxa,l,s,z*1.9,{larg:5.4}),
  forro:(l,s,z)=>C.roxa[lim(1.3+z*1.3+((R(l)+90)%6===0?-.8:0)+tr(l,s)*.5,3)],dentro:(l,u,z)=>u>10?C.maldito[lim(1+z+tr(l,u),2)]:C.roxa[0],borda:(l,z)=>C.sombrio[lim(3+z,5)],
  monte:4,recheio:(l,f,m,q)=>{const a=Math.atan2(f*1.7,l),r=hypot(l,f*1.7),v=sin(a*2+r*.42-q*.785*2)*1.3+(1-r/22)*2.6;return C.maldito[lim(v+.6+tr(l,f)*.8,5)]},
  luz:C.maldito
 },
 /* Tesouro profanado: ferro rubro com veias acesas, ouro grosso e moeda para todo lado. */
 profanado:{
  frente:(l,h,z)=>{if(abs(abs(l)-13)<2.6)return cinta(C.ouro,l-(l<0?-13:13),2.6,h,z+.3,5);if(abs(l)>W-2.2)return cinta(C.ouro,l<0?l+W-1:l-W+1,2.2,h+2,z);if(h<2.2||h>12)return C.ouro[h>13.2?5:h>12?3:h>1.2?3:1];const v=veia(l,h);return v?C.lava[v]:C.rubra[lim(2.3+z-l*.03+(h>9.5?.8:0)+tr(l,h)*.4,5)]},
  tampa:(l,s,m,z)=>{if(s<2.6)return C.ouro[s<1?1:4];if(abs(abs(l)-13)<2.6)return cinta(C.ouro,l-(l<0?-13:13),2.6,s,z*1.7+.3,5);if(abs(l)>W-1.6)return cinta(C.ouro,l<0?l+W:l-W,2.2,s+2,z*1.6);if(abs(s-m*.5)<1.2)return C.ouro[lim(3+z*2,5)];const v=veia(l+40,s);return v?C.lava[v]:C.rubra[lim(2.4+z*2-l*.03+tr(l,s)*.4,5)]},
  forro:(l,s,z)=>C.rubi[lim(1+z*.8+((R(l)+R(s)+90)%6===0?.7:0)+((R(l)-R(s)+90)%6===0?.4:0),2)],dentro:(l,u,z)=>C.ouro[lim(1.4+z+(u>10?1:0),3)],borda:(l,z)=>C.ouro[lim(3.4+z,5)],
  monte:10,recheio:(l,f,m,q)=>ouroSolto(l,f,q),luz:['#3a1206','#9c3a10','#ff8a2a','#ffd25a','#fff3b4','#ffffff']
 },
 /* Ancestral: arca de arenito com marchetaria turquesa e um sol por tranca. */
 ancestral:{
  frente:(l,h,z)=>{if(abs(l)>W-3)return cinta(C.ouro,l<0?l+W-1.4:l-W+1.4,3,h+2,z,7);if(h<2||h>11.8)return C.ouro[h>13.2?5:h>11.8?3:h>1?3:1];const x=R(l),y=R(h);if(y===4||y===10)return C.turq[(x+90)%4<2?2:1];const g=glifo(x,y-5);return g?C.turq[g]:C.pedra[lim(2.7+z-l*.024+(sorte(F(x/4),F(y/2))-.5)*.7,5)]},
  tampa:(l,s,m,z)=>{if(s<2.4)return C.ouro[s<1?1:4];if(abs(l)>W-2.4)return cinta(C.ouro,l<0?l+W-.6:l-W+.6,3,s+2,z*1.6,7);const x=R(l),y=R(s);if(abs(x)>8&&abs(x)<11)return C.turq[lim(1.6+z*2+((y+60)%3===0?-1:0),4)];if(abs(x)<=8&&abs(x)>6)return C.ouro[lim(2.8+z*2,5)];if((y+60)%6===0)return C.pedra[1];return C.pedra[lim(2.9+z*2-l*.024+(sorte(F(x/4),F(y/3))-.5)*.7,5)]},
  forro:(l,s,z)=>C.turq[lim(1+z*.9+((R(l)+90)%5===0?.6:0),2)],dentro:(l,u,z)=>C.pedra[lim(1.4+z+(u>11?1:0),3)],borda:(l,z)=>C.ouro[lim(3.4+z,5)],
  monte:7,recheio:(l,f,m,q)=>sorte(F(l/5),F(f/4))>.7?C.turq[lim(2+m*2+((R(l)+q)%5===0?1:0),4)]:ouroSolto(l,f,q),luz:['#063b42','#0f7f7e','#28c2ae','#86f2d6','#e6fff6','#ffffff']
 },
 /* Comum: o baú de carvalho da masmorra. */
 comum:{
  frente:(l,h,z)=>abs(abs(l)-12.5)<2.2?cinta(C.aco,l-(l<0?-12.5:12.5),2.2,h,z):abs(l)>W-2?cinta(C.aco,l<0?l+W-1:l-W+1,2,h+3,z):h>12.6?C.aco[h>13.4?4:2]:h<1.4?C.aco[1]:tabua(C.carvalho,l,h,z),
  tampa:(l,s,m,z)=>s<2.2?C.aco[s<1?1:3]:abs(abs(l)-12.5)<2.2?cinta(C.aco,l-(l<0?-12.5:12.5),2.2,s,z*1.7):abs(l)>W-1.4?cinta(C.aco,l<0?l+W:l-W,2,s+3,z*1.6):tabua(C.carvalho,l,s,z*1.9,{larg:5.4}),
  forro:(l,s,z)=>C.carvalho[lim(1.5+z*1.1+((R(s)+60)%5===0?-1:0),3)],dentro:(l,u,z)=>C.carvalho[lim(1.2+z*.6,2)],borda:(l,z)=>C.aco[lim(3+z,5)],
  monte:7,recheio:(l,f,m,q)=>ouroSolto(l,f,q),luz:['#3a1c06','#8a5412','#e0a030','#ffd766','#fff3b4','#ffffff']
 }
};
/* Rachadura acesa que atravessa as chapas do baú profanado. */
function veia(l,h){const y=h+sin(l*.55)*1.6+sin(l*1.3)*.7,a=abs(((y*1+l*.45)%11+11)%11-5.5);return a<.5?3:a<1&&sorte(R(l),R(h))>.45?1:0}
/* Sinais inventados, um a cada seis pixels da faixa do meio. Losango, raio, cruz, chama
   e pirâmide: nada que se leia como número. */
const GLIFOS=[['.1.','111','111','.1.'],['1.1','.1.','1.1','.1.'],['.1.','111','.1.','.1.'],['1.1','1.1','...','.1.'],['.1.','.1.','111','111']];
function glifo(x,y){const n=F((x+63)/6),i=(x+63)%6-1;if(y<0||y>3||i<0||i>2)return 0;return GLIFOS[n%5][3-y][i]==='1'?3:0}
/* Pés, chão e o que cresce em volta. Fica igual em todos os quadros. */
function entorno(t,tipo,q,atras){
 if(tipo==='amaldicoado'){
  const p=q%8<4?0:1;if(atras){cristal(t,CX-26,PE-3,13,2.4,-.22,C.maldito);cristal(t,CX+27,PE-4,11,2.2,.25,C.maldito)}
  else{cristal(t,CX-25,PE+3,7,1.8,-.35,C.maldito);cristal(t,CX+24,PE+3,9,2,.2,C.maldito);cristal(t,CX+28,PE+3,5,1.5,.45,C.maldito);if(p)t.ponto(CX+26,PE-6,C.maldito[5])}
 }else if(tipo==='profanado'){
  if(atras){for(const s of [-1,1])t.poli([CX+s*18,PE-26,CX+s*22,PE-27,CX+s*27,PE-34,CX+s*25,PE-39,CX+s*23,PE-33,CX+s*17,PE-30],(x,y)=>C.osso[lim(3.4-(y-PE+39)*.18+(s<0?.6:0),5)])}
  else for(const [x,y] of [[-29,2],[-26,3],[-27,1],[-23,4],[24,3],[27,2],[29,4],[26,0],[31,2],[-32,4],[14,5],[-12,5]])moeda(t,CX+x,PE+y,(x+q)%3===0);
 }else if(tipo==='ancestral'&&!atras){
  for(const [x,w,h] of [[-22,9,4],[21,11,5],[2,7,2]])for(let i=-w;i<=w;i++){const a=R(h*sqrt(max(0,1-(i/w)**2)));for(let j=0;j<=a;j++)t.ponto(CX+x+i,PE+4-j,C.areia[lim(j===a?3:2-(a-j)*.4-i*.05+tr(i,j)*.5,3)])}
 }
}
const pes=(t,cs)=>{for(const s of [-1,1]){const x=CX+s*(W-2);t.caixa(x-3,PE,6,3,cs[2]);t.caixa(x-3,PE,6,1,cs[4]);t.caixa(x-3+(s>0?4:0),PE+2,2,1,cs[1])}};
/* Tranca: a parte que fica na tampa sobe com ela. */
function tranca(t,b,tipo,q,acesa){
 const [x,y]=b.ponta(.02),vis=b.k<.42,Y=R(PE-H*CU);
 if(tipo==='amaldicoado'){const e=C.maldito[acesa?5:q%8<5?3:4];if(vis)carimbo(t,CX,R(y)-5,cranio,{x:C.osso[1],w:C.osso[4],s:C.osso[2],E:'#0d0716',e,d:C.osso[0]});else t.caixa(CX-3,Y+3,7,4,C.sombrio[1])}
 else if(tipo==='profanado'){if(vis)carimbo(t,CX,R(y)-3,gema,{g:C.ouro[2],G:C.ouro[4],r:C.rubi[2],R:C.rubi[acesa||q%8===3?4:3],k:C.ouro[0]});else{t.caixa(CX-3,Y+3,7,5,C.ouro[3]);t.caixa(CX-1,Y+4,3,3,C.ouro[0])}}
 else if(tipo==='ancestral'){if(vis)carimbo(t,CX,R(y)-4,sol,{g:C.ouro[3],G:C.ouro[1],T:C.turq[acesa?3:2],t:C.turq[4]});else{t.caixa(CX-2,Y+3,5,4,C.ouro[3]);t.ponto(CX,Y+5,C.turq[3])}}
 else if(vis)carimbo(t,CX,R(y)-2,chapa,{g:C.ouro[4],G:C.ouro[3],s:C.ouro[1],k:C.ouro[0]});else{t.caixa(CX-3,Y+3,7,5,C.ouro[2]);t.caixa(CX-3,Y+3,7,1,C.ouro[4]);t.caixa(CX-1,Y+4,2,3,C.ouro[0])}
}
/* Dentes na beira da tampa e da caixa, e os olhos que espiam pela fresta. */
function mordida(t,b,q,olho){
 const y0=R(PE-H*CU),[,y1]=b.ponta(0),yt=R(y1);if(b.fr<1.2&&b.k<.03)return;const vao=y0-yt;
 if(vao>2&&b.k<.5&&olho){const dx=[0,0,1,1,0,-1,-1,0][q%8];for(const s of [-1,1]){const x=CX+s*7+dx;t.caixa(x-2,y0-min(vao,5)+1,4,min(3,vao-1),C.maldito[4]);t.caixa(x-1+(dx>0?1:0),y0-min(vao,5)+1,2,min(3,vao-1),'#16051f')}}
 if(b.k<.8)for(const [l,h] of [[-17,4],[-10,3],[-4,4],[4,4],[10,3],[17,4]])for(let j=0;j<h;j++){const w=j<1?1:0;t.caixa(CX+l-w,yt+j,1+w*2,1,C.osso[j<2?4:5])}
 if(b.k>.7){
  const [,ya]=b.ponta(0),[,yb]=b.ponta(.62),Y=R(ya+(yb-ya)*.62),pisca=q%8===6,dx=[0,1,1,0,-1,-1,0,0][q%8];
  for(const [l,h] of [[-17,4],[-12,5],[-6,4],[0,3],[6,4],[12,5],[17,4]])for(let j=0;j<h;j++){const w=j<2?1:0;t.caixa(CX+l-w,R(ya)+2+j,1+w*2,1,C.osso[j<2?3:5])}
  for(const s of [-1,1]){const x=CX+s*9;if(pisca){t.caixa(x-4,Y+1,8,1,C.maldito[2]);continue}
   t.poli([x-s*5,Y+2,x-s*2,Y-1,x+s*3,Y-4,x+s*5,Y-3,x+s*4,Y+2,x+s*1,Y+4,x-s*3,Y+4],(X,V)=>C.maldito[lim(4.6-(V-Y+4)*.24,4)]);t.caixa(x-1+dx,Y-2,2,5,'#16051f');t.ponto(x-1+dx,Y-1,C.maldito[5])}
 }
 if(b.k>.1)for(const [l,h] of [[-14,4],[-7,3],[0,3],[7,3],[14,4]])for(let j=0;j<h;j++){const w=j<1?1:0;t.caixa(CX+l-w,y0-1-j,1+w*2,1,C.osso[j<1?3:4])}
}
/* Claridade que sai de dentro: raios em blocos, nunca círculo. */
function clarao(t,cs,k,q){
 const y=R(PE-H*CU-6);for(let n=0;n<9;n++){const a=-PI/2+(n-4)*.26,r=(10+((n*5+q*3)%4)*3)*k+6;for(let j=8;j<r;j+=2){const x=CX+cos(a)*j*1.5,Y=y+sin(a)*j;if(tr(x+n,Y+q)+.5>.9-j/r*.55)continue;t.caixa(R(x),R(Y),j<r*.5?2:1,2,cs[lim(5-j/r*3.4,5)])}}
}
function quadro(tipo,est,q){
 let k=0,fr=0,acesa=false,olho=false,dx=0;
 if(est==='fechado'){if(tipo==='amaldicoado'&&(q===5||q===6)){fr=q===5?1.4:.7}}
 else if(est==='perto'){acesa=true;if(tipo==='amaldicoado'){fr=[1,3.6,5,5,5,4,2,.6][q];olho=true;dx=[0,-1,1,0,0,-1,1,0][q]}else if(tipo==='profanado'){fr=[0,.8,1.6,.6,0,.8,1.6,.6][q]}else fr=[0,0,.8,1.2,1.2,.8,0,0][q]}
 else if(est==='abre'){k=[.05,.22,.5,.82,1.08,1.04,.98,1][q];acesa=true;olho=q<2}
 else k=1;
 const b=bau(tipo,k,q,{fresta:fr}),t=new Tela(N,ALT),aberta=est==='abre'||est==='aberto',T=b.T;
 t.peca(TINTA,p=>entorno(p,tipo,q,true));
 const corpo=new Tela(N,ALT);pes(corpo,tipo==='profanado'||tipo==='ancestral'?C.ouro:tipo==='comum'?C.aco:C.sombrio);b.c.pinta(corpo);
 // Fresta acesa entre a caixa e a tampa.
 if(!aberta){const y0=R(PE-H*CU),y1=R(b.ponta(0)[1]);if(y0-y1>1)for(let y=y1+1;y<y0+1;y++)for(let x=CX-W+1;x<=CX+W-1;x++)corpo.ponto(x,y,tipo==='amaldicoado'?(y>=y0-1?C.maldito[1]:'#12061c'):T.luz[y>=y0-1?3:2]);else for(let x=CX-W+2;x<=CX+W-2;x++)if(abs(abs(x-CX)-12.5)>3&&abs(x-CX)>6&&(x+q)%5<(acesa?5:3))corpo.ponto(x,y0,T.luz[acesa?4:2])}
 if(tipo==='amaldicoado')mordida(corpo,b,q,olho);
 if(tipo==='amaldicoado'&&!aberta){const y=R(b.ponta(.02)[1]);corrente(corpo,[CX-W+1,PE-H*CU-9-fr],[CX-6,y+1],3,C.sombrio);corrente(corpo,[CX+W-1,PE-H*CU-9-fr],[CX+6,y+1],3,C.sombrio);corrente(corpo,[CX-5,y+3],[CX-W+2,PE-2],2,C.sombrio,1);corrente(corpo,[CX+5,y+3],[CX+W-2,PE-2],2,C.sombrio,1)}
 if(aberta&&tipo==='amaldicoado'){corrente(corpo,[CX-W+1,PE-H*CU+2],[CX-W-3,PE+2],1,C.sombrio);corrente(corpo,[CX+W-1,PE-H*CU+2],[CX+W+4,PE+2],1,C.sombrio)}
 // Peças de luxo que passam da borda quando o baú abre.
 if(aberta&&k>.45){const y=R(PE-H*CU);
  if(tipo==='profanado'){corpo.peca(TINTA,p=>{p.caixa(CX-13,y-11,7,2,C.ouro[3]);for(const n of [-13,-10,-7])p.caixa(CX+n,y-14,1,3,C.ouro[4]);p.ponto(CX-10,y-15,C.rubi[3]);p.caixa(CX-13,y-9,7,2,C.ouro[2]);p.ponto(CX-10,y-10,C.rubi[3])});corpo.peca(TINTA,p=>{p.caixa(CX+6,y-13,6,4,C.ouro[3]);p.caixa(CX+6,y-13,2,4,C.ouro[5]);p.caixa(CX+8,y-9,2,3,C.ouro[2]);p.caixa(CX+6,y-13,6,1,C.rubi[2])});for(const [x,h] of [[-19,2],[17,3],[1,1],[12,4]])moeda(corpo,CX+x,y+h,q%2)}
  else if(tipo==='ancestral'){corpo.peca(TINTA,p=>{p.caixa(CX-3,y-13,7,6,C.ouro[3]);p.caixa(CX-2,y-15,5,2,C.ouro[4]);p.caixa(CX-1,y-12,3,3,C.turq[3]);p.ponto(CX-1,y-12,C.turq[4]);p.caixa(CX-3,y-7,7,1,C.ouro[1])});for(const x of [-14,11])corpo.peca(TINTA,p=>{p.caixa(CX+x,y-9,4,5,C.turq[2]);p.caixa(CX+x,y-9,1,5,C.turq[3]);p.caixa(CX+x+1,y-11,2,2,C.ouro[3])})}
  else if(tipo==='comum'){corpo.peca(TINTA,p=>{p.caixa(CX-11,y-9,5,5,C.rubi[2]);p.caixa(CX-11,y-9,2,3,C.rubi[3]);p.caixa(CX-10,y-12,3,3,C.aco[4]);p.ponto(CX-9,y-13,C.carvalho[4])})}
 }
 t.peca(TINTA,p=>{p.colar(corpo,dx,0);tranca(p,b,tipo,q,acesa)});
 if(aberta&&k>.4)clarao(t,T.luz,est==='abre'?[0,0,.5,1.2,1.7,1.5,1.2,1][q]:.8+.2*sin(q/8*PI*2),q);
 t.peca(TINTA,p=>entorno(p,tipo,q,false));
 return t;
}
/* Sumir: o baú racha em pedaços que afundam enquanto a magia dele sobe. Quem foi
   ignorado some fechado; quem foi aberto some aberto. */
function some(tipo,q,como){
 const b=quadro(tipo,como,0),t=new Tela(N,ALT),k=(q+.6)/8,cs=TIPOS[tipo].luz;
 for(let y=0;y<ALT;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;if(!b.d[o+3])continue;const id=F((x+y*.4)/8)*3+F((y-x*.3)/8)*5,h=((id*37)%11+11)%11/11;if(k>.3+h*.55)continue;
  const v=max(0,k-h*.3),X=x+(x-CX)*v*.35+(h-.5)*v*12,Y=y+v*v*(44+h*20);if(Y>PE+4)continue;const lu=(b.d[o]*.3+b.d[o+1]*.5+b.d[o+2]*.2)/255;t.ponto(R(X),R(Y),k>h*.5+.14?cs[lim(lu*6.4+.4+tr(x,y)*.4,5)]:[b.d[o],b.d[o+1],b.d[o+2],b.d[o+3]])}
 for(let n=0;n<16;n++){const u=k*1.3-(n%4)*.12;if(u<=0||u>=1)continue;const X=CX+(sorte(n)-.5)*46+sin(u*6+n)*3,Y=PE-6-u*(26+n%5*6);t.caixa(R(X),R(Y),u<.5?2:1,u<.5?3:2,cs[lim(5-u*4,5)])}
 return t;
}
const ESTADOS={fechado:8,perto:8,abre:8,aberto:8,some:8,vai:8};
module.exports={N,ALT,CX,PE,ESTADOS,TIPOS:Object.keys(TIPOS),quadro:(tipo,est,q)=>est==='some'?some(tipo,q,'aberto'):est==='vai'?some(tipo,q,'fechado'):quadro(tipo,est,q)};
