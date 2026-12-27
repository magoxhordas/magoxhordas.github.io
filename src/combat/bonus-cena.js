/* Desenho dos bônus da vila na partida: sarça e raízes dos Espinhos, descarga do Trovão, rastro do
   Solado de Ferro, bigorna, saco de moedas, troféu e os Ecos da Hidra e da Medusa.
   As regras moram em bonus-da-vila.js, que entrega a lista de efeitos com o tempo de cada um; aqui
   só se escolhe o quadro e a camada. As peças vêm de scripts/build-bonus.cjs, já com 1 pixel de
   arte por pixel do mundo. Sem a folha, a luta segue igual e só o desenho falta. */
(function(g){
'use strict';
const {abs,atan2,cos,floor:F,hypot,max,min,PI,round:R,sign,sin,sqrt}=Math;
let folha=null,pronta=false,vez=0;
function baixa(){
 if(folha||typeof Image==='undefined'||!g.MXBonusAtlas)return;
 const im=folha=new Image(),ok=()=>{pronta=true};
 im.onload=()=>(im.decode?.()||Promise.resolve()).then(ok,ok);
 im.onerror=()=>{folha=null;if(vez<7)g.setTimeout(baixa,min(8000,600*2**vez++))};
 im.src='assets/effects/bonus.png'+(vez?'?r='+vez:'');
}
const sorte=(n,s=0)=>{const x=sin(n*127.1+s*311.7)*43758.5453;return x-F(x)},mist=(a,b,k)=>a+(b-a)*k,um=v=>max(0,min(1,v));
const suave=k=>k*k*(3-2*k),sai=k=>1-(1-k)**2.2;
/* Quanto dura cada quadro, em milésimos: preparo curto, impacto que segura, saída solta. */
const T={
 sarca:[45,45,50,70,80,80,90,100],raizes:[45,45,55,70,70,80,80,75,70],descarga:[40,55,55,55,55,70,70,70],
 trilho:[50,60,80,100,120,150,170,170],poeira:[40,50,60,70,80,80,80,80],cabeca:[45,45,40,70,70,60,70,60,50],
 dentada:[45,40,35,60,60,60,70,80],onda:[60,70,80,110,130,110,90,90],rei:[70,80,90,150,190,190,120,110],
 bigorna:[90,90,110,60,70,110,110,60,90,150,120,90,90],saco:[120,70,90,90,130,110,110,90],
 gorgona:[80,110,240,130,130,110,140],
 nasce:[70,80,90,100,80],vive:[260,260,260,110,150,150]
};
const soma=l=>l.reduce((a,b)=>a+b,0),DURA=Object.fromEntries(Object.entries(T).map(([k,l])=>[k,soma(l)]));
const quadro=(l,ms)=>{let i=0;while(i<l.length-1&&ms>=l[i])ms-=l[i++];return i};
/* Uma peça com o pé em (x, y). lado e vira espelham. */
function peca(c,nome,i,x,y,lado=1,vira=1){
 const [sx,sy,w,h,ax,ay,n]=g.MXBonusAtlas[nome];i=max(0,min(n-1,i));x=R(x);y=R(y);
 if(lado>0&&vira>0){c.drawImage(folha,sx+i*(w+1),sy,w,h,x-ax,y-ay,w,h);return}
 c.save();c.translate(x,y);c.scale(lado<0?-1:1,vira<0?-1:1);c.drawImage(folha,sx+i*(w+1),sy,w,h,-ax,-ay,w,h);c.restore();
}
const ponto=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),w,h)};
const pes=e=>e.y+(e.radius||14),olha=pl=>pl._ladoBonus||1;
/* Direção em três desenhos (deitado, diagonal, em pé) mais os espelhos. */
const rumo=(dx,dy)=>({n:R(atan2(abs(dy),abs(dx))/(PI/4)),lado:dx<-.01?-1:1,vira:dy<-.01?-1:1});

/* ═══ Raio ═══ fio-guia, descarga com ramos, segundo clarão e os pedaços que se apagam. */
function traca(c,p,w,cor,ate=1,falha=0,s=0){
 c.fillStyle=cor;const h=w>>1,fim=(p.length-1)*ate;
 for(let i=0;i<fim;i++){
  if(falha&&sorte(i,s)<falha)continue;
  const [x,y]=p[i],[u,v]=p[i+1],n=max(1,F(max(abs(u-x),abs(v-y))/max(1,w-1)));
  for(let j=0;j<=n;j++)c.fillRect(R(x+(u-x)*j/n)-h,R(y+(v-y)*j/n)-h,w,w);
 }
}
function caminho(x,y,u,v,s,salto=0,torto=9){
 const d=hypot(u-x,v-y)||1,n=max(4,R(d/15)),nx=-(v-y)/d,ny=(u-x)/d,p=[];
 for(let i=0;i<=n;i++){const k=i/n,z=i&&i<n?(sorte(i,s)*2-1)*torto:0;p.push([x+(u-x)*k+nx*z,y+(v-y)*k+ny*z-sin(k*PI)*salto])}
 return p;
}
function raio(c,o){
 const {x,y,u,v,s,ms}=o,salto=o.ceu?0:min(38,hypot(u-x,v-y)*.24),p=caminho(x,y,u,v,s,salto);
 if(ms<45){traca(c,p,3,'#2b4fd0',ms/45);traca(c,p,1,'#cfeeff',ms/45);return}
 const cheio=ms<150||(g.MXWorld?.cfg.flash!==false&&ms>=200&&ms<265);
 if(cheio){
  const q=ms<150?p:caminho(x,y,u,v,s+7,salto,12),m=F(q.length*.34),b=F(q.length*.68),forte=ms<150;
  const ramos=[[m,1],[b,-1]].map(([i,l])=>{const [a,e]=q[max(1,i)],t=atan2(v-y,u-x)+l*(.7+sorte(i,s)*.5);return caminho(a,e,a+cos(t)*(22+18*sorte(i,s+1)),e+sin(t)*(20+16*sorte(i,s+2)),s+i,0,6)});
  for(const r of ramos){traca(c,r,3,'#2b4fd0');traca(c,r,1,'#cfeeff')}
  traca(c,q,forte?7:5,'#2b4fd0');traca(c,q,forte?5:3,'#6fbcff');traca(c,q,forte?3:1,'#ffffff');return;
 }
 if(ms<200){traca(c,p,3,'#3a66d8');traca(c,p,1,'#cfeeff');return}
 const f=um((ms-265)/195);traca(c,p,f<.4?3:2,f<.5?'#3a66d8':'#1c2a78',1,.25+f*.75,s);if(f<.5)traca(c,p,1,'#6fbcff',1,.4+f,s);
}

/* ═══ Armas nas mãos do ferreiro ═══ o ícone da arma, frio ou em brasa, pintado uma vez. */
const icones=new Map();
function icone(id,quente){
 const chave=id+(quente?'*':'');if(icones.has(chave))return icones.get(chave);
 if(!g.VigilIcons?.has?.(id))return null;
 const cv=document.createElement('canvas'),q=cv.getContext('2d');cv.width=cv.height=26;g.VigilIcons.paint(q,id,1,1,1,{halo:false});
 if(quente){q.globalCompositeOperation='source-atop';q.globalAlpha=.72;q.fillStyle='#ff7a1c';q.fillRect(0,0,26,26);q.globalAlpha=.55;q.fillStyle='#ffe08a';q.fillRect(0,0,26,13)}
 if(icones.size>24)icones.delete(icones.keys().next().value);icones.set(chave,cv);return cv;
}
/* giro: 1 de frente, 0 de perfil, como uma moeda no ar. k: quantos pixels do mundo por pixel do ícone. */
function arma(c,id,quente,x,y,giro=1,k=1){
 const cv=icone(id,quente);if(!cv)return;const h=R(26*k),w=max(4,R(h*abs(giro)));
 if(giro<0){c.save();c.translate(R(x),0);c.scale(-1,1);c.drawImage(cv,-(w>>1),R(y)-(h>>1),w,h);c.restore()}else c.drawImage(cv,R(x)-(w>>1),R(y)-(h>>1),w,h);
}
/* Riscos curtos que abrem em leque a partir de um ponto. */
function brilho(c,x,y,k,cor,raio=17,n=8){
 if(k<=0||k>=1)return;const r=raio*(.55+.75*sai(k)),l=max(1,R(6*(1-k)));
 for(let i=0;i<n;i++){const a=i*2*PI/n+PI/8,m=i%2?1:.78;for(let j=0;j<l;j++)ponto(c,x+cos(a)*(r*m+j*1.4),y+sin(a)*(r*m+j*1.4),i%2?1:2,i%2?1:2,j<l/2?'#fffbe0':cor)}
}
const FORJA={sai:700,mostra:1020,entra:1480,aceso:1640};
function armaDaForja(c,o){
 const {ms,pl,id}=o;if(!id)return;const mesaX=o.x-3,mesaY=o.y-41;
 if(ms<FORJA.sai){
  if(o.dupla&&ms<350){const k=suave(um((ms-60)/230));for(const l of [-1,1])arma(c,id,false,mesaX+l*mist(46,5,k),mesaY-mist(64,0,k*k)-sin(k*PI)*8,l*mist(.3,1,k))}
  else if(ms>=90)arma(c,id,true,mesaX,mesaY+(ms>=350&&ms<420?2:0));
  return;
 }
 const alto=pl.y-80;
 if(ms<FORJA.mostra){const k=(ms-FORJA.sai)/(FORJA.mostra-FORJA.sai),u=suave(k);arma(c,id,k<.55,mist(mesaX,pl.x,u),mist(mesaY,alto,u)-sin(k*PI)*30,cos(k*PI*4),k<.55?1:2);for(let i=1;i<4;i++){const z=max(0,k-i*.07),w=suave(z);ponto(c,mist(mesaX,pl.x,w)+sorte(i,F(ms/40))*8-4,mist(mesaY,alto,w)-sin(z*PI)*30+6,2,2,i%2?'#ffd65a':'#ee5a1c')}return}
 if(ms<FORJA.entra){const k=(ms-FORJA.mostra)/(FORJA.entra-FORJA.mostra);brilho(c,pl.x,alto,um(k*1.7),o.cor,27,12);arma(c,id,false,pl.x,alto+R(sin(k*PI*2)*2),1,2);return}
 if(ms<FORJA.aceso){const k=(ms-FORJA.entra)/(FORJA.aceso-FORJA.entra);for(let i=0;i<4;i++)ponto(c,pl.x-4+i*3,mist(alto,pl.y-14,k*k)-16-i%2*6,2,9,i%2?'#fffbe0':o.cor);arma(c,id,false,pl.x,mist(alto,pl.y-14,k*k),1,k<.5?2:1)}
}

/* ═══ Troféu ═══ a relíquia arde, racha e o fogo entra no corpo. */
const TROFEU={surge:180,racha:950,volta:1230,aceso:1560};
function reliquia(c,o){
 const {ms,pl,id}=o,[sx,sy,w,h,ax]=g.MXBonusAtlas['reliquia_'+id],x=pl.x,y=pl.y-66;
 if(ms<TROFEU.racha){
  const fogo=um(ms/TROFEU.surge),[fx,fy,fw,fh,fax,fay,fn]=g.MXBonusAtlas.labareda,alto=max(1,R(fh*fogo)),i=F(ms/75)%fn;
  c.drawImage(folha,fx+i*(fw+1),fy+fh-alto,fw,alto,R(x)-fax,R(y)+9-alto+(fh-1-fay),fw,alto);
  if(ms>=TROFEU.surge*.6){const k=um((ms-TROFEU.surge*.6)/160),treme=ms>TROFEU.racha-190?(F(ms/36)%2?1:-1):0;peca(c,'reliquia_'+id,0,x+treme,y+4-sin(k*PI)*7+R(sin(ms/170)));}
  brilho(c,x,y-10,um((ms-240)/420),'#ffab3c',25,10);return;
 }
 // Lascas de 5 pixels: abrem, param no ar e correm para o peito.
 const abre=sai(um((ms-TROFEU.racha)/(TROFEU.volta-TROFEU.racha))),e=5;
 for(let j=0,n=0;j<h;j+=e)for(let i=0;i<w;i+=e,n++){
  const dx=i-ax+e/2,dy=j-h*.55,X=x+dx*(1+abre*1.5)+(sorte(n,3)-.5)*18*abre,Y=y+4-h+j+dy*abre*1.1-(6+10*sorte(n,5))*abre,k=um((ms-TROFEU.volta-sorte(n,7)*130)/300);
  if(k>=1)continue;
  if(k<=.05){c.drawImage(folha,sx+i,sy+j,min(e,w-i),min(e,h-j),R(X-e/2),R(Y),min(e,w-i),min(e,h-j));continue}
  const u=k*k,s=k<.5?3:2;ponto(c,mist(X,x,u)+sin(k*PI)*sign(dx||1)*9,mist(Y,pl.y-14,u),s,s,k<.35?'#fffbe0':k<.7?'#ffab3c':'#ee5a1c');
 }
 if(ms<TROFEU.racha+110)brilho(c,x,y-10,um((ms-TROFEU.racha)/110),'#ee5a1c',22,12);
}

/* ═══ Moedas do Crédito ═══ */
const CREDITO={solta:380,passo:42,voo:430,n:10};
function moedas(c,o){
 for(let i=0;i<CREDITO.n;i++){
  const k=(o.ms-CREDITO.solta-i*CREDITO.passo)/CREDITO.voo;if(k<=0||k>=1)continue;
  const u=k*k*(3-2*k),x=mist(o.x+(sorte(i,2)-.5)*14,o.pl.x,u),y=mist(o.y-22,o.pl.y-16,u)-sin(k*PI)*(26+18*sorte(i,4));
  if(k>.2)ponto(c,x-sign(o.pl.x-o.x)*7,y+2,3,1,'#ffd65a');
  peca(c,'moeda',(F(o.ms/45)+i)%6,x,y);
 }
}

/* ═══ Maré ═══ */
const MARE={cresce:620,raio0:34,achata:.8,n:18};
const raioDaMare=(o,ms)=>MARE.raio0+(o.raio-MARE.raio0)*sai(um(ms/MARE.cresce));
const passouEm=(o,d)=>MARE.cresce*(1-(1-um((d-MARE.raio0)/(o.raio-MARE.raio0)))**(1/2.2));

/* ═══ Ecos da Medusa ═══ */
/* Olhar de Pedra: o facho sai dos dois olhos e para no peito do inimigo. */
function facho(c,o){
 const {ms,pl,alvo}=o,k=ms-430;if(k<0||k>250||!alvo)return;
 if(!alvo.dead){o.u=alvo.x;o.v=alvo.y-8}if(o.u===undefined)return;
 const some=k>150,x=pl.x-o.lado*10,y=pl.y-46;
 for(const s of [-3,3])for(const [w,cor] of some?[[1,'#c06bff']]:[[5,'#6a2ab0'],[3,'#c06bff'],[1,'#ffffff']])traca(c,[[x+s,y],[mist(x+s,o.u,.5),mist(y,o.v,.5)],[o.u+s*.4,o.v]],w,cor,um(k/70),some?.45:0,F(k/40));
}
/* Cabelo Vivo: arma atrás do ombro, estica até a presa, morde e volta. */
const COBRA={arma:120,vai:190,fica:330};
function cobra(c,o){
 const {ms,pl,alvo,lado}=o,ox=pl.x-lado*7,oy=pl.y-14,ax=ox-lado*13,ay=oy-26;if(alvo&&!alvo.dead){o.u=alvo.x;o.v=alvo.y-6}
 let x,y,b=0,k;
 if(ms<COBRA.arma){k=sai(ms/COBRA.arma);x=mist(ox,ax,k);y=mist(oy,ay,k);b=k>.5?1:0}
 else if(ms<COBRA.vai){k=((ms-COBRA.arma)/(COBRA.vai-COBRA.arma))**1.6;x=mist(ax,o.u,k);y=mist(ay,o.v,k);b=2}
 else if(ms<COBRA.fica){x=o.u;y=o.v;b=0}
 else{k=suave(um((ms-COBRA.fica)/(o.dura-COBRA.fica)));x=mist(o.u,ox,k);y=mist(o.v,oy+4,k)-sin(k*PI)*16}
 const mira=ms<COBRA.vai||ms>COBRA.fica?atan2(o.v-ay,o.u-ax):atan2(o.v-oy,o.u-ox),l=hypot(x-ox,y-oy),n=max(7,F(l/7)),bx=x-cos(mira)*7,by=y-sin(mira)*7,P=[];
 // Do ombro até a cabeça, com uma onda que corre pelo corpo.
 for(let i=0;i<=n;i++){const u=i/n,w=1-u,cx=mist(ox-lado*9,bx,.35),cy=min(oy,by)-14-l*.05,z=sin(u*PI*2+ms*.02)*sin(u*PI)*5;P.push([w*w*ox+2*w*u*cx+u*u*bx+z*.4,w*w*oy+2*w*u*cy+u*u*by+z,mist(6.4,5,u)])}
 g.MXSerpe?.corpo(c,P,{pele:'verde',cresce:l});
 peca(c,'cobra'+b,(R(mira/(PI/8))%16+16)%16,x,y);
 if(ms>=COBRA.vai&&ms<COBRA.vai+110)brilho(c,o.u,o.v,(ms-COBRA.vai)/110,'#7fd68c',14,8);
}
/* Troca de Pele: a pose do herói vira casca de pedra clara, racha e se solta em lascas. */
const CASCA=[[36,28,52],[78,66,96],[124,109,138],[172,156,178],[218,206,214],[255,250,246]];
function casca(pl){
 if(typeof document==='undefined'||!g.MXAnimation?.camp)return null;
 const cv=document.createElement('canvas'),q=cv.getContext('2d');cv.width=96;cv.height=96;
 try{g.MXAnimation.camp(q,pl.classId,pl.dir||'down',false,48,78,false,0,null,0,pl.shopEffects)}catch{return null}
 // Cada tom do herói vira o tom de pedra de mesma claridade, então a pose e a roupa continuam legíveis.
 const d=q.getImageData(0,0,96,96),p=d.data;
 for(let i=0;i<p.length;i+=4){if(p[i+3]<110){p[i+3]=0;continue}const l=(p[i]*.35+p[i+1]*.5+p[i+2]*.15)/255,c=CASCA[max(0,min(5,F(l*7.4-.1)))],x=i/4%96,y=F(i/384),veia=sorte(F(x/2)+F(y/6)*9,3)>.93?-26:0;p[i]=c[0]+veia;p[i+1]=c[1]+veia;p[i+2]=c[2]+veia;p[i+3]=255}
 q.putImageData(d,0,0);
 return cv;
}
const PELE={racha:380,estoura:900};
function desenhaCasca(c,o){
 const {ms,tela,x,y}=o;if(!tela)return;
 if(ms<PELE.estoura){
  const treme=ms>PELE.racha?(F(ms/38)%2?1:-1)*(ms>700?2:1):0;c.globalAlpha=1;c.drawImage(tela,R(x)-48+treme,R(y)-66);
  if(ms>PELE.racha){const n=ms>640?3:ms>500?2:1;for(let i=0;i<n;i++){let X=x-6+i*7+treme,Y=y-34+i*5;for(let j=0;j<9;j++){ponto(c,X,Y,2,3,'#4a3a56');X+=sorte(i*9+j,3)>.5?2:-2;Y+=4}}}
  return;
 }
 const k=um((ms-PELE.estoura)/(o.dura-PELE.estoura)),e=6;
 for(let j=12,n=0;j<84;j+=e)for(let i=18;i<78;i+=e,n++){if(sorte(n,11)<k*k)continue;const a=atan2(j-46,i-48),r=sai(k)*(26+46*sorte(n,5));c.drawImage(tela,i,j,e,e,R(x-48+i+cos(a)*r),R(y-66+j+sin(a)*r*.8+k*k*30),e,e)}
}

/* ═══ Camadas ═══ chão, corpos (na ordem de profundidade) e por cima de tudo. */
function chao(c,fx){
 if(!pronta)return;
 for(const o of fx){
  if(o.ms<0)continue;
  if(o.t==='trilho')peca(c,'trilho'+o.n,quadro(T.trilho,o.ms),o.x,o.y,o.lado,o.vira);
  else if(o.t==='mare')for(let i=0;i<30;i++){
   const a=i*2.4+sorte(o.s,i),d=o.raio*(.16+.8*sqrt(sorte(i,o.s+3))),t=o.ms-passouEm(o,d)-60;if(t<0||t>660)continue;
   peca(c,'espuma',F(t/110),o.x+cos(a)*d,o.y+sin(a)*d*MARE.achata,i%2?1:-1);
  }
 }
}
const corpos={
 sarca(c,o,poe){const i=quadro(T.sarca,o.ms),pl=o.pl;poe(pl.y-.4,()=>peca(c,'sarca_tras',i,pl.x,pl.y-7,o.lado));poe(pl.y+.4,()=>peca(c,'sarca_frente',i,pl.x,pl.y-7,o.lado))},
 raizes(c,o,poe){const i=quadro(T.raizes,o.ms),e=o.alvo;if(e&&!e.dead){o.x=e.x+o.dx;o.y=pes(e)+o.dy;o.z=e.y}poe(o.z-.4,()=>peca(c,'raizes_tras',i,o.x,o.y,o.lado));poe(o.z+.4,()=>peca(c,'raizes_frente',i,o.x,o.y,o.lado))},
 descarga(c,o,poe){poe(o.z-.4,()=>peca(c,'descarga',quadro(T.descarga,o.ms),o.x,o.y,o.s%2?1:-1))},
 poeira(c,o,poe){poe(o.y,()=>peca(c,'poeira',quadro(T.poeira,o.ms),o.x,o.y,o.lado))},
 cabeca(c,o,poe){const pl=o.pl;poe(pl.y-.4+o.ord*.1,()=>peca(c,'cabeca'+o.mira,quadro(T.cabeca,o.ms),pl.x-o.lado*(o.ord?3:9),pl.y-(o.ord?1:15),o.lado))},
 mare(c,o,poe){
  if(o.ms<DURA.rei)poe(o.y-16,()=>peca(c,'rei_agua',quadro(T.rei,o.ms),o.x,o.y-6));
  for(let i=0;i<MARE.n;i++){
   const ms=o.ms-sorte(i,o.s)*50;if(ms<0||ms>=DURA.onda)continue;
   const r=raioDaMare(o,ms)*(1+(sorte(i,o.s+1)-.5)*.08);if(r<120&&i%2||r<62&&i%4)continue;
   const a=(i+.5)*2*PI/MARE.n,x=o.x+cos(a)*r,y=o.y+sin(a)*r*MARE.achata,f=quadro(T.onda,ms),lado=cos(a)<0?-1:1;
   poe(y,()=>peca(c,abs(cos(a))>.52?'onda_lado':sin(a)>0?'onda_frente':'onda_costas',f,x,y+6,lado));
  }
 },
 gorgona(c,o,poe){const pl=o.pl;poe(pl.y-.45,()=>peca(c,'gorgona',quadro(T.gorgona,o.ms),pl.x-o.lado*10,pl.y-28))},
 cobra(c,o,poe){const pl=o.pl;poe(max(pl.y,o.ms>=COBRA.arma&&o.ms<COBRA.fica?(o.v??0)+7:0)+.3,()=>cobra(c,o))},
 pele(c,o,poe){poe(o.y-.3,()=>desenhaCasca(c,o))},
 escama(c,o,poe){const k=o.ms/o.dura,pl=o.pl,x=pl.x+o.dx+sin(k*7+o.s)*3,y=pl.y+13-k*50;poe(pl.y+(o.s%2?.4:-.4),()=>peca(c,'escama',F(o.ms/70+o.s)%6,x,y))},
 forja(c,o,poe){if(o.ms<DURA.bigorna)poe(o.y,()=>peca(c,'bigorna',quadro(T.bigorna,o.ms),o.x,o.y-max(0,1-o.ms/90)*70))},
 credito(c,o,poe){if(o.ms<DURA.saco)poe(o.y,()=>peca(c,'saco',quadro(T.saco,o.ms),o.x,o.y-max(0,1-o.ms/120)*50))}
};
/* O que não é efeito solto e sim estado do herói: estática, proa do dash e o filhote no ombro, que
   olha para trás e vigia as costas. */
function estados(c,pl,agora,poe){
 if(pl._estatica){const i=F(agora/70);if(pl._estatica>1||F(i/3)%2)poe(pl.y+.45,()=>peca(c,pl._estatica>1?'carga1':'carga0',i%6,pl.x,pl.y-13))}
 if(pl._dashActive&&pl._soladoDe===pl._rvDash&&pl._soladoEm){const r=rumo(pl._dashVx,pl._dashVy);poe(pl.y+(r.vira<0&&r.n?-.45:.45),()=>peca(c,'proa'+r.n,F(agora/32)%4,pl.x,pl.y-12,r.lado,r.vira))}
 if(pl._broto>0){const l=olha(pl),i=pl._broto<DURA.nasce?quadro(T.nasce,pl._broto):5+quadro(T.vive,agora%DURA.vive);poe(pl.y-.42,()=>peca(c,'broto',i,pl.x-l*9,pl.y-12,-l))}
}
function ents(c,fx,herois,agora){
 if(!pronta)return [];
 const l=[],poe=(y,fn)=>l.push({y,fn});
 for(const o of fx)if(o.ms>=0)corpos[o.t]?.(c,o,poe);
 for(const pl of herois)estados(c,pl,agora,poe);
 return l;
}
function desenha(c,fx){
 for(const o of fx){
  if(o.ms<0)continue;
  if(o.t==='raio')raio(c,o);else if(o.t==='gorgona')facho(c,o);
  else if(o.t==='batida'){if(o.acerto){const k=min(.99,o.ms/o.dura),e=o.alvo;for(const p of o.cheio?['corpo','fora']:['corpo'])g.MXAcertos.pinta(c,o.acerto,p,k,p==='corpo'?e.x:o.x,p==='corpo'?e.y-8:o.y)}}
  else if(!pronta)continue;
  else if(o.t==='dentada'){if(o.ms<o.desde)continue;const e=o.alvo;if(e&&!e.dead){o.x=e.x;o.y=e.y-8}peca(c,'dentada',quadro(T.dentada,o.ms),o.x,o.y)}
  else if(o.t==='forja')armaDaForja(c,o);
  else if(o.t==='credito')moedas(c,o);
  else if(o.t==='trofeu')reliquia(c,o);
 }
}
/* Contorno do herói quando a arma, as moedas ou o fogo do troféu entram nele. */
const ACENDE={forja:[FORJA.aceso-40,420],trofeu:[TROFEU.aceso-60,620],credito:[CREDITO.solta+CREDITO.voo,520]};
function aro(pl,fx){
 for(const o of fx){const a=o.pl===pl&&ACENDE[o.t];if(!a)continue;const k=(o.ms-a[0])/a[1];if(k>=0&&k<1&&(k<.6||F(o.ms/50)%2))return k<.18?'#fffbe0':o.cor}
 return null;
}
g.MXBonusCena={baixa,casca,chao,ents,desenha,aro,rumo,DURA,T,FORJA,TROFEU,CREDITO,get pronta(){return pronta}};
})(globalThis);
