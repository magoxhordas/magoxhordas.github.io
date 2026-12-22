// Convés do Navio dos Afogados: tábuas, amuradas, escotilhas e o mar em volta.
// Usa a mesma grade das outras regiões: um pixel de cenário vale duas unidades de jogo.
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,PI}=Math;
 const M=['#120c17','#241720','#3b2529','#543630','#6d4a38','#8a6245','#ae8257'];
 const MAR=['#050c1c','#081a2e','#0d2b41','#134154','#1d5e6b','#37867f','#7fc7ae'];
 const FERRO=['#141827','#2b3347','#4c586f','#8391a8','#cfdbe6'],OURO=['#3d2214','#7a4a1c','#b9822b','#f0c052','#fff0ae'];
 const pecas={},TIPOS={vault:'vault',shrine:'shrine',rune:'rune',torch:'torch'};
 function imagem(nome){
  if(!pecas[nome]){const im=new Image();im.src='assets/navio/'+nome+'.png';pecas[nome]=im}
  return pecas[nome];
 }
 if(typeof Image==='function')['vault','shrine','rune','torch','ruin_0','ruin_1','ruin_2','canhao_0','canhao_1','canhao_2','balas','bala','barril_0','barril_1','barril_2','barril_3','tampa_0','tampa_1','tampa_2','tampa_3','estouro_0','estouro_1','estouro_2','estouro_3','estouro_4','estouro_5','estouro_6','rombo_0','rombo_1','rombo_2','rombo_3','rombo_4','inimigo'].forEach(imagem);
 const tile=(type,n)=>imagem(TIPOS[type]||'ruin_'+n);
 // As três escotilhas de carga. Na onda 29 é por elas que o casco cede.
 function escotilhas(w){
  const {l,r,t,b}=w.bounds,X=w.w/2,d=min(264,(r-l)*.3);
  return [{x:R(X-d),y:R(t+(b-t)*.3)},{x:R(X),y:R(t+(b-t)*.12)},{x:R(X+d),y:R(t+(b-t)*.3)}];
 }
 // Lugares dos canhões da onda 27, que voltam na luta final.
 function postos(w){
  const {l,r,t,b}=w.bounds;
  return [[.23,.60],[.5,.68],[.77,.60]].map(([u,v])=>({x:R(l+(r-l)*u),y:R(t+(b-t)*v)}));
 }
 function ground(p){
  const {world,c,W,H,T,B,L,X,seed,rand,int,pick,box,poly,line,oval,stroke,ring,grad,halo}=p;
  const sigil=g.MXGround.themes.ship.sigil,origin=R(world.origin.y/2)+6;
  const sky=g.MXGround.sky('ship');
  grad(0,T,['#0a1230','#1c4358','#3f7f86']);
  if(sky.naturalWidth)c.drawImage(sky,X-sky.naturalWidth/2,T-sky.naturalHeight);
  else p.pending=sky;
  const hash=new Uint8Array(65536),gen=world.random(seed^0x2c41d7);
  for(let j=0;j<65536;j++)hash[j]=F(gen()*256);
  const at=(x,y)=>hash[(x&255)+((y&255)<<8)];
  function noise(x,y,k){
   x/=k;y/=k;const i=F(x),j=F(y),u=x-i,v=y-j;
   return ((at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v)/255;
  }
  const rgb=a=>a.map(v=>parseInt(v.slice(1),16)),mad=rgb(M),mar=rgb(MAR),musgo=rgb(['#11171c','#1c2426','#2b3632','#3d483a','#535c46','#6e7553','#8f8f64']);
  const layer=c.createImageData(W,H-T),data=layer.data,tabua=9,borda=L-13,casco=B+21;
  const junta=(i,y)=>{const passo=46+at(i,7)%27,fase=at(i,3)%passo;return (y+fase)%passo};
  for(let y=T;y<H;y++)for(let x=0;x<W;x++){
   const o=((y-T)*W+x)*4;let col;
   if(x<borda||x>=W-borda||y>=casco){
    const n=noise(x*1.1,y*(y>=casco?3:1.3),13)*.6+noise(x,y*2,5)*.4;
    col=mar[max(0,min(5,F(n*4.4+at(x,y)/700)))];
   }else{
    // Tábuas no sentido da proa, cada uma com cor, veio e emenda próprios.
    const i=F((x-X+4096)/tabua),u=(x-X+4096)%tabua,k=junta(i,y);
    const peca=F((y+at(i,3)%(46+at(i,7)%27))/(46+at(i,7)%27)),base=2.35+at(i*3+peca,11)/255*1.55;
    const veio=noise(x*3.1+i*9,y*.32,4),gasto=noise(x,y*1.4,52),d=min(x-L,W-x-L,y-T,B-y);
    let t=base+(veio-.5)*1.7+(gasto-.45)*1.7+at(x,y)/900-max(0,16-d)*.075;
    if(u===0)t=.35;else if(u===1)t+=.75;else if(u===tabua-1)t-=.6;
    if(k===0)t=.2;else if(k===1)t+=.6;
    if((k===3||k===47)&&(u===2||u===6))t=.3;
    const umido=noise(x+90,y*1.5,31)*.8+noise(x,y,6)*.2;
    col=(umido>.69&&u&&k?musgo:mad)[max(0,min(6,F(t)))];
   }
   data[o]=col>>16;data[o+1]=(col>>8)&255;data[o+2]=col&255;data[o+3]=255;
  }
  c.putImageData(layer,0,T);
  c.save();c.beginPath();c.rect(L-2,T,W-2*L+4,B-T+1);c.clip();
  // Poças de água salgada refletindo o luar.
  for(let i=0;i<world.area*4;i++){
   const x=int(L+14,W-L-14),y=int(T+16,B-10),a=int(8,21),b=max(3,R(a*.34));
   if(hypot(x-X,(y-origin)*1.7)<62)continue;
   oval(x,y+1,a,b,'#0c1c28b8');oval(x+int(-7,7),y+2,R(a*.6),max(2,b-1),'#0c1c28b8');oval(x,y,a-2,max(1,b-1),'#1c4a5790');
   for(let j=0;j<4;j++)box(x+int(-a+4,a-6),y+int(-b+1,b-1),int(2,8),1,pick(['#8fe0d088','#bdf5e255','#4f9f9d99']));
   p.motion.push({kind:'poca',x,y,a,b});
  }
  // Marcas de sabre, lascas e pregos soltos.
  for(let i=0;i<W*(B-T)/520;i++){
   const x=int(L,W-L),y=int(T,B);
   if(i%4===0){const u=x+int(-9,9),v=y+int(-6,6);line(x,y+1,u,v+1,'#c39a6a55');line(x,y,u,v,'#170e18b0')}
   else if(i%4===1){box(x,y,int(1,3),1,'#d8b48440');box(x,y+1,int(1,3),1,'#0f0a1466')}
   else box(x,y,1,int(2,7),i%3?'#130c1755':'#d8ac7a2e');
  }
  function corda(x,y,a,n=4){
   for(let j=n;j>0;j--){const k=a*j/n;ring(x,y+1,k,R(k*.52),'#1a1118');ring(x,y,k,R(k*.52),j%2?'#c7a16a':'#9d7a4b')}
  }
  function grade(x,y){
   box(x-24,y-15,49,31,'#0c0810');box(x-23,y-14,47,29,M[4]);box(x-23,y-14,47,2,M[6]);box(x-23,y-14,2,29,M[5]);box(x+22,y-13,2,28,M[2]);
   box(x-19,y-10,39,21,'#060810');
   for(let i=-19;i<20;i+=6)box(x+i,y-10,2,21,M[4]);
   for(let j=-10;j<11;j+=5){box(x-19,y+j,39,2,M[5]);box(x-19,y+j,39,1,M[6]);box(x-19,y+j+2,39,1,'#0a0610')}
   for(const s of [-1,1])for(const v of [-1,1]){box(x+s*21-2,y+v*12-2,5,5,FERRO[1]);box(x+s*21-1,y+v*12-1,2,2,FERRO[3])}
   box(x-3,y+12,7,3,OURO[2]);box(x-3,y+12,7,1,OURO[4]);
  }
  // Rosa dos ventos pintada no centro do convés.
  halo(X,origin,64,38,'#0b0d1c',.62);
  c.save();c.globalAlpha=.62;
  const raio=(a,r)=>[X+cos(a)*r,origin+sin(a)*r*.55];
  for(const [r,k] of [[46,sigil],[43,sigil],[31,OURO[3]],[14,OURO[3]]])ring(X,origin,r,R(r*.55),k);
  for(let j=0;j<32;j++){const a=j*PI/16,[x,y]=raio(a,38);box(x,y,j%4?1:2,1,j%4?sigil:OURO[4])}
  for(let j=0;j<8;j++){
   const a=j*PI/4-PI/2,longo=j%2===0?41:26,cor=j%2?['#3d7c84','#6fd0cc']:['#8a5a24','#ffdc83'];
   poly([...raio(a,longo),...raio(a+.36,11),X,origin],cor[0]);poly([...raio(a,longo),...raio(a-.36,11),X,origin],cor[1]);
  }
  c.restore();ring(X,origin,5,3,OURO[4]);p.motion.push({kind:'seal',x:X,y:origin});
  for(const o of escotilhas(world))grade(R(o.x/2),R(o.y/2));
  // Trilhos dos canhões, no lugar onde eles ficam.
  for(const o of postos(world)){
   const x=R(o.x/2),y=R(o.y/2);
   for(const s of [-1,1]){box(x+s*9-1,y-9,3,22,'#0e0a14aa');box(x+s*9,y-9,1,22,'#9c7a5277')}
   box(x-13,y+12,27,3,M[1]);box(x-13,y+12,27,1,M[5]);
  }
  for(const o of world.props){
   const x=R(o.x/2),y=R(o.y/2);
   if(!['torch','ruin'].includes(o.type))corda(x,y+1,21,2);
   for(let i=0;i<7;i++)box(x+int(-13,13),y+int(-3,5),int(2,4),1,pick([M[1],M[5],'#c7a16a']));
  }
  // O laço de corda no chão é a armadilha desta região.
  c.save();c.globalAlpha=.8;
  for(const o of world.zones){
   const x=R(o.x/2),y=R(o.y/2);corda(x,y,17,3);line(x+17,y,x+27,y-6,'#1a1118',2);line(x+17,y-1,x+27,y-7,'#c7a16a');
  }
  c.restore();c.restore();
  grad(T,17,['#060714c8','#06071400'],L-3,W-2*L+6);
  // Amuradas laterais vistas de cima, com cunhos, cabos e lampiões.
  for(const s of [-1,1]){
   const a=s<0?borda-1:W-L-1;
   box(a,T-3,14,casco-T+4,'#0c0810');box(a+2,T-3,10,casco-T+2,M[3]);box(a+(s<0?2:9),T-3,3,casco-T+2,M[5]);box(a+(s<0?2:11),T-3,1,casco-T+2,M[6]);box(a+6,T-3,1,casco-T+2,M[1]);
   for(let y=T+5,n=0;y<casco-4;y+=27,n++){
    box(a,y-4,14,10,'#0c0810');box(a+1,y-3,12,7,M[4]);box(a+1,y-3,12,1,M[6]);box(a+1,y+3,12,1,M[2]);
    if(n%3===1){const x=a+7;box(x-4,y-14,9,11,'#0c0810');box(x-3,y-13,7,9,OURO[2]);box(x-2,y-12,5,7,'#ffb43f');box(x-1,y-11,3,5,'#fff4c2');box(x-4,y-15,9,2,OURO[3]);p.light(x,y-9,38,'#ff9b3d',.42)}
    else if(n%3===2){for(let j=0;j<4;j++){box(a+2,y+7+j*2,10,1,'#d0ac74');box(a+2,y+8+j*2,10,1,'#4a3323')}}
   }
   for(let y=T;y<casco;y+=int(5,11))p.motion.push({kind:'onda',x:s<0?int(1,borda-4):W-int(3,borda-2),y,l:int(2,5)});
  }
  // Proa: corrimão, costado e o mar por baixo.
  box(0,B+3,W,3,'#0c0810');box(borda,B+3,W-2*borda,19,'#0c0810');
  box(borda+1,B+4,W-2*borda-2,4,M[5]);box(borda+1,B+4,W-2*borda-2,1,M[6]);box(borda+1,B+8,W-2*borda-2,1,M[1]);
  for(let y=B+9;y<casco-1;y++)for(let x=borda+1;x<W-borda-1;x+=3)box(x,y,3,1,M[max(0,min(6,((y-B)%5===0?0:3-F((y-B-9)/6))-(noise(x,F((y-B)/5)*31,17)>.6?1:0)))]);
  box(0,B+3,borda,H-B,MAR[1]);box(W-borda,B+3,borda,H-B,MAR[1]);
  for(let x=borda+13;x<W-borda;x+=31){
   box(x-4,B,9,23,'#0c0810');box(x-3,B+1,7,21,M[4]);box(x-3,B+1,2,21,M[6]);box(x-3,B+1,7,1,OURO[4]);
   if(F(x/31)%2){box(x+9,B+11,11,9,'#0c0810');box(x+10,B+12,9,7,'#05060d');box(x+10,B+10,9,1,OURO[2]);box(x+12,B+14,5,3,FERRO[2]);box(x+12,B+14,5,1,FERRO[4])}
  }
  for(let i=0;i<W/3;i++){const x=int(0,W),y=casco+int(0,3);box(x,y,int(3,11),1,pick(['#cffbea','#7fc7ae','#37867f']))}
  for(let i=0;i<W/9;i++)p.motion.push({kind:'onda',x:int(0,W),y:int(casco+1,H-4),l:int(4,12)});
  grad(B+22,H-B-22,['#04081400','#040814d8']);
  for(let i=0;i<13;i++){c.save();c.globalAlpha=(13-i)*.026;box(i,T,1,H-T,'#050817');box(W-i-1,T,1,H-T,'#050817');c.restore()}
 }
 // Tudo o que se mexe: ondas, reflexo da lua, lampiões e o clarão dos raios.
 function vivo(c,t,map,seen,pool,q,X,T,W,B){
  const w=g.MXWorld,cfg=w.cfg,luz=cfg.lights&&w.quality[0],mexe=cfg.particles&&!cfg.motion;
  const px=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),a,b)};
  for(const o of map.motion){
   if(!seen(o.x,o.y,24))continue;
   if(o.kind==='onda'){
    const k=.5+.5*sin(t*1.7+o.x*.31+o.y*.12);
    c.globalAlpha=.2+.6*k;px(o.x+R(2*sin(t+o.y)),o.y,R(o.l*(.5+k*.7)),1,k>.7?'#d8fff0':'#6bbcab');
   }else if(o.kind==='poca'&&mexe){
    const k=(t*.8+o.x*.37)%1;
    c.globalAlpha=(1-k)*.55;const a=1+k*o.a*.55,b=max(1,a*.36),x=o.x+sin(o.x)*o.a*.3,y=o.y;
    px(x-a*.6,y-b,a*1.2,1,'#b9f4e4');px(x-a*.6,y+b,a*1.2,1,'#7cc4bb');px(x-a,y,1,1,'#b9f4e4');px(x+a,y,1,1,'#b9f4e4');
   }
  }
  c.globalAlpha=1;
  if(!seen(X,T-20,W))return;
  if(seen(X,T-68,70)&&luz)pool(c,X,T-68,62,'#bdf5dd',.2+.03*sin(t*.7));
  // O mar do horizonte fica entre a linha d'água e a amurada, fora do castelo de popa.
  for(let j=0;j<90*max(.4,q);j++){
   const lado=j%2?1:-1,d=108+(j*61.7)%max(60,W*.5-90),x=X+lado*d,y=T-47+(j*37%27);
   if(!seen(x,y,14))continue;
   const k=(t*(.32+j%4*.05)+j*.37)%1;c.globalAlpha=.75*sin(k*PI);
   px(x+7*k*lado,y,1+R(7*sin(k*PI)*(y-T+52)/30),1,j%5?'#6fbfb2':'#d9fff0');
  }
  c.globalAlpha=1;
  for(const s of [-1,1]){
   const x=X+s*92,y=T-84,k=.5+.5*sin(t*7+s*2)*sin(t*2.3);
   if(luz)pool(c,x,y,24+k*4,'#ffae4a',.5+.16*k);
   px(x-1,y-2-R(k),2,4+R(k),'#fff7cf');
   for(const d of [39,73]){if(luz)pool(c,X+s*d,T-30,19,'#ff9f3b',.2+.07*sin(t*3+d*s))}
  }
  // Raio distante: clareia o céu, nunca o convés, e respeita "reduzir clarões".
  if(mexe&&cfg.flash){
   const ciclo=t%11.5,forte=ciclo<.09||ciclo>.19&&ciclo<.3;
   if(forte){
    const n=F(t/11.5),x0=X+((n*173)%2?1:-1)*(130+(n*97)%130);
    c.globalAlpha=.16;px(X-W/2,0,W,T-47,'#cffff2');c.globalAlpha=.9;
    let x=x0,y=4;for(let i=0;y<T-50;i++){const u=x+((n*31+i*47)%15)-7,v=y+6+(i*13+n)%7;const m=max(A(u-x),v-y);for(let j=0;j<=m;j++)px(x+(u-x)*j/m,y+(v-y)*j/m,i<4?2:1,1,'#effffb');x=u;y=v}
    c.globalAlpha=1;
   }
  }
 }
 g.MXShipGround={ground,vivo,tile,imagem,escotilhas,postos};
})(globalThis);
