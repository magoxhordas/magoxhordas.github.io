// Chão do encontro: onde o herói e o chefe pisam. Cada região tem o seu terreno e o seu pedestal.
// O desenho é calculado uma vez por cena e guardado. Só brilhos e chamas mudam a cada quadro.
(function(g){
'use strict';
const {round:R,floor:F,sin,cos,PI,min,max,abs,sqrt,atan2,acos}=Math,TAU=PI*2;
const W=512,TOPO=164,BASE=240,GRAO=2;
const CY=193,RY=15,ALTO=13,DEGRAU=9;
const lados=[{cx:111,rx:88},{cx:401,rx:92}];
const tons={
 crypt:['#0b0c1b','#15182c','#20253f','#2f3757','#445077','#66779e','#9db1cf'],
 forest:['#0a100d','#131d15','#1e2e1e','#2e4526','#466330','#6b8640','#a3b865'],
 bark:['#140d0c','#241814','#38251b','#523724','#735033','#9c7249','#cda672'],
 snow:['#122140','#213c68','#386094','#5a8abb','#8bb7db','#c0dff2','#f4fcff'],
 desert:['#24130f','#412519','#643d25','#8d5c36','#b7824d','#d9ab70','#f5d8a4'],
 volcano:['#09060a','#140e14','#21181f','#33272e','#4a3a3f','#6a5554','#93796c'],
 ship:['#120b10','#22151a','#372222','#51332a','#6f4b36','#956c4c','#c4995f'],
 mar:['#06151c','#0c2b34','#154b54','#247377','#439f95','#84d4bd','#e2fff3'],
 greece:['#0c0918','#1a1530','#2c2546','#453d68','#665c88','#978db0','#dcd0da'],
 bronze:['#1c1420','#33232a','#553a30','#80583a','#ab7d45','#d9aa55','#fff0b4'],
 entalhe:['#120a24','#251345','#43207a','#6d35b0','#9a5be0','#c58cff','#f3e2ff'],
 lava:['#3d0c0e','#741a12','#b53516','#ee641e','#ffa532','#ffd65c','#fff6b8']
};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const cores=Object.fromEntries(Object.entries(tons).map(([k,v])=>[k,v.map(rgb)]));
const trama=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function hash(x,y,s=0){
 let n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177))|0;
 n=Math.imul(n^(n>>>13),1274126177);
 return ((n^(n>>>16))>>>0)/4294967296;
}
function ruido(x,y,s=0){
 const i=F(x),j=F(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
 return (hash(i,j,s)*(1-a)+hash(i+1,j,s)*a)*(1-b)+(hash(i,j+1,s)*(1-a)+hash(i+1,j+1,s)*a)*b;
}
/* Células irregulares: distância até a borda mais próxima e o número da célula. */
function celula(x,y,s=0){
 let a=9,b=9,id=0;
 for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){
  const u=F(x)+i,v=F(y)+j,dx=u+.15+.7*hash(u,v,s)-x,dy=v+.15+.7*hash(v,u,s+7)-y,d=sqrt(dx*dx+dy*dy);
  if(d<a){b=a;a=d;id=hash(u,v,s+3)}else if(d<b)b=d;
 }
 return [b-a,id];
}
// Cada função devolve [paleta, tom de 0 a 6, brilho de 0 a 1].
const terreno={
 crypt(u,v,x,y){
  const l=F(v*1.15),k=u*.62+(l&1)*.5,c=F(k),fu=k-c,fv=v*1.15-l,p=hash(c,l,1);
  const poca=ruido(u*.5+4,v*.8,5);
  if(poca>.7)return ['crypt',1.5+(poca-.7)*5+sin(y*1.3+x*.04)*.7,poca>.78&&hash(x>>2,y>>1,2)>.86?.5:0];
  if(fu<.045||fv<.09)return ['crypt',.5,0];
  const racha=celula(u*.8+3,v*.8,4)[0]<.035&&p>.4;
  return ['crypt',(racha?1.3:2.6+p*1.2)+(fv<.2||fu<.1?.8:0)-(fv>.88?.6:0)+(ruido(u*5,v*5,8)-.5)*.7,0];
 },
 forest(u,v){
  const m=ruido(u*1.1,v*1.2,2),n=ruido(u*4,v*4,3),raiz=abs(sin(u*.9+ruido(u*.7,v*.7,9)*5+v*.6));
  if(raiz<.09)return ['bark',3.6-raiz*14+n,0];
  if(m>.46)return ['forest',2.1+(m-.46)*4+n*1.5,0];
  return ['bark',1.2+n*1.7+(hash(F(u*7),F(v*6),5)>.93?1.6:0),0];
 },
 snow(u,v){
  const onda=sin(v*2.2+ruido(u*.6,v*.5,4)*6+u*.35),n=ruido(u*3,v*3,2),gelo=ruido(u*.55+9,v*.7,6);
  if(gelo>.66){
   const c=celula(u*.9,v*.9,3);
   return ['snow',c[0]<.05?5.4:1.9+c[1]*1.2+n*.5,0];
  }
  return ['snow',4.15+onda*.75+(n-.5)*.9+(gelo>.6?.8:0),0];
 },
 desert(u,v){
  const onda=sin(v*5.5+ruido(u*.8,v*.6,3)*7+u*.5),n=ruido(u*4,v*4,2),duna=ruido(u*.35,v*.5,8);
  return ['desert',3+onda*.72+(duna-.5)*2.1+(n-.5)*.6+(hash(F(u*8),F(v*8),4)>.965?-1.6:0),0];
 },
 volcano(u,v){
  const [d,id]=celula(u*.46+ruido(u*2,v*2,5)*.16,v*.5+ruido(v*2,u*2,6)*.16,2);
  if(d<.05)return ['lava',5.2-d*46,1-d*12];
  if(d<.1)return ['volcano',.4,0];
  return ['volcano',1.7+id*1.5+(d<.2?1:0)+(ruido(u*5,v*5,3)-.5)*1.2,0];
 },
 ship(u,v,x,y){
  // Tábuas do convés correndo para o fundo, com emendas, pregos e água empoçada.
  const k=u*1.35,c=F(k),f=k-c,p=hash(c,3,1),e=v*.55+p*3,l=F(e),fv=e-l,q=hash(c,l,6),veio=sin(k*21+sin(v*2.3+p*9)*1.5);
  const poca=ruido(u*.42+7,v*.75,5);
  if(poca>.71)return ['mar',1.2+(poca-.71)*7+sin(y*1.1+x*.05)*.8,poca>.8&&hash(x>>2,y>>1,2)>.88?.45:0];
  if(f<.055||fv<.05)return ['ship',.4,0];
  if((f<.2||f>.86)&&fv>.08&&fv<.15)return ['ship',5.6,0];
  return ['ship',2.1+q*1.7+veio*.42+(ruido(u*6,v*6,8)-.5)*.8+(f>.9?-.6:f<.14?.5:0),0];
 },
 greece(u,v){
  // As mesmas lajes frias da arena, com fendas por onde a magia respira.
  const l=F(v*.95),k=u*.5+(l&1)*.5,c=F(k),fu=k-c,fv=v*.95-l,p=hash(c,l,3),racha=celula(u*.42+5,v*.6,6)[0];
  if(racha<.028)return ['greece',.3,.75*(1-racha*30)];
  if(racha<.05)return ['greece',.6,0];
  if(fu<.04||fv<.08)return ['greece',.5,0];
  const veio=abs(sin(u*2.1+ruido(u*1.4,v*1.7,4)*7+c*3));
  return ['greece',2.3+p*1.5+(fv<.18||fu<.08?.8:0)-(fv>.9?.6:0)+(veio<.07?.7:0)+(ruido(u*3,v*3,8)-.5)*.5,0];
 }
};
// Tampo do pedestal em coordenadas polares: r vai de 0 (centro) a 1 (borda).
const tampo={
 crypt(r,a,d,e){
  const luz=-e*.6;
  if(r>.84){const k=a/TAU*26,f=k-F(k);return ['crypt',f<.1?1.7:4.7+hash(F(k),1)*.9+luz+(r>.95?.7:0),0]}
  if(r>.73){const k=F((a/TAU+1)*52);return ['crypt',1,hash(k,3)>.42&&(k%4)?1:0]}
  if(r>.36){const k=a/TAU*11+.3,f=k-F(k);return ['crypt',f<.05||abs(r-.55)<.018?1.5:3.6+hash(F(k),r>.55?4:5)*1.2+luz,0]}
  return ['crypt',r>.31?1.3:3.9+luz+(ruido(d*9,e*5,2)-.5),abs(abs(d*2.1)+abs(e*2.6)-.42)<.1&&r<.3?.8:0];
 },
 forest(r,a,d,e){
  const n=ruido(d*4+5,e*3,2),musgo=ruido(d*3,e*2.2,7);
  if(r>.93||(r>.74&&musgo>.58))return ['forest',3+musgo*2.6+(hash(F(d*60),F(e*14),2)-.5)*1.4,0];
  if(abs(sin(a*2.5+n*1.4))<.045+.05*r&&r>.2)return ['bark',1.1,r>.4&&r<.86?.75:0];
  return ['bark',3.7+sin(r*30+n*5)*1.25-e*.5,0];
 },
 snow(r,a,d,e){
  const n=ruido(d*5,e*4,2),neve=.86-ruido(a*2.2+4,1,3)*.17;
  if(r>neve)return ['snow',5.7+n*.8,0];
  if(r>neve-.05)return ['snow',3.3,0];
  const [b,id]=celula(d*2.4+3,e*1.7+5,2);
  return ['snow',b<.045?5.6:2.5+id*1.35+n*.6-e*.6+(abs(d*1.5+e*.8-.1)<.1||abs(d*1.5+e*.8-.36)<.04?1.3:0),b<.045?.55:0];
 },
 desert(r,a,d,e){
  const n=ruido(d*5,e*4,2),areia=ruido(d*2.1+8,e*1.6,6);
  if(areia>.64||r>.97)return ['desert',5+n*1.1,0];
  if(abs(r-.8)<.028)return ['desert',1.4,0];
  if(r>.83){const k=a/TAU*18,f=k-F(k);return ['desert',f<.08?1.7:4.1+hash(F(k),2)-e*.5,0]}
  const giro=(r*3.1-a/TAU+3)%1;
  if(giro<.16&&r>.16&&r<.76)return ['desert',1.5,giro>.04?.85:0];
  return ['desert',3.6+n*.9-e*.6,0];
 },
 volcano(r,a,d,e){
  const [b,id]=celula(d*2.3+4,e*1.25+4,5);
  if(b<.05&&r>.22&&r<.9)return ['lava',4.6-b*38,1-b*12];
  if(b<.1)return ['volcano',.7,0];
  return ['volcano',2.5+id*1.7-e*.7+(b<.22?1:0)+(r>.94?.9:0),0];
 },
 ship(r,a,d,e){
  // Tampa de escotilha: corda trançada na borda e uma rosa dos ventos no meio.
  if(r>.88){const k=(a/TAU*46+r*4)%1;return ['ship',k<.18?2.2:5.2+k*1.2-e*.4,0]}
  if(r>.8)return ['ship',.7,0];
  const pontas=.2+.46*max(0,cos(a*4))**5+(cos(a*8)<-.6?.12:0);
  if(r<pontas)return ['ship',(a*8/TAU+.5)%1<.5?6:4.6,r>.1?.8:.4];
  if(abs(r-.7)<.022)return ['ship',5.4,.45];
  const k=d*6.2+20,c=F(k),f=k-c;
  return ['ship',f<.07?.9:2.6+hash(c,4)*1.3+sin(k*18+e*3)*.35-e*.6,0];
 },
 greece(r,a,d,e){
  // O círculo da arena em miniatura: mármore escuro, dois sulcos acesos e as marcas entre eles.
  const px=d*90,py=e*RY,fio=q=>abs(r-q)*r/(sqrt((d/90)**2+(e/RY)**2)+1e-6);
  if(r>.94)return ['greece',5.05-(e>.2?1:0),0];
  if(fio(.92)<1.4)return ['greece',.05,0];
  if(fio(.8)<1.15||fio(.42)<1.05)return ['entalhe',e>.3?3.05:4.05,.75];
  if(r>.42&&r<.8)for(let i=0;i<12;i++){const b=(i+.5)*TAU/12;if(abs(px-cos(b)*.61*90)<2.1&&abs(py-sin(b)*.61*RY)<1.1)return ['entalhe',4.05,.6]}
  return ['greece',r<.42?1.05:abs((a/TAU*12)%1-.5)>.47?1.05:2.35-e*.55,0];
 }
};
// Lateral: s dá a volta no pedestal e h desce de 0 (borda) a 1 (pé).
const lateral={
 crypt(s,h,n){
  const l=F(h*2),k=s*13+l*.5,f=k-F(k),q=h*2-l;
  if(h<.12)return ['crypt',5.4,0];
  return ['crypt',f<.07||q<.14?.9:2.8+hash(F(k),l,n)*1.4-h*.9,0];
 },
 forest(s,h,n){
  if(h<.2+ruido(s*26,n,4)*.5)return ['forest',4.6-h*3+hash(F(s*70),n)*1.2,0];
  return ['bark',2.7+sin(s*95+ruido(s*20,h*2,3)*4)*1.4-h,0];
 },
 snow(s,h,n){
  const gota=ruido(s*30,n,4)*.75;
  if(h<gota)return ['snow',6-h*1.6,0];
  const k=s*24,c=hash(F(k),n,2);
  return ['snow',1.5+c*2.4-h*.9+((k-F(k))<.16?1.5:0),0];
 },
 desert(s,h,n){
  const k=s*10+n*.4,f=k-F(k);
  if(h>.62+ruido(s*18,n,5)*.5)return ['desert',4.2,0];
  if(h<.14)return ['desert',5.7,0];
  return ['desert',f<.05?1.2:2.5+hash(F(k),n,3)*1.1+sin(h*19)*.5-h*.5,0];
 },
 volcano(s,h,n){
  const k=s*17,f=k-F(k),p=hash(F(k),n,4);
  if(h<.13+p*.16)return ['volcano',5.4-p,0];
  if(f<.12)return h>.35&&p>.35?['lava',1.5+h*3.4,h*.9]:['volcano',.4,0];
  return ['volcano',1.4+p*1.8-h*.5,0];
 },
 ship(s,h,n){
  // Costado de barril: aduelas, dois aros de ferro e rebites.
  const k=s*19,c=F(k),f=k-c;
  if(h<.1)return ['ship',5.7,0];
  if((h>.22&&h<.4)||h>.82)return ['crypt',(f>.4&&f<.62&&h<.4)?5.6:h<.27?4.4:2.6,0];
  return ['ship',f<.1?.7:2.4+hash(c,n,5)*1.5-h*.9+sin(f*9)*.3,0];
 },
 greece(s,h,n){
  // Fuste canelado: gomos com luz de um lado e sombra do outro.
  const k=s*21,f=k-F(k);
  if(h<(n<2?.155:.25))return ['greece',6,0];
  if(n<2&&h<.31)return ['bronze',4.05,0];
  if(h>.86)return ['greece',1.05,0];
  return ['greece',f<.14?.05:f<.5?3.05:2.05,0];
 }
};
const natural=r=>r==='forest'||r==='snow'||r==='desert';
function amostra(regiao,x,y){
 for(let n=0;n<2;n++){
  const {cx,rx}=lados[n];
  const d=(x-cx)/rx,e=(y-CY)/RY,a=atan2(e,d)+PI,onda=natural(regiao)?(ruido(a*3.4,n,11)-.5)*.11:0;
  const r=sqrt(d*d+e*e)*(1+onda);
  if(r<=1)return [...tampo[regiao](r,a,d,e),n];
  if(y>CY&&abs(d)<1){
   const h=(y-CY-RY*sqrt(max(0,1-d*d))*(1-onda))/ALTO;
   if(h>=0&&h<=1)return [...lateral[regiao](acos(d)/PI,h,n),n];
  }
  // Segundo degrau, mais largo. Nas regiões naturais ele é um monte do próprio terreno.
  const X=rx+15,Y=RY+4,cy=CY+9,u=(x-cx)/X,v=(y-cy)/Y,solto=natural(regiao)?(ruido(atan2(v,u)*4+9,n,13)-.5)*.16:0,q=sqrt(u*u+v*v)*(1+solto);
  if(q<=1){
   const perto=y>CY&&abs(d)<1.05?1.5:0,barro=regiao==='forest'?'forest':regiao;
   if(natural(regiao))return [barro,(regiao==='forest'?3:regiao==='snow'?5.1:4.4)-v*.3-perto*.6+(ruido(x*.16,y*.3,n+2)-.5)*1.9,0,n];
   const k=(atan2(v,u)+PI)/TAU*34,f=k-F(k);
   return [barro,f<.07?.9:3.3+hash(F(k),n,8)*.9-perto,0,n];
  }
  if(y>cy&&abs(u)<1){
   const h=(y-cy-Y*sqrt(max(0,1-u*u))*(1-solto))/DEGRAU;
   if(h>=0&&h<=1)return natural(regiao)?[regiao,(regiao==='forest'?2.4:3.5)-h*1.6+(ruido(x*.2,y*.4,3)-.5)*1.4,0,n]:[...lateral[regiao](acos(u)/PI,min(1,h*.9+.05),n+2),n];
  }
 }
 const z=(y-146)/30,u=(x-256)/(z*44)+20,v=9/z+2,q=terreno[regiao](u,v,x,y);
 // Sombra no pé dos pedestais e nas pontas da cena.
 let sombra=max(0,abs(x-256)-190)/46+max(0,(178-y)/9);
 for(const {cx,rx} of lados){
  const u=(x-cx)/(rx+26),w=(y-CY-16)/(RY+10),d=sqrt(u*u+w*w);
  if(d<1.12)sombra+=min(1.5,(1.12-d)*7);
 }
 q[1]-=sombra*(q[0]==='lava'?.5:1);
 return [...q,-1];
}
const pele={
 W:'#e9e2cf',w:'#b3a68f',k:'#15101a',
 m:'#f2664f',M:'#ffc9a1',s:'#e7d6b4',
 g:'#7fa04a',G:'#3f5f2c',
 v:'#fff2cf',V:'#d8b98a',
 b:'#7b5238',B:'#a9774f',i:'#5d6c80',I:'#a9bccd',c:'#a98455',C:'#dcbb83'
};
const bonecos={
 caveira:['.WWWWWW.','WWWWWWWW','WkkWWkkW','WkkWWkkW','wWWkkWWw','.wWWWWw.','.w.ww.w.'],
 osso:['W.......W','WWwwwwwWW','w.......w'],
 vela:['.v.','.v.','VvV','VvV','VvV','VvV'],
 cogu:['..mmm..','.mMmmm.','mmmmMmm','..sss..','..sss..'],
 barril:['.kbbbbk.','kbBbbBbk','kiiiiiik','kbBbbBbk','kbBbbBbk','kiiiiiik','.kbbbbk.'],
 bala:['.kk.','kIik','kiik','.kk.'],
 ancora:['....ii....','...i..i...','....ii....','..iiIIii..','....Ii....','....Ii....','i...Ii...i','ii..Ii..ii','.iiiIiiii.','...iiii...'],
 corda:['..cccccc..','.cCccccCc.','cCc....cCc','.cCccccCc.','..cccccc..'],
 anfora:['..cCc..','..ccc..','.c.c.c.','.cbCbc.','.bkbkb.','.bCccb.','..bcb..','..bbb..'],
 capitel:['WWWWWWWWWW','wWWWWWWWWw','WkWwWWwWkW','WWWwWWwWWW','..wWwwWw..','..wWwwWw..','..wWwwWw..'],
 louro:['G.....G','gG...Gg','gG...Gg','.gG.Gg.','..gGg..'],
 capim:['g..G..g','Gg.g.gG','.GgGgG.','.GGGGG.']
};
function boneco(c,nome,x,y,s=GRAO,troca={}){
 const m=bonecos[nome];
 m.forEach((l,j)=>[...l].forEach((q,i)=>{
  if(q==='.')return;
  c.fillStyle=troca[q]||pele[q];c.fillRect(R(x)+(i-F(l.length/2))*s,R(y)+(j-m.length)*s,s,s);
 }));
}
function cristal(c,x,y,h,w,lean,pal){g.MXPixelFx.crystal(c,x,y,h,w,lean,pal)}
/* Costela de dragão: arco grosso que afina até a ponta. */
function costela(c,x,y,h,s){
 for(let i=0;i<=h;i+=2){
  const u=i/h,w=max(2,R(9*(1-u*.8)/2)*2),X=R(x+s*sin(u*2.2)*h*.36),Y=R(y-i);
  c.fillStyle='#241411';c.fillRect(X-w/2-2,Y,w+4,2);
  c.fillStyle='#a98c68';c.fillRect(X-w/2,Y,w,2);
  c.fillStyle='#f0dfb8';c.fillRect(s>0?X-w/2:X+w/2-2,Y,2,2);
 }
}
function enfeites(c,regiao,cor){
 const gelo=['#15396b','#4fa6e0','#a9e2fb','#ffffff'];
 if(regiao==='crypt'){
  for(const [x,y] of [[22,206],[30,212],[214,188],[297,189],[488,207]])boneco(c,'vela',x,y);
  boneco(c,'caveira',232,214);boneco(c,'osso',250,220);boneco(c,'caveira',282,230,GRAO,{W:'#b9b2a6',w:'#837a75'});boneco(c,'osso',262,192);
 }else if(regiao==='forest'){
  for(const [x,y] of [[206,184],[226,200],[252,186],[276,206],[300,190],[244,226],[16,214],[496,216]])boneco(c,'capim',x,y);
  boneco(c,'cogu',236,214,GRAO,{m:cor,M:'#ffffff'});boneco(c,'cogu',286,222,GRAO,{m:cor,M:'#ffffff'});boneco(c,'cogu',20,206);boneco(c,'cogu',492,204);
 }else if(regiao==='snow'){
  for(const [x,y,h,w,l] of [[228,208,24,6,-5],[240,213,15,5,4],[284,222,20,6,5],[274,226,11,4,-2],[12,214,32,8,-5],[500,214,34,8,5],[258,187,9,3,0]])cristal(c,x,y,h,w,l,gelo);
 }else if(regiao==='desert'){
  costela(c,214,214,52,1);costela(c,298,214,52,-1);costela(c,234,200,34,1);costela(c,278,200,34,-1);
  boneco(c,'caveira',256,228);boneco(c,'osso',14,216);boneco(c,'osso',494,218);
 }else if(regiao==='ship'){
  boneco(c,'barril',222,206);boneco(c,'barril',240,212);boneco(c,'ancora',276,214);
  for(const [x,y] of [[262,226],[270,226],[266,220]])boneco(c,'bala',x,y);
  boneco(c,'corda',236,232);boneco(c,'corda',306,226);boneco(c,'barril',8,216);boneco(c,'barril',504,218);
 }else if(regiao==='greece'){
  const ouro={g:'#b9822b',G:'#f0c052'};
  boneco(c,'capitel',230,212);boneco(c,'anfora',252,216);boneco(c,'caveira',284,226);boneco(c,'louro',270,208,GRAO,ouro);
  boneco(c,'anfora',10,216);boneco(c,'capitel',502,220);
 }else{
  const rocha=['#0c070b','#33272e','#6a5554','#93796c'];
  for(const [x,y,h,w,l] of [[230,212,20,8,-3],[241,217,12,6,3],[282,226,17,8,3],[12,216,30,10,-4],[500,216,32,10,4]])cristal(c,x,y,h,w,l,rocha);
 }
}
let guardado=null;
function tela(){const q=document.createElement('canvas');q.width=W;q.height=BASE-TOPO;return q}
/* Monta o chão e os dois mapas de brilho (um por pedestal, para acender quem fala). */
function montar(regiao,heroi,chefe){
 const chave=regiao+heroi+chefe;
 if(guardado?.chave===chave)return guardado;
 const base=tela(),luz=[tela(),tela(),tela()],c=base.getContext('2d'),l=luz.map(q=>q.getContext('2d'));
 const tinta=[heroi,chefe,regiao==='greece'?'#b86cff':'#ffb04a'];
 for(let y=TOPO;y<BASE;y+=GRAO)for(let x=0;x<W;x+=GRAO){
  const [p,tom,brilho,n]=amostra(regiao,x+GRAO/2,y+GRAO/2);
  const i=(y/GRAO&3)*4+(x/GRAO&3),k=max(0,min(6,F(tom+(trama[i]+.5)/16*.9)));
  const [r,v,b]=cores[p][k];
  c.fillStyle='rgb('+r+','+v+','+b+')';c.fillRect(x,y-TOPO,GRAO,GRAO);
  if(brilho>.08){
   const m=n<0?2:n;
   l[m].globalAlpha=min(1,brilho);l[m].fillStyle=p==='lava'?'#ff9a3a':tinta[m];
   if(p!=='lava'&&regiao!=='snow'){l[m].fillRect(x,y-TOPO,GRAO,GRAO)}
   else{l[m].globalAlpha*=.55;l[m].fillRect(x,y-TOPO,GRAO,GRAO)}
  }
 }
 c.translate(0,-TOPO);enfeites(c,regiao,chefe);
 guardado={chave,base,luz};
 return guardado;
}
const metal={crypt:['#494a68','#8a8fae'],forest:['#4c3524','#9c7249'],snow:['#35608f','#c0dff2'],desert:['#6b4127','#f0dfb8'],volcano:['#33272e','#c5603a'],ship:['#4a3026','#c4995f'],greece:['#4a3426','#e3b451']};
function tocha(c,x,t,cor,regiao){
 const [a,b]=metal[regiao],q=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),w,h)};
 q(x-12,204,24,6,'#05060f');q(x-10,202,20,4,a);q(x-10,202,20,2,b);
 q(x-4,156,8,46,'#05060f');q(x-2,156,4,46,a);q(x-2,156,2,46,b);
 for(const y of [164,182])q(x-6,y,12,4,a),q(x-6,y,12,2,b);
 q(x-16,146,32,2,b);q(x-14,148,28,6,a);q(x-10,154,20,4,'#05060f');
 g.MXLandscape.fire(c,x,149,t*1000,x*.13,[cor,'#fff1b0','#ffffff'],1.5);
}
/* `fala` diz quem está com a palavra (0 herói, 1 chefe): o pedestal dele acende. */
function paint(c,{regiao,heroi,chefe,t,fala}){
 const r=terreno[regiao]?regiao:'crypt',m=montar(r,heroi,chefe);
 c.drawImage(m.base,0,TOPO);
 c.save();c.globalCompositeOperation='lighter';
 m.luz.forEach((q,n)=>{
  c.globalAlpha=n===2?.45+.25*sin(t*1.7):fala===n?.78+.2*sin(t*3.4):.3+.08*sin(t*1.9+n*2);
  c.drawImage(q,0,TOPO);
 });
 c.restore();
 for(const x of [27,485])tocha(c,x,t,chefe,r);
 const fim=c.createLinearGradient(0,226,0,240);
 fim.addColorStop(0,'#07091800');fim.addColorStop(1,'#070918');c.fillStyle=fim;c.fillRect(0,226,W,14);
}
/* Sombra dos pés, em degraus, para ninguém parecer colado no cenário. */
function sombra(c,x,y,w,forca=.5){
 if(forca<=0)return;
 c.save();c.globalAlpha*=forca;c.fillStyle='#03040c';
 for(const [k,j] of [[.62,-4],[.88,-2],[1,0],[.9,2],[.6,4]]){const q=R(w*k/2)*2;c.fillRect(R(x)-q,R(y)+j,q*2,2)}
 c.restore();
}
g.MXMeetingGround={paint,sombra};
})(globalThis);
