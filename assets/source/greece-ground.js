// Arena das Górgonas: lajes de mármore em anéis, o círculo entalhado no centro e a plateia em volta.
// Mesma grade das outras regiões: um pixel de cenário vale duas unidades de jogo.
// A arte vem de scripts/build-grecia.cjs.
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,PI}=Math;
 const P=['#0b0817','#1a1530','#2f2849','#4c4366','#736989','#a197ab','#d2c6cb','#f8efe0'],LAJE=['#0c0918','#171329','#231e3b','#322b50','#443c67','#5c5381','#7f75a4'];
 const OURO=['#33200f','#6e4720','#ad7c2e','#e3b451','#fff0b8'],MAGIA=['#3c1a78','#7a3fd6','#b86cff','#efd2ff'];

 const pecas={},NOMES=['vault','shrine','rune','ruin_0','ruin_1','ruin_2','mosaico','selo','plateia','gente','estandartes','vulto','abrigo','idolo','jogados'];
 function imagem(nome){if(!pecas[nome]){const im=new Image();im.src='assets/grecia/'+nome+'.png';pecas[nome]=im}return pecas[nome]}
 if(typeof Image==='function')NOMES.forEach(imagem);
 const tile=(type,n)=>imagem(['vault','shrine','rune'].includes(type)?type:'ruin_'+n);
 /* ── Torcida ── `animo` sobe com os lances da luta e esfria sozinho; a onda corre a arquibancada de tempos em tempos. */
 let animo=0,ultimo=0,assiste=true;
 const vibra=n=>{animo=min(1,animo+n)},calma=()=>{animo=0};
 // O trono de onde ela assiste: ocupado até a Medusa descer para a areia.
 const trono=v=>{assiste=v};
 /* Três nichos no meio da arena onde as estátuas de abrigo se erguem na luta contra a Medusa. */
 function abrigos(w){
  const {l,r,t,b}=w.bounds,livre=(x,y)=>!w.props.some(o=>hypot(o.x-x,(o.y-y)*1.15)<84);
  return [[.24,.52],[.5,.8],[.76,.52]].map(([u,v])=>{
   for(const [a,k] of [[0,0],[.07,0],[-.07,0],[0,-.1],[.1,-.06],[-.1,-.06],[.14,0],[-.14,0],[0,.08]]){const x=R(l+(r-l)*(u+a)),y=R(t+(b-t)*(v+k));if(livre(x,y))return {x,y}}
   return {x:R(l+(r-l)*u),y:R(t+(b-t)*v)};
  });
 }
 /* Onde os três ídolos da onda 34 brotam. */
 function idolos(w){const {l,r,t,b}=w.bounds;return [[.13,.3],[.87,.3],[.5,.36]].map(([u,v])=>({x:R(l+(r-l)*u),y:R(t+(b-t)*v)}))}
 function ground(p){
  const {world,c,W,H,T,B,L,X,seed,rand,int,pick,box,line,oval,grad,halo}=p;
  const origin=R(world.origin.y/2)+6,sky=g.MXGround.sky('greece'),mosaico=imagem('mosaico'),gente=imagem('gente');
  for(const im of [sky,mosaico,gente])if(!im.naturalWidth){p.pending=im;break}
  grad(0,T,['#070512','#1d133f','#542f7c']);
  if(sky.naturalWidth)c.drawImage(sky,X-sky.naturalWidth/2,T-sky.naturalHeight);
  const hash=new Uint8Array(65536),gen=world.random(seed^0x51c3a9);for(let j=0;j<65536;j++)hash[j]=F(gen()*256);
  const at=(x,y)=>hash[(x&255)+((y&255)<<8)];
  function noise(x,y,k){x/=k;y/=k;const i=F(x),j=F(y),u=x-i,v=y-j;return ((at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v)/255}
  const rgb=a=>a.map(v=>parseInt(v.slice(1),16)),laje=rgb(LAJE),pedra=rgb(P),filete=rgb(['#4f3a3a','#7d5c3c']),layer=c.createImageData(W,H-T),data=layer.data;
  const muro=L-12,frente=B+13,E=.56,RAIO=102,ANEL=27,FIOS=[RAIO+ANEL*2,RAIO+ANEL*5];
  for(let y=T;y<H;y++)for(let x=0;x<W;x++){
   const o=((y-T)*W+x)*4;let col;
   if(x<muro||x>=W-muro){ // Degraus da arquibancada lateral, vistos de cima.
    const d=x<muro?muro-1-x:x-W+muro,q=d%8,t=(q===0?4.4:q===1?3.4:1.7)+(noise(x,y,9)-.5)*1.2-d*.05-(y%31===0?1:0);col=pedra[max(0,min(5,F(t)))];
   }else if(y>=frente){col=pedra[max(0,min(3,F(1.4+noise(x,y,7)*1.2-(y-frente)*.05)))]}
   else{
    // Anéis de lajes que se abrem a partir do círculo, como o piso de um anfiteatro.
    const u=x-X,v=(y-origin)/E,d=hypot(u,v)||1,borda=min(x-L,W-1-x-L,y-T,B-1-y),k=max(0,F((d-RAIO)/ANEL)),dentro=RAIO+k*ANEL,peso=hypot(u,v/E)/d;
    const meio=dentro+ANEL/2,n=max(8,R(meio*2*PI/50)),volta=(Math.atan2(v,u)/(PI*2)+1+(k%2)*.5/n)*n,i=F(volta),f=volta-i,larg=d*2*PI/n,ru=hypot(v,u/E)/d;
    const j1=(d-dentro)/peso,j2=f*larg/ru,j3=(1-f)*larg/ru,peca=at(i*7+k*31,k*13+5),gasto=noise(x,y*1.5,74),veio=noise(x*1.2+i*31,y*2.4+k*17,15);
    let t=3.35+(peca/255-.5)*1.5+(gasto-.5)*.9+(veio>.74?.4:0)-min(1,max(0,d-150)*.0044);
    if(borda<9)t=borda<1?1:borda===8?.7:2.7+((x<L+9||x>=W-L-9?y:x)%26===0?-1.2:0);
    else if(j1<1||j2<.9)t=.9;else if(j1<2||j2<1.8)t+=1;else if(j3<.9||(dentro+ANEL-d)/peso<1)t-=.8;
    // Uma em cada nove lajes rachou de canto a canto.
    if(borda>9&&peca%9===0&&A((d-dentro)-ANEL*(.2+f*.6)-sin(f*17+i)*2.4)<.8)t=1.1;
    col=laje[max(0,min(6,F(t)))];
    // Dois fios de bronze embutidos marcam os anéis.
    if(borda>9)for(const r of FIOS){const q=(d-r)/peso;if(q>=0&&q<1&&noise(x,y,13)>.3)col=filete[noise(x+9,y,29)>.5?1:0]}
   }
   data[o]=col>>16;data[o+1]=(col>>8)&255;data[o+2]=col&255;data[o+3]=255;
  }
  c.putImageData(layer,0,T);
  c.save();c.beginPath();c.rect(L-3,T,W-2*L+6,B-T+4);c.clip();
  // O círculo entalhado; a luz dos sulcos é desenhada em vivo().
  halo(X,origin,150,86,'#7a3fd6',.16);
  if(mosaico.naturalWidth)c.drawImage(mosaico,X-104,origin-59);
  p.motion.push({kind:'selo',x:X,y:origin});
  // Fendas por onde a magia respira.
  for(let i=0;i<world.area*1.3;i++){
   let x=int(L+30,W-L-30),y=int(T+26,B-22);if(hypot(x-X,(y-origin)*1.7)<138||world.props.some(o=>hypot(o.x/2-x,o.y/2-y)<26))continue;const pts=[];
   for(let j=0,a=rand()*6.28;j<6;j++){const u=x+cos(a)*int(4,9),v=y+sin(a)*int(2,5);line(x,y-1,u,v-1,'#0b0817',2);line(x,y,u,v,j%3===1?MAGIA[2]:MAGIA[1]);line(x,y+1,u,v+1,'#3c1a78aa');pts.push(x,y);x=u;y=v;a+=(rand()-.5)*1.4}
   halo(pts[4],pts[5],26,15,'#8a3fd6',.16);p.motion.push({kind:'fenda',x:pts[4],y:pts[5],pts});
  }
  // Pétalas que caem da arquibancada e se juntam perto dos muros.
  for(let i=0;i<world.area*9;i++){const lado=rand()<.5,cx=lado?(rand()<.5?int(L+14,L+46):int(W-L-46,W-L-14)):int(L+30,W-L-30),cy=lado?int(T+20,B-14):rand()<.5?int(T+12,T+22):int(B-20,B-12);for(let j=0;j<4;j++){const x=cx+int(-9,9),y=cy+int(-4,4);box(x,y,2,1,pick(['#7a1f38','#a02c44','#c4485a']));if(j%2)box(x+1,y+1,1,1,'#3d1026')}}
  for(const o of world.props){const x=R(o.x/2),y=R(o.y/2);oval(x,y+2,17,7,'#08061277');for(let i=0;i<5;i++)box(x+int(-15,15),y+int(-3,6),int(1,3),1,pick([LAJE[1],LAJE[5],P[4]]))}
  // A armadilha daqui: um selo de serpente entalhado na laje.
  c.save();c.globalAlpha=.85;
  for(const o of world.zones){const x=R(o.x/2),y=R(o.y/2);oval(x,y,20,12,LAJE[0]);oval(x,y,19,11,OURO[1]);oval(x,y,18,10,LAJE[1]);for(let j=0;j<60;j++){const k=j/59,a=k*PI*3.5,r=15.5*(1-k*.82),g=j%5<3;box(x+cos(a)*r,y+sin(a)*r*.56+1,2,1,LAJE[0]);box(x+cos(a)*r,y+sin(a)*r*.56,j<5?3:2,j<5?2:1,j<5?'#7fb89a':g?'#457a6e':'#2f5656')}box(x+15,y-1,1,1,'#ffd23f')}
  c.restore();c.restore();
  // Sombra do muro do fundo, a luz das tochas dele e o clarão do eclipse que escorre por cima.
  grad(T,24,['#070512d8','#07051200'],L-3,W-2*L+6);for(const d of [-440,-372,-264,-182,-84,84,182,264,372,440])if(X+d>L&&X+d<W-L)halo(X+d,T+7,46,20,'#ff9a45',.2);
  for(const [u,w,q] of [[.2,34,130],[.36,42,150],[.7,30,-120],[.86,36,-140]])for(let y=T;y<B;y+=1){const k=(y-T)/(B-T);c.globalAlpha=.045*(1-k*.8);box(W*u+q*k-w/2,y,R(w*(1+k*.7)),1,'#bfa4ff')}c.globalAlpha=1;
  // Muros laterais vistos de cima, com tocheiros.
  for(const s of [-1,1]){
   const a=s<0?muro:W-L,dentro=s<0?a+9:a;
   box(a,T-2,12,frente-T+2,P[0]);box(a+1,T-2,10,frente-T+1,P[3]);box(s<0?a+1:a+10,T-2,1,frente-T,P[2]);box(s<0?a+8:a+2,T-2,1,frente-T,P[5]);box(s<0?a+9:a+1,T-2,1,frente-T,P[6]);box(dentro+(s<0?1:0),T,2,frente-T,P[1]);
   for(let y=T+9,n=0;y<frente-4;y+=13,n++){box(a+2,y,7,1,P[1]);box(a+2,y+1,7,1,P[4]);
    if(n%6===2){const x=a+5;box(x-4,y-7,9,8,P[0]);box(x-3,y-6,7,5,OURO[1]);box(x-3,y-6,7,1,OURO[3]);p.spark(x,y-6,'#ffb347','flame');p.light(x,y-8,46,'#ff9a45',.4)}}
  }
  // Mureta da frente.
  box(0,B+3,W,2,P[0]);box(muro,B+4,W-2*muro,9,P[3]);box(muro,B+4,W-2*muro,1,P[6]);box(muro,B+5,W-2*muro,1,P[5]);box(muro,B+6,W-2*muro,1,P[2]);box(muro,B+12,W-2*muro,1,P[0]);
  for(let x=muro+3;x<W-muro;x+=6)box(x,B+8,3,3,P[2]),box(x,B+8,3,1,P[4]);
  for(let x=muro+28;x<W-muro;x+=57){box(x-5,B+1,11,13,P[0]);box(x-4,B+2,9,11,P[4]);box(x-4,B+2,9,1,P[6]);box(x-4,B+3,1,10,P[5]);box(x-2,B+5,5,5,OURO[1]);box(x-1,B+6,3,3,OURO[3]);box(x,B+7,1,1,MAGIA[1])}
  // Plateia: a de base fica pintada; quem levanta é desenhado por cima em vivo().
  if(gente.naturalWidth){
   for(let y=T+6;y<frente-2;y+=9)for(let k=0;k<2;k++)for(const s of [-1,1]){if(rand()<.16)continue;const x=(s<0?muro-14-k*8:W-muro+5+k*8)-5,n=int(0,11),yy=y+(k?4:0)+int(-1,1);if(x<-9||x>W-6)continue;c.drawImage(gente,n*16,0,16,18,x,yy-16,16,18);p.motion.push({kind:'gente',x:x+8,y:yy-8,sx:n*16,a:x,b:yy-16,fase:rand()*9})}
   for(let x=-4;x<W;x+=13){if(rand()<.08)continue;const n=int(0,7),u=x+int(-2,2),v=B+9+int(0,3);c.drawImage(gente,n*24,54,24,20,u,v,24,20);p.motion.push({kind:'costas',x:u+12,y:v+10,sx:n*24,a:u,b:v,fase:rand()*9})}
  }
  grad(B+16,H-B-16,['#07051200','#07051288']);
  for(let i=0;i<12;i++){c.save();c.globalAlpha=(12-i)*.03;box(i,T,1,H-T,'#070512');box(W-i-1,T,1,H-T,'#070512');c.restore()}
 }
 /* Tudo o que se mexe: torcida, estandartes, o vulto no trono, as fendas e o selo. */
 function vivo(c,t,map,seen,pool,q,X,T,W,B){
  const w=g.MXWorld,cfg=w.cfg,luz=cfg.lights&&w.quality[0],mexe=cfg.particles&&!cfg.motion,dt=max(0,min(.1,t-ultimo));ultimo=t;animo=max(0,animo-dt*.2);
  const px=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),a,b)},acaso=(i,k)=>{const n=sin(i*127.1+k*311.7)*43758.5453;return n-F(n)};
  const gente=imagem('gente'),passo=F(t*5),onda=(t%13)*210-260;
  /* Quadro de cada um: 0 sentado, 1 e 2 de pé. */
  const quadro=(i,x,fase)=>{const d=onda-x;if(d>0&&d<62)return d<34?1:2;return acaso(i,F(t*2.1+fase))<animo*.95+.035?1+((passo+F(fase))&1):0};
  for(const o of map.motion){
   if(!seen(o.x,o.y,28))continue;
   if(o.kind==='gente'&&mexe){const f=quadro(o.a+o.b*7,o.x<W/2?-40:W+40,o.fase);if(f&&gente.naturalWidth)c.drawImage(gente,o.sx,f*18,16,18,o.a,o.b,16,18)}
   else if(o.kind==='costas'&&mexe){const f=quadro(o.a*3+1,o.x,o.fase);if(f&&gente.naturalWidth)c.drawImage(gente,o.sx,54+f*20,24,20,o.a,o.b,24,20)}
   else if(o.kind==='fenda'){
    const k=.5+.5*sin(t*1.6+o.x*.13);c.globalAlpha=.25+.55*k;for(let j=2;j<o.pts.length;j+=2)px((o.pts[j]+o.pts[j-2])/2,(o.pts[j+1]+o.pts[j-1])/2,2,1,k>.7?'#f0ccff':'#c06bff');
    if(mexe)for(let j=0;j<3;j++){const u=(t*.42+j*.37+o.x*.61)%1;c.globalAlpha=(1-u)*.7;px(o.pts[(j*4)%o.pts.length]+sin(t*2+j*3)*2,o.y-u*17,1,2,'#d79bff')}
   }else if(o.kind==='selo'){
    const k=.5+.5*sin(t*1.3),brilha=imagem('selo'),x=o.x-104,y=o.y-59;if(luz)pool(c,o.x,o.y,74,'#8a4bf0',.15+.08*k);
    if(brilha.naturalWidth){
     c.globalAlpha=.2+.24*k;c.drawImage(brilha,x,y);
     // Uma onda de luz passa por cima do entalhe, de fatia em fatia.
     if(!cfg.motion){const f=(t*46)%300-46;for(let i=0;i<5;i++){const a=R(f+i*9);if(a<0||a>199)continue;c.globalAlpha=.16+.13*(2-A(i-2));c.drawImage(brilha,a,0,9,118,x+a,y,9,118)}}
    }
    // Centelhas que se soltam dos aros e sobem.
    if(mexe)for(let j=0;j<14;j++){const u=(t*(.22+j%3*.05)+j*.371)%1,a=j*2.4+F(t*(.22+j%3*.05)+j*.371)*1.7,r=j%2?98:70;c.globalAlpha=(1-u)*.85;px(o.x+cos(a)*r,o.y+sin(a)*r*.56-u*26,j%4?1:2,j%4?2:1,j%3?'#c98fff':'#f3e0ff')}
   }
  }
  c.globalAlpha=1;
  if(!seen(X,T-40,W))return;
  const topo=T-135,plateia=imagem('plateia'),esq=X-504;
  if(luz)pool(c,X,topo+118,30,'#a65cff',.16+.05*sin(t*1.7));
  // A coroa do eclipse respira: doze lâminas em volta do aro, sem tocar no disco.
  if(seen(X-150,topo+29,50))for(let i=0;i<12;i++){const a=i*PI/6+.13,l=5+4*(.5+.5*sin(t*1.4+i*2.3));for(let j=0;j<l;j++){c.globalAlpha=.6*(1-j/l);px(X-150+cos(a)*(18.5+j),topo+29+sin(a)*(18.5+j),1,1,j<3?'#fff0c8':'#d3a8ff')}}c.globalAlpha=1;
  // A onda da torcida: fatias de 14 colunas trocam de quadro sem cortar ninguém ao meio.
  if(mexe&&plateia.naturalWidth)for(let i=0;i<72;i++){const x=esq+i*14;if(!seen(x+7,T-60,60))continue;const f=quadro(i,x,i*1.7);if(f)c.drawImage(plateia,i*14,(f-1)*92,14,92,x,topo+28,14,92)}
  const pano=imagem('estandartes');if(pano.naturalWidth)for(const [d,n,y] of [[-262,0,46],[-104,1,50],[104,0,50],[262,1,46],[-366,1,40],[366,0,40]]){const x=X+d;if(seen(x,T-70,40))c.drawImage(pano,(cfg.motion?0:F(t*6+A(d)*.05)%6)*18,n*46,18,46,x-9,topo+y,18,46)}
  const vulto=imagem('vulto');if(assiste&&vulto.naturalWidth){const f=cfg.motion?0:F(t*5)%8;if(luz)pool(c,X,topo+76,26,'#8a3fd6',.2);c.drawImage(vulto,(f===6&&F(t*5/8)%3?5:f)*64,0,64,44,X-32,topo+52,64,44)}
  if(luz)for(const d of [-440,-372,-264,-182,-84,84,182,264,372,440]){const x=X+d;if(seen(x,T-18,30))pool(c,x,T-20,22,'#ff9a45',.24+.08*sin(t*6+d))}
  const chama=[-440,-372,-264,-182,-84,84,182,264,372,440];for(const d of chama){const x=X+d;if(!seen(x,T-18,12))continue;const k=1+.3*((d/504)**2),y=R(T-13*k)-3;for(let j=-2;j<=2;j++){const h=R((3-A(j))*(1.6+.6*sin(t*11+j*2.3+d)));px(x+j,y-h,1,h,j?'#ff8a3a':'#ffe08a')}}
 }
 g.MXGreciaChao={ground,vivo,tile,imagem,abrigos,idolos,vibra,calma,trono,get animo(){return animo}};
})(globalThis);
