/* O fim da Medusa. Quem estiver mais perto salta nas costas dela, agarra as cobras, puxa a cabeça para trás
   e corta o pescoço com a arma da própria classe. A cabeça reclama, o corpo sai procurando por ela, vira pedra
   e desaba. Sem sangue: do corte só saem luz e pó.
   O motor é o das outras quedas (queda-dos-chefes.js). Quadros do herói: scripts/lib/herois-final.cjs. */
(function(g){
 'use strict';
 const Q=g.MXDerrota,{base,anda,vez,solta,pintaGraos,mancha,faixa,suave,mist,voo,box,som,treme,rnd,limites}=Q.util,{round:R,floor:F,sin,cos,PI,max,min,abs:A,atan2}=Math;
 // Segundos de cada parte.
 const T={salta:.44,agarra:1.04,ergue:1.98,mira:2.3,corta:2.66,volta:2.84,pousa:3.32,levanta:3.7,fala:3.95,panico:4.86,pedra:5.26,racha:5.8,desaba:6.12,fim:7.2};
 const LUZ=['#c06bff','#f0ccff','#8a3fd6','#ffffff'],PEDRA=['#f3e0bd','#d6b99b','#86656a','#63485a'],ROSA=['#ff5a7a','#d6284e','#ff9ab0'],ESC=1.5;
 const FALAS=['EI! DEVOLVE! EU AINDA TAVA USANDO!','CORPO! CORPO, AQUI! NÃO, DO OUTRO LADO!','SOLTA MEU CABELO! ELE MORDE, VIU?','PARABÉNS. AGORA QUEM VAI PENTEAR ISSO?','NÃO ME LEVANTA ASSIM! É MEU PIOR ÂNGULO!','EU ACABEI DE FAZER HIDRATAÇÃO NESSAS COBRAS!'];
 const COR={mage:'#eba0f4',warrior:'#ffd03a',viking:'#dff4f4',archer:'#dff5b8',necromancer:'#96fc51'};
 const M=()=>g.MXMedusa,mapa=()=>g.MXMedusaFolhas,herois=()=>(typeof campaignSharedPlayers==='function'?campaignSharedPlayers():[player]).filter(p=>p&&!p.dead);
 const passos=(t,l)=>{for(let i=1;i<l.length;i++)if(t<l[i][0]){const [a,p]=l[i-1],[b,q]=l[i];return mist(p,q,(t-a)/(b-a))}return l.at(-1)[1]};
 const corpo=t=>t<T.agarra?['tonto2',t/.15]:t<T.volta-.02?['presa2',t<1.34?passos(t,[[T.agarra,0],[1.34,3.9]]):4+F(t*(t<T.ergue?13:5))%4]:['queda2',t<T.fala-.1?passos(t,[[T.volta,0],[T.volta+.42,2.9],[T.fala-.1,3.9]]):t<T.panico?3+F(t*6)%4:t<T.pedra?7:passos(t,[[T.pedra,8],[T.pedra+.2,9]])];
 const quadroDoHeroi=t=>F(t<T.salta?passos(t,[[0,0],[T.salta,1.9]]):t<T.agarra?passos(t,[[T.salta,2],[T.agarra,5.9]]):t<T.ergue?6+F(t*9)%4:t<T.mira?passos(t,[[T.ergue,10],[T.mira,12.9]]):t<T.corta-.09?13+F(t*14)%2:t<T.corta?15:t<T.volta?16:t<T.volta+.12?17:t<T.pousa?18:t<T.levanta?19+F(t*6)%2:t<T.levanta+.14?21:22+F(t*2.4)%2);
 const lugar=(o,t,nome)=>{const [e,i]=corpo(t);return g.MXArena.pontoDe('MXMedusaFolhas',nome,e,i,'side',o.L<0,o.x+sacode(o,t),o.y,ESC)};
 /* Onde a mão segura: na ponta das cobras, com o herói de pé na cauda; no corte ele se puxa até a nuca. */
 function nuca(o,t){const p=lugar(o,min(t,T.corta),'nuca'),k=suave(faixa(t,T.corta-.12,T.corta));return {x:p.x+o.L*mist(33,15,k),y:p.y+mist(13,4,k)-sin(k*PI)*8}}
 const sacode=(o,t)=>t>T.agarra&&t<T.ergue?sin(t*23)*5*(1-faixa(t,T.ergue-.3,T.ergue)):t>T.panico&&t<T.pedra?sin(t*52)*3:0;
 const mao=(p,i)=>{const f=g.MXAtlas?.[p.classId]?.final?.[i];return f?[f[1],f[2]]:[-9,-30]};
 function heroi(o,t){
  const p=o.heroi,i=quadroDoHeroi(t),pendura=q=>{const n=nuca(o,q),m=mao(p,quadroDoHeroi(q));return {x:n.x-m[0]*(o.L<0?-1:1),y:n.y-m[1]}};
  if(t<T.salta)return {i,...o.de};
  if(t<T.agarra){const k=faixa(t,T.salta,T.agarra),a=pendura(T.agarra);return {i,x:mist(o.de.x,a.x,k),y:mist(o.de.y,a.y,k)-sin(k*PI)*76,rastro:1}}
  if(t<T.volta+.06)return {i,...pendura(t)};
  if(t<T.pousa){const k=faixa(t,T.volta+.06,T.pousa),a=pendura(T.volta);return {i,x:mist(a.x,o.ate.x,k),y:mist(a.y,o.ate.y,k*k)-sin(k*PI)*34}}
  return {i,...o.ate};
 }
 /* Fio de luz em volta do herói, para ele não sumir no meio das cobras. */
 function comLuz(c,o,h,vira){
  const f=q=>g.MXAnimation?.final?.(q,o.heroi,h.i,h.x,h.y,vira),x=R(h.x)-70,y=R(h.y)-92;for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])vulto(c,o.cor,x,y,140,124,f,a,b);f(c);
 }
 /* Silhueta de uma cor só, para o instante do corte. */
 let tela=null;
 function vulto(c,cor,x,y,w,h,f,dx=0,dy=0){
  if(typeof document==='undefined')return;tela??=document.createElement('canvas');tela.width=w;tela.height=h;const q=tela.getContext('2d');if(!q)return;
  q.save();q.translate(-x,-y);f(q);q.restore();q.globalCompositeOperation='source-in';q.fillStyle=cor;q.fillRect(0,0,w,h);q.globalCompositeOperation='source-over';c.imageSmoothingEnabled=false;c.drawImage(tela,x+dx,y+dy);
 }
 const figura=(c,o,t,parte)=>{const [e,i]=corpo(t);if(parte!=='heroi')M()?.quadro(c,e,i,'side',o.L<0,o.x+sacode(o,t),o.y);if(parte!=='corpo'&&o.heroi){const h=heroi(o,t);g.MXAnimation?.final?.(c,o.heroi,h.i,h.x,h.y,o.L<0)}};
 /* O corte: um fio de luz que atravessa a tela toda na altura do pescoço. */
 function risco(c,o,k,grosso){
  const n=o.corte,a=o.L<0?.34:PI-.34,l=mist(60,620,k),dx=cos(a),dy=sin(a);
  for(let d=-l;d<=l;d+=4){const w=grosso*(1-(d/l)**2);if(w<1)continue;box(c,n.x+dx*d-2,n.y+dy*d-w/2,4,max(2,w),A(d)>l*.72?o.cor:'#ffffff')}
 }
 function rosa(c,x,y,i,k){const q=ROSA[i%3];if(k){box(c,x-1,y,2,8,'#3f8a4a');box(c,x+1,y+4,3,2,'#3f8a4a')}box(c,x-4,y-4,8,6,q);box(c,x-2,y-6,4,2,q);box(c,x-2,y-3,4,2,'#8c1438')}
 /* O balão da cabeça, em caixa reta como os outros do jogo. */
 function balao(c,x,y,txt,k){
  c.save();c.font='bold 11px monospace';const pal=txt.split(' '),lin=[''];for(const w of pal){if((lin.at(-1)+' '+w).length>22)lin.push(w);else lin[lin.length-1]=(lin.at(-1)+' '+w).trim()}
  const n=F(txt.length*k),w=max(...lin.map(l=>l.length))*7+16,h=lin.length*14+10;x=R(x-w/2);y=R(y-h);const l=limites();x=max(l.l-20,min(l.r+20-w,x));
  box(c,x-2,y,w+4,h,'#0c1022');box(c,x,y-2,w,h+4,'#0c1022');box(c,x,y,w,h,'#f4ecff');box(c,x+w/2-4,y+h,8,4,'#0c1022');box(c,x+w/2-2,y+h,4,4,'#f4ecff');
  c.fillStyle='#3b1450';c.textAlign='left';c.textBaseline='alphabetic';let foi=0;lin.forEach((s,i)=>{c.fillText(s.slice(0,max(0,n-foi)),x+8,y+14+i*14);foi+=s.length+1});c.restore();
 }
 Q.cenas.boss_medusa={dura:T.fim,zoom:1.4,alto:92,
  pode:()=>herois().length>0,
  marcos:[[0,'queda','pancada',9],[T.salta,'queda','sopro',0],[T.agarra,'queda','rasga',7],[T.agarra+.1,'grecia','sibilo',0],[1.5,'grecia','sibilo',0],[T.ergue,'windup','boss_medusa',0],[T.mira+.08,'grecia','lamina',0],[T.corta,'rupture','boss_medusa',20],[T.corta+.05,'grecia','lamina',0],[T.pousa,'queda','pancada',7],[T.levanta,'queda','coroa',0],[T.fala-.12,'grecia','sibilo',0],[T.panico,'queda','pata',0],[T.pedra,'grecia','pedra',3],[T.racha,'queda','trinca',5],[T.racha+.16,'queda','trinca',6],[T.desaba,'queda','ossos',15],[T.desaba+.3,'queda','pancada',9],[T.desaba+.42,'plateia','viva',0]],
  monta(b){
   const p=herois().sort((u,v)=>Math.hypot(u.x-b.x,u.y-b.y)-Math.hypot(v.x-b.x,v.y-b.y))[0],l=limites();let x=max(l.l+96,min(l.r-96,b.x)),y=max(l.t+90,min(l.b-24,b.y+24)),L=p&&p.x<x?-1:1;
   if(x+L*165>l.r||x+L*165<l.l)L=-L;M()?.img?.('corpo_furia');
   const o=base(x,y,{L,heroi:p||null,de:{x:p?p.x:x,y:p?p.y+14:y},ate:{x:x+L*138,y:min(l.b-2,y+10)},cor:COR[p?.classId]||'#ffffff',txt:FALAS[F(rnd(0,FALAS.length))],rosas:[],mx:x});
   o.corte=lugar(o,T.corta-.01,'pesco');return o;
  },
  passo(o,dt,t){
   anda(o,dt);const n=o.corte;
   // A câmera chega no rosto antes do corte e depois abre para caber o corpo e a cabeça.
   o.zoom=t<T.volta?mist(1.4,1.95,suave(faixa(t,T.agarra,T.mira))):mist(1.95,1.5,suave(faixa(t,T.volta+.1,T.pousa)));
   o.alto=t<T.volta?mist(80,116,suave(faixa(t,T.agarra,T.mira))):mist(116,70,suave(faixa(t,T.volta+.1,T.pousa)));o.mx=o.x+o.L*mist(12,54,suave(faixa(t,T.volta+.1,T.pousa)));
   vez(o,t,T.salta,()=>solta(o,o.de.x,o.de.y,12,50,PEDRA));vez(o,t,T.agarra,()=>solta(o,n.x+o.L*60,n.y-6,14,60,['#7fd68c','#38a677','#d2f7a8']));
   if(t>T.agarra&&t<T.ergue&&F(t*11)!==F((t-dt)*11))solta(o,o.x+rnd(-60,60),o.y+rnd(-4,8),2,30,PEDRA);
   vez(o,t,T.corta,()=>{solta(o,n.x,n.y,30,130,LUZ,{alto:1.2,dura:.8});g.MXGreciaChao?.vibra?.(1)});vez(o,t,T.volta,()=>solta(o,n.x,n.y,26,90,PEDRA,{alto:1.6,dura:.9}));
   // Do pescoço sai um chafariz de luz que vai acabando.
   if(t>T.volta&&t<T.panico&&F(t*16)!==F((t-dt)*16))solta(o,lugar(o,t,'pesco').x,lugar(o,t,'pesco').y-4,3,26+20*(1-faixa(t,T.volta,T.panico)),LUZ,{alto:3.4*(1-faixa(t,T.volta,T.panico))+.6,dura:.8});
   vez(o,t,T.pousa,()=>{solta(o,o.ate.x,o.ate.y,18,60,PEDRA);if(o.heroi){o.heroi.x=o.ate.x;o.heroi.y=o.ate.y-14;if(typeof clampCampaignEntity==='function')clampCampaignEntity(o.heroi)}});
   vez(o,t,T.racha,()=>solta(o,o.x,o.y-60,16,56,PEDRA));
   vez(o,t,T.desaba,()=>{o.blocos=blocos(o);solta(o,o.x,o.y-30,40,110,PEDRA,{alto:1.2,dura:.9})});vez(o,t,T.desaba+.32,()=>solta(o,o.x,o.y,26,96,PEDRA,{alto:.5}));
   // A plateia joga rosas até o fim.
   if(t>T.levanta&&F(t*9)!==F((t-dt)*9)){const l=limites();o.rosas.push({x:max(l.l,min(l.r,o.x+o.L*50+rnd(-230,230))),y:o.y+rnd(-70,46),h:rnd(230,300),v:rnd(150,220),t:0,i:F(rnd(0,9)),g:rnd(-26,26)})}
   for(const r of o.rosas){r.t+=dt;if(r.h>0){r.h=max(0,r.h-r.v*dt);r.x+=r.g*dt}}
  },
  pinta(c,o,t,s){
   const p=o.heroi,vira=o.L<0,h=p&&heroi(o,t),chao=r=>r.h>0?0:1;
   if(t>=T.corta&&t<T.corta+.15&&!g.MXWorld?.cfg?.motion){
    // O mundo some: só os dois, em sombra, e o fio de luz.
    const cam=g.MXCamera,V=g.MXView;c.save();c.globalAlpha=1;box(c,cam.x-30,cam.y-30,V.w/cam.z+60,V.h/cam.z+60,'#1b0730');
    vulto(c,'#8a3fd6',R(o.x-260),R(o.y-330),520,400,q=>figura(q,o,t,'corpo'));vulto(c,'#f7ecff',R(o.x-260),R(o.y-330),520,400,q=>figura(q,o,t,'heroi'));risco(c,o,faixa(t,T.corta,T.corta+.08),12);c.restore();return;
   }
   mancha(c,o.x,o.y+2,64,14,.34);for(const r of o.rosas)if(!r.h)rosa(c,r.x,r.y,r.i,1);
   if(p&&t>T.agarra&&t<T.pousa){mancha(c,h.x,o.y+8,18,5,.2)}else if(h)mancha(c,h.x,h.y,17,5,.32);
   // Corpo: inteiro, virando pedra de cima para baixo e, no fim, em blocos.
   const [e,i]=corpo(t),x=o.x+(t<.3?sin(t*120)*4:sacode(o,t))+(t>T.fala&&t<T.panico?sin(t*2.6)*9:0),ped=faixa(t,T.pedra,T.racha-.08);
   if(o.blocos)pintaBlocos(c,o,t-T.desaba);
   else if(ped<=0)M()?.quadro(c,e,i,'side',vira,x,o.y);
   else{
    const topo=o.y-175,y=mist(topo,o.y+40,ped),treme_=t>T.racha?sin(t*110)*2:0;
    if(ped<1){c.save();c.beginPath();c.rect(o.x-170,y,340,300);c.clip();M()?.quadro(c,e,i,'side',vira,x,o.y);c.restore()}
    c.save();c.beginPath();c.rect(o.x-170,topo-60,340,y-topo+60);c.clip();M()?.quadro(c,'estatua2',0,'side',vira,x+treme_,o.y);c.restore();
    if(ped<1)for(let k=-9;k<=9;k++){const a=(k*37%11+11)%11;box(c,o.x+k*8+a-5,y-2-(a%3)*2,7,3,k%2?'#f0ccff':'#c06bff')}
   }
   if(p){
    // A cabeça vai pendurada na mão; os olhos ainda varrem a arquibancada.
    const m=mao(p,h.i),X=h.x+m[0]*(vira?-1:1)-o.L*17*faixa(t,T.volta,T.levanta),Y=h.y+m[1],solta_=t>=T.volta,morta=t>T.panico+.1;
    if(h.rastro)for(let k=3;k>0;k--){const q=heroi(o,max(T.salta,t-k*.045));c.globalAlpha=.16*(4-k)/2;g.MXAnimation?.final?.(c,p,q.i,q.x,q.y,vira)}c.globalAlpha=1;
    if(solta_)M()?.peca(c,3,t>T.pedra+.3?2:morta?1:0,X+(t>T.fala&&t<T.panico?sin(t*34)*1.4:0),Y,{esc:1,pe:46,vira});
    comLuz(c,o,h,vira);
    const olho=faixa(t,T.levanta+.1,T.fala)*(1-faixa(t,T.panico-.2,T.panico));if(olho>0){const a=-PI/2+sin((t-T.levanta)*3.6)*.85;c.save();for(let d=10;d<260;d+=6){const w=4+d*.2;c.globalAlpha=olho*.26*(1-d/280);box(c,X+cos(a)*d-w/2,Y+16+sin(a)*d-3,w,6,F(d/6+t*20)%5?'#c06bff':'#ffffff')}c.restore()}
    // Brilho que corre a lâmina antes do golpe.
    const br=faixa(t,T.mira,T.corta-.1);if(br>0&&br<1){const f=g.MXAtlas?.[p.classId]?.final?.[h.i];if(f){const bx=h.x+(f[3]+6+br*15)*(vira?-1:1),by=h.y+f[4]-5-br*12,r=2+sin(br*PI)*11;box(c,bx-r,by-1,r*2,2,'#ffffff');box(c,bx-1,by-r,2,r*2,'#ffffff');box(c,bx-3,by-3,6,6,o.cor)}}
    if(t>T.fala&&t<T.panico+.06)balao(c,X-o.L*4,Y-24,o.txt,faixa(t,T.fala,T.fala+.55));
   }
   const some=faixa(t,T.corta+.15,T.corta+.42);if(t>=T.corta&&some<1){c.save();c.globalAlpha=1-some;risco(c,o,1,12*(1-some)+2);c.restore()}
   pintaGraos(c,o);for(const r of o.rosas)if(r.h)rosa(c,r.x,r.y-r.h,r.i,1);
  }};
 /* A estátua cortada em pedaços, tirados do próprio quadro dela. */
 function blocos(o){
  const q=mapa()?.mapa?.estatua2?.[1]?.[0];if(!q)return [];const [sx,sy,w,h,ox,oy]=q,cw=14,ch=13,l=[];
  for(let y=0;y<h;y+=ch)for(let x=0;x<w;x+=cw){const W=min(cw,w-x),H=min(ch,h-y),X=(ox+x+W/2)*ESC*(o.L<0?-1:1),Y=(oy+y+H/2)*ESC,alto=-Y/170;l.push({sx:sx+x,sy:sy+y,w:W,h:H,x:X,y:Y,x1:X*1.25+rnd(-16,16)*(1+alto*2),y1:rnd(-12,12),at:rnd(0,.05)+(1-min(1,alto))*.1,alto:2+rnd(0,14),a:rnd(-2.4,2.4),dur:.2+.28*min(1,alto)})}
  return l;
 }
 function pintaBlocos(c,o,t){
  const im=M()?.img?.('corpo_furia');if(!im)return;
  for(const b of o.blocos){const v=voo(max(0,t-b.at),{dur:b.dur,x0:b.x,y0:b.y,x1:b.x1,y1:b.y1,alto:b.alto,quica:7,rola:(b.x1-b.x)*.2,a1:b.a});c.save();c.imageSmoothingEnabled=false;c.translate(R(o.x+v.x),R(o.y+v.y));c.rotate(R(v.ang/(PI/8))*(PI/8));if(o.L<0)c.scale(-1,1);c.drawImage(im,b.sx,b.sy,b.w,b.h,-b.w*ESC/2,-b.h*ESC/2,b.w*ESC,b.h*ESC);c.restore()}
 }
})(globalThis);
