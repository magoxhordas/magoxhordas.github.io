/* A cena e o desenho das ults (regras em ult.js).
   No primeiro uso da partida o mundo para, a câmera chega perto e o herói faz a pose inteira, com o nome
   do golpe e uma fala; nos seguintes a mesma pose passa correndo, em meio segundo. Nada é desenhado por
   cima do corpo: os efeitos nascem do chão, da arma ou das mãos dele. */
(function(g){
'use strict';
const {max,min,round:R,floor:F,sin,cos,atan2,PI,hypot,abs}=Math,TAU=PI*2;
const faixa=(k,a,b)=>max(0,min(1,(k-a)/(b-a))),suave=k=>k*k*(3-2*k),sorte=(n,s=0)=>{const x=sin(n*127.1+s*311.7)*43758.5453;return x-F(x)};
// Em que ponto da pose o golpe sai: os mesmos números de scripts/lib/herois-ults.cjs.
const SOLTA={warrior:.74,viking:.67,archer:.78,mage:.77,necromancer:.88};
const TIMBRE={warrior:'ignis',viking:'boss_brute',archer:'zefiro',mage:'boss_frost',necromancer:'umbra'};
const INTEIRA={antes:.22,pose:2.15,sobra:.5},CURTA={antes:0,pose:.46,sobra:.08};
const ALTO=78;                                    // altura da bola de gelo sobre o peito do Mago
const QUEDA=160;                                   // quanto uma espada demora do céu ao chão (CFG.warrior.cai)
let cena=null,soltos=[],marcas=[],restos=new Map();

/* ── Peças ── */
let im;
function folha(){
 if(!im&&typeof Image!=='undefined'){im=new Image();im.src='assets/ults/ults.png?v='+(g.MXUltsAtlas?.v||0)}
 return im?.naturalWidth?im:null;
}
if(typeof document!=='undefined')folha();
function peca(c,nome,i,x,y,esc=1,vx=1,vy=1){
 const f=folha(),l=g.MXUltsAtlas.q[nome],q=l[max(0,min(l.length-1,i))];if(!f)return;
 x=R(x);y=R(y);
 if(esc===1&&vx===1&&vy===1){c.drawImage(f,q[0],q[1],q[2],q[3],x+q[4],y+q[5],q[2],q[3]);return}
 c.save();c.translate(x,y);c.scale(vx*esc,vy*esc);c.imageSmoothingEnabled=false;c.drawImage(f,q[0],q[1],q[2],q[3],q[4],q[5],q[2],q[3]);c.restore();
}
/* A flecha tem nove desenhos, de 0 a 90 graus; o resto é espelho. */
function flecha(c,x,y,a,esc=1){const u=cos(a),v=sin(a);peca(c,'flecha',R(atan2(abs(v),abs(u))/(PI/2)*8),x,y,esc,u<0?-1:1,v<0?-1:1)}
const pobre=()=>g.MXWorld.quality?.[2]<.5;
const caixa=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),w,h)};
const dentro=(x,y)=>x>18&&x<g.MXWorld.w-18&&y>200&&y<g.MXWorld.h-6;
const poe=o=>{if(soltos.length>260)soltos.shift();soltos.push(o)};
// O que fica no chão: queimado das espadas e geada da bola. Some sozinho.
const marca=o=>{if(marcas.length>(pobre()?50:110))marcas.shift();marcas.push(o)};

/* Uma fileira da onda de espadas, a `r` passos de quem cravou a primeira. */
function finca(f,r,abre,n){
 const passo=pobre()?58:42,q=max(2,R(r*2*abre/passo));
 if(!n)poe({t:'abalo',x:f.x,y:f.y,ms:0,dura:480});
 for(let i=0;i<q;i++){
  const a=f.rumo+(q>1?(i/(q-1)-.5)*2*abre:0)+(sorte(i,n)-.5)*.05,d=r+(sorte(i,n+9)-.5)*16,x=f.x+cos(a)*d,y=f.y+sin(a)*d;
  if(dentro(x,y)){
   const v=F(sorte(i,n+3)*3),ms=-F(sorte(i,n+5)*34);
   poe({t:'espada',x,y,v,ms,dura:680});marca({t:'queimado',x,y,v,ms:ms-QUEDA,dura:1500+sorte(i,n)*700});
   if((i+n)%3===0)poe({t:'pisada',x,y:y+2,ms:ms-QUEDA,dura:340});
  }
  const b=a+abre/max(1,q),u=f.x+cos(b)*(d+10),v=f.y+sin(b)*(d+10);
  if(!pobre()&&i%2===n%2&&dentro(u,v))poe({t:'fogo',nome:'labareda',x:u,y:v,v:i%2,ms:-QUEDA-10,dura:560});
 }
}
function estoura(o){
 poe({t:'estouro',x:o.ax,y:o.ay,ms:0,dura:600});
 marca({t:'geada',x:o.ax,y:o.ay+8,ms:0,dura:3500});
 for(let i=0;i<(pobre()?6:16);i++){const a=i*2.39996,v=.1+sorte(i,20)*.16;poe({t:'caco',x:o.ax,y:o.ay,vx:cos(a)*v,vy:sin(a)*v*.6,h:26+sorte(i,21)*52,ms:-F(sorte(i,22)*70),dura:560+sorte(i,23)*260,v:i})}
 const n=pobre()?8:13;
 for(let i=0;i<n;i++){
  const a=i*2.39996+.6,d=i?34+Math.sqrt(i/n)*120:0,x=o.ax+cos(a)*d,y=o.ay+sin(a)*d*.72+6;
  if(dentro(x,y))poe({t:'cristal',x,y,v:i%3,ms:-60-d*1.1,dura:3300+sorte(i)*420});
 }
}
function soca(o,x,y){
 poe({t:'fenda',nome:'fendaAlma',x,y,ms:0,dura:900});poe({t:'abalo',x,y:y+4,ms:0,dura:480});
 for(let i=0;i<(pobre()?2:5);i++)poe({t:'alma',x:x+(sorte(i,o.ms)-.5)*90,y:y+(sorte(i,30)-.5)*30,sobe:64+sorte(i,31)*40,ms:-i*60,dura:900,v:i});
 for(let i=0;i<(pobre()?6:11);i++){const a=i*2.39996,d=30+Math.sqrt(i/11)*88,u=x+cos(a)*d,v=y+sin(a)*d*.62;if(dentro(u,v))poe({t:'fogo',nome:'labaredaAlma',x:u,y:v,v:i%2,ms:-d*1.3,dura:560})}
}
/* O Viking gigante: cada passo levanta pó e os ombros soltam um bafo quente; a machadada racha o chão. */
const PENDE=[-.2,.04,.24];
function gigante(o,ms){
 const p=o.p,q=o._cena||(o._cena={x:p.x,y:p.y,andou:0,bafo:0,pe:1,bate:false});
 q.andou+=min(30,hypot(p.x-q.x,p.y-q.y));q.x=p.x;q.y=p.y;q.bafo-=ms;
 if(q.andou>36){q.andou=0;q.pe=-q.pe;poe({t:'pisada',x:p.x+q.pe*7,y:p.y+17,ms:0,dura:400})}
 if(q.bafo<=0&&!p.frozen){q.bafo=pobre()?360:150;q.lado=-(q.lado||1);poe({t:'bafo',x:p.x+q.lado*(13+sorte(o.ms)*10),y:p.y-24-sorte(o.ms,1)*16,z:p.y-1,v:q.lado>0?1:0,ms:0,dura:700,esc:1.5})}
 if(p.isCasting&&!q.bate){const a=p.lastAngle||0;marca({t:'queimado',x:p.x+cos(a)*50,y:p.y+14+sin(a)*38,v:F(sorte(o.ms,2)*3),ms:-150,dura:1100})}
 q.bate=!!p.isCasting;
}
function murcha(p){
 poe({t:'abalo',x:p.x,y:p.y+14,ms:0,dura:460});
 for(let i=0;i<7;i++)poe({t:'bafo',x:p.x+(i-3)*7,y:p.y-4-sorte(i)*26,z:p.y+(i%2?18:-1),v:i%2,ms:-i*35,dura:620,esc:1.5});
}
const corta=e=>poe({t:'corte',x:e.x,y:e.y-6,ms:0,dura:330});
/* O espírito acaba: vira um punhado de almas que voltam para o cajado. */
function desmancha(o){for(let i=0;i<(pobre()?5:11);i++)poe({t:'alma',x:o.x+(sorte(i,32)-.5)*70,y:o.y-sorte(i,33)*70,para:o.p,ms:-i*45,dura:900,v:i})}
/* A espada desce reta pela própria inclinação, crava, arde e quebra. */
function gladio(c,x,y,v,m,fim){
 if(m<QUEDA){const h=(1-m/QUEDA)*170;peca(c,'espada',v*10+(h>70?0:1),x+PENDE[v]*h,y-h);return}
 peca(c,'espada',v*10+(m<QUEDA+60?2:m<fim?3+F(m/70+v)%4:7+min(2,F((m-fim)/80))),x,y);
}
const QUADRO={
 espada(c,o){gladio(c,o.x,o.y,o.v,o.ms,440)},
 abalo(c,o){peca(c,'abalo',F(o.ms/o.dura*7),o.x,o.y)},
 pisada(c,o){peca(c,'pisada',F(o.ms/o.dura*6),o.x,o.y)},
 bafo(c,o){peca(c,'bafo',o.v*7+F(o.ms/o.dura*7),o.x,o.y-o.ms*.014,o.esc)},
 corte(c,o){peca(c,'corte',F(o.ms/o.dura*6),o.x,o.y)},
 caco(c,o){const k=o.ms/o.dura;peca(c,'caco',F(o.ms/45+o.v)%6,o.x+o.vx*o.ms,o.y+o.vy*o.ms-sin(k*PI)*o.h)},
 alma(c,o){
  const k=o.ms/o.dura,b=o.para?suave(k):0,x=o.para?o.x+(o.para.x-o.x)*b:o.x,y=o.para?o.y+(o.para.y-22-o.y)*b:o.y-o.sobe*k;
  c.save();c.globalAlpha=min(1,(1-k)*2.6,k*8);peca(c,'alma',F(o.ms/70+o.v)%8,x+sin(o.ms*.007+o.v*2)*(o.para?22*(1-b):9),y);c.restore();
 },
 fogo(c,o){peca(c,o.nome,o.v*8+min(7,F(o.ms/70)),o.x,o.y)},
 cristal(c,o){const falta=o.dura-o.ms;peca(c,'cristal',o.v*8+(o.ms<260?min(3,F(o.ms/62)):falta<330?5+min(2,F((330-falta)/110)):4),o.x,o.y)},
 estouro(c,o){peca(c,'estouro',F(o.ms/60),o.x,o.y,1.25)},
 fenda(c,o){const falta=o.dura-o.ms;peca(c,o.nome,falta<160?8+F((160-falta)/80):o.ms<250?F(o.ms/50):5+F(o.ms/90)%3,o.x,o.y,o.esc||1)},
};
function tick(ms){
 for(const o of soltos)o.ms+=ms;for(const o of marcas)o.ms+=ms;
 soltos=soltos.filter(o=>o.ms<o.dura);marcas=marcas.filter(o=>o.ms<o.dura);
 for(const o of g.MXUlt.fx){
  if(o.t==='gigante'&&!o.fim)gigante(o,ms);
  // O espírito deixa fogo onde pisa.
  if(o.t==='espirito'&&o.anda){o._chao=(o._chao||0)+ms;if(o._chao>(pobre()?380:210)){o._chao=0;poe({t:'fogo',nome:'labaredaAlma',x:o.x+(sorte(o.ms)-.5)*34,y:o.y+12,v:F(o.ms)%2,ms:0,dura:560})}}
  // Por onde a flecha passa, o chão levanta.
  if(o.t==='rajada')for(const q of o.tiros){q.po=q.po??50;while(q.po<q.foi&&q.po<1500){const x=q.x+cos(q.a)*q.po,y=q.y+sin(q.a)*q.po+22;if(dentro(x,y))poe({t:'pisada',x,y,ms:0,dura:420});q.po+=pobre()?170:84}}
 }
 for(const [p,r] of restos)if((r.ms+=ms)>r.dura||p.isMoving||p._dashActive)restos.delete(p);
}

/* ── O chefe que volta ── desenhado à parte, tingido de alma, com a barra desmanchando em fumaça. */
// Ajuste de cada retrato: [tamanho, desce, vai para o lado]. O resto já vem no tamanho certo.
const LADO=[420,340],PES=[210,296],MEDIDA={
 boss_skel_king:[1.15],boss_aracne:[1.3],boss_orc:[1.4],boss_balrog:[1.1],boss_medusa:[1,-6],boss_dune_breaker:[.8,-8],boss_borralho:[1,-10],guarda:[1.9,-27],
};
function vulto(o,t,p){
 const q=F(t*12),chave=q+'|'+R(p*24);
 if(o._chave===chave)return true;
 const novo=()=>Object.assign(document.createElement('canvas'),{width:LADO[0],height:LADO[1]});
 const a=o._corpo||(o._corpo=novo()),b=o._borda||(o._borda=novo()),c=a.getContext('2d'),d=b.getContext('2d'),[esc=1,dy=0,dx=0]=MEDIDA[o.id]||[];
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,...LADO);c.imageSmoothingEnabled=false;
 c.save();c.translate(PES[0]+dx,PES[1]+dy);c.scale(esc,esc);
 let ok=false;try{ok=corpo(c,o,q/12,p)!==false}catch(_){}
 c.restore();if(!ok)return false;
 o._chave=chave;
 // Contorno: a mesma silhueta numa cor só.
 d.globalCompositeOperation='source-over';d.clearRect(0,0,...LADO);d.drawImage(a,0,0);d.globalCompositeOperation='source-in';d.fillStyle='#b9ffb4';d.fillRect(0,0,...LADO);
 // Alma: a luz do desenho continua, a cor vira uma só; clareia em cima e escurece no pé.
 c.globalCompositeOperation='color';c.fillStyle='#3fd96a';c.fillRect(0,0,...LADO);
 const v=c.createLinearGradient(0,PES[1]-150,0,PES[1]+16);v.addColorStop(0,'#8dffa04d');v.addColorStop(.6,'#46d97038');v.addColorStop(1,'#0c4a3499');
 c.globalCompositeOperation='source-over';c.fillStyle=v;c.fillRect(0,0,...LADO);c.globalCompositeOperation='destination-in';c.drawImage(b,0,0);
 // A barra vira fumaça: linhas de pixel que somem de baixo para cima.
 c.globalCompositeOperation=d.globalCompositeOperation='destination-out';c.fillStyle=d.fillStyle='#000';
 for(let y=0;y<30;y+=2)for(let x=0;x<LADO[0];x+=4)if(sorte(x*.7+q,y)<y/30*.95){c.fillRect(x,PES[1]-18+y,4,2);d.fillRect(x,PES[1]-18+y,4,2)}
 return true;
}
/* p segue a conta de MXAudienceArt.actor: abaixo de .45 anda, de .46 a .95 golpeia, 1 parado. */
function corpo(c,o,t,p){
 if(o.id==='hunter_spider')return g.MXCacadora.retrato(c,0,0,t,{golpe:p>.46&&p<.95?(p-.46)/.49:0});
 if(o.id==='guarda'){
  const s=o._guarda||(o._guarda={type:'death_knight',x:0,y:0,phase:0});s.visualTime=t*1000;s.moving=p<.45;s.attackAnim=p>.46&&p<.95?(1-(p-.46)/.49)*700:0;
  if(s.arte)s.arte.vista='side',s.arte.vira=false,s.arte.andou=t*60;return g.MXExercito.desenha(c,s,t*1000);
 }
 return g.MXAudienceArt.actor(c,o.id,0,0,t,p);
}
/* sobe de 0 a 1: quanto do corpo já saiu do chão. */
function espirito(c,o,t,{sobe=1,alfa=1}={}){
 const p=o.golpe>=0?.46+min(.999,o.golpe)*.489:o.anda?.42:1;
 if(alfa<=0||sobe<=0||!vulto(o,t/1000,p))return;
 // No golpe ele recua, avança com o corpo e volta.
 const b=o.golpe,vai=!(b>=0)?0:b<.34?-8*sin(b/.34*PI/2):b<.5?-8+34*suave((b-.34)/.16):26*(1-suave(faixa(b,.5,1)));
 const x=R(o.x+vai*o.lado),pe=R(o.y+14),h=R(LADO[1]*1),cai=R((1-sobe)*190),flutua=sobe<1?0:R(sin(t*.004)*2);
 c.save();c.imageSmoothingEnabled=false;
 caixa(c,x-34,pe-3,68,6,'#05140c66');caixa(c,x-26,pe-5,52,10,'#05140c55');
 if(sobe<1){c.beginPath();c.rect(x-LADO[0]/2,pe-PES[1],LADO[0],PES[1]);c.clip()}
 c.translate(x,pe+cai+flutua);if(o.lado>0)c.scale(-1,1);
 const poe=(q,dx,dy)=>c.drawImage(q,dx-PES[0],dy-PES[1],LADO[0],h);
 c.globalAlpha=.5*alfa;for(const [a,b] of [[-2,0],[2,0],[0,-2]])poe(o._borda,a,b);
 c.globalAlpha=.9*alfa;poe(o._corpo,0,0);
 c.restore();
}

/* ── No mundo ── */
const fxs=()=>g.MXUlt.fx;
const RENTE={fenda:1,abalo:1,pisada:1};             // desenhados no chão, debaixo de todo mundo
function under(c){
 for(const o of marcas){
  if(o.ms<0||!g.MXCamera.visible(o,170))continue;const some=min(1,(o.dura-o.ms)/600);
  c.save();c.globalAlpha=(o.t==='geada'?.72:.9)*some;
  if(o.t==='geada')peca(c,'geada',min(2,F(o.ms/70)),o.x,o.y);else peca(c,'queimado',o.v*3+(o.ms<320?0:o.ms<760?1:2),o.x,o.y);
  c.restore();
 }
 for(const o of soltos)if(RENTE[o.t]&&o.ms>=0&&g.MXCamera.visible(o,130))QUADRO[o.t](c,o);
 for(const o of fxs())if(o.t==='bola'&&!o.caiu){
  const k=min(1,o.ms/g.MXUlt.CFG.mage.voo),x=o.x+(o.ax-o.x)*k,y=o.y+ALTO+(o.ay-o.y-ALTO)*k,w=R(20+k*24);
  c.save();c.globalAlpha=.18+k*.3;for(const [v,l] of [[-6,.6],[-4,.85],[-2,1],[2,1],[4,.85],[6,.6]])caixa(c,x-w*l,y+v,R(w*l)*2,2,'#04101c');c.restore();
 }
}
function ents(c,t){
 const l=soltos.filter(o=>o.ms>=0&&!RENTE[o.t]&&g.MXCamera.visible(o,80)).map(o=>({y:o.z??(o.t==='estouro'?o.y+60:o.t==='corte'||o.t==='alma'?o.y+40:o.y),fn:()=>QUADRO[o.t](c,o)}));
 for(const o of fxs()){
  if(o.t==='bola'&&!o.caiu)l.push({y:o.ay+90,fn:()=>{
   const k=min(1,o.ms/g.MXUlt.CFG.mage.voo),x=o.x+(o.ax-o.x)*k,y=o.y+(o.ay-20-o.y)*k*k-sin(k*PI)*46;
   // Rastro: riscos de geada no rumo da queda e cacos que ficam para trás.
   const v=(o.ax-o.x)*.9,w=(o.ay-20-o.y)*2*k-cos(k*PI)*46*PI,d=hypot(v,w)||1,ux=-v/d,uy=-w/d,n=pobre()?6:15;
   for(let i=0;i<n;i++){
    const l=(i/(n-1)-.5)*2,r=(34+sorte(i,F(o.ms/60))*52)*(.35+k),X=x-uy*l*36+ux*(26-abs(l)*18),Y=y+ux*l*36+uy*(26-abs(l)*18);
    for(let j=0,z;j<r;j+=z){const t=j/r;z=t<.35?4:t<.7?3:2;caixa(c,X+ux*j,Y+uy*j,z,z,t<.3?'#ffffff':t<.65?'#d6f5ff':'#8fd8f5')}
   }
   if(!pobre())for(let i=0;i<7;i++){const u=(i/7+o.ms*.0032)%1;peca(c,'caco',F(o.ms/50+i)%6,x+ux*(30+u*70)+(sorte(i)-.5)*50,y+uy*(30+u*70)+(sorte(i,2)-.5)*40)}
   peca(c,'bola',F(o.ms/30)%12,x,y,1.3+k*.4);
  }});
  if(o.t==='espirito'&&!(o.est==='cena'&&cena))l.push({y:o.y,fn:()=>espirito(c,o,t,{alfa:o.est==='some'?1-o.ms/g.MXUlt.CFG.necromancer.some:1,sobe:o.est==='some'?1-.5*o.ms/g.MXUlt.CFG.necromancer.some:1})});
 }
 return l;
}
/* Rastro de vento: uma fita clara que afina e se abre em dois fios ondulados, com folhas soltas. */
function fita(c,q){
 const k=faixa(q.ms,0,g.MXUlt.CFG.archer.rastro+300);if(k>=1)return;
 const ux=cos(q.a),uy=sin(q.a),fim=min(q.foi,2400),passo=pobre()?9:6,cam=g.MXCamera,V=g.MXView,x0=cam.x-20,y0=cam.y-20,x1=cam.x+V.w/cam.z+20,y1=cam.y+V.h/cam.z+20;
 const cauda=max(0,fim-1500*(1-k*.6)),abre=6+k*17,meio=[];
 c.save();
 for(let u=max(26,cauda);u<fim-30;u+=passo){
  const x=q.x+ux*u,y=q.y+uy*u;if(x<x0||y<y0||x>x1||y>y1)continue;
  const some=1-k-(1-u/fim)*.35;if(some<=0)continue;
  c.globalAlpha=min(1,some*1.4);
  const w=k<.06?7:k<.16?5:k<.28?4:k<.44?2:0;
  // O miolo é um risco só: pedaços do tamanho do traço, um encostado no outro.
  if(w)for(let v=0;v<passo;v+=w){const X=x+ux*v-w/2,Y=y+uy*v-w/2;if(w>3)caixa(c,X-2,Y-2,w+4,w+4,'#5b9a3c');meio.push(X,Y,w,c.globalAlpha)}
  // Dois fios de vento se cruzam em volta da haste, como uma broca, e se abrem ao sumir.
  for(const l of [0,PI]){const f=u*.062-q.ms*.016+l,d=sin(f)*abre;if(sorte(R(u/passo),l+3)>.95-k*.6)continue;const perto=cos(f)>0;caixa(c,x-uy*d-1,y+ux*d-1,perto?4:3,perto?3:2,perto?'#e4f08a':'#5b9a3c')}
 }
 for(let i=0;i<meio.length;i+=4){c.globalAlpha=meio[i+3];caixa(c,meio[i],meio[i+1],meio[i+2],meio[i+2],'#fdfadf')}
 // O sopro da largada: três pontas de vento que se abrem na boca do arco.
 if(q.ms<230&&q.foi<2400)for(let i=0;i<3;i++){const j=faixa(q.ms-i*26,0,170);if(j<=0||j>=1)continue;const w=(9+i*7)*(.5+j),b=34+i*15+j*46;c.globalAlpha=1-j;for(let z=-w;z<=w;z+=3){const u=b-abs(z)*.95;caixa(c,q.x+ux*u-uy*z-1,q.y+uy*u+ux*z-1,4,3,abs(z)<w*.4?'#fdfadf':'#93d37e')}}
 c.globalAlpha=min(1,(1-k)*2);
 for(let i=0;i<(pobre()?5:12);i++){const u=60+sorte(i,q.lado)*min(fim,1100),d=(sorte(i,q.lado+2)-.5)*(20+k*70),x=q.x+ux*u-uy*d,y=q.y+uy*u+ux*d+k*k*22;if(u<fim)peca(c,'folha',F(q.ms/70+i)%4,x,y)}
 c.restore();
 if(q.foi<2400)flecha(c,q.x+ux*q.foi,q.y+uy*q.foi,q.a);
}
function over(c,t){
 for(const o of fxs())if(o.t==='rajada'){
  const f=g.MXUlt.CFG.archer,falta=f.mira+o.n*f.intervalo-o.ms;
  // A mira: um fio de vento curto que mostra para onde vai a próxima.
  if(o.n<f.tiros&&falta>0&&falta<260){const p=o.p,k=1-falta/260,ux=cos(o.rumo),uy=sin(o.rumo);c.save();for(let i=0;i<16;i++){const u=34+i*22*k;c.globalAlpha=.75*k*(1-i/17);caixa(c,p.x+ux*u-1,p.y-8+uy*u-1,i%2?4:2,2,'#e4f08a')}c.restore()}
  for(const q of o.tiros)fita(c,q);
 }
}

/* ── A cena ── */
const ativa=()=>!!cena&&(cena.p===player||gameMode===2&&cena.p===player2);
const de=p=>ativa()&&cena.p===p;
function comeca(p,inteira,fim){
 const cam=g.MXCamera,T=inteira?INTEIRA:CURTA,D=g.MXUlt.DADOS[p.classId],id=g.MXUlt.ultimoChefe();
 cena={p,t:0,inteira,T,fim,feito:0,parado:Date.now(),de:{x:cam.x,y:cam.y,z:cam.z},dura:T.antes+T.pose+T.sobra,
  fala:inteira?D.falas[F(Math.random()*D.falas.length)].replace('{nome}',g.MXUlt.CHEFES[id].nome):'',alma:p.classId==='necromancer'?fxs().find(o=>o.t==='espirito'&&o.p===p):null};
 cena.piso=inteira?piso():null;restos.delete(p);g.Audio?.reforged?.('windup',TIMBRE[p.classId]);
}
/* O que a HUD ocupa embaixo: até que altura e até que lado. O nome da ult desvia disso. */
function piso(){
 const c=g.document?.getElementById?.('canvas')?.getBoundingClientRect?.(),o={topo:1,borda:0,fim:1};if(!c?.height)return o;
 for(const q of ['#vg-hud .vh-party','#necromancer-resource-hud']){
  const h=g.document.querySelector(q)?.getBoundingClientRect?.();if(!h?.width||h.top<c.top+c.height*.5)continue;
  o.topo=min(o.topo,(h.top-c.top)/c.height);o.borda=max(o.borda,(h.right-c.left)/c.width);
 }
 const m=g.MXMiniMapa?.area,V=g.MXView;if(m&&m.y>V.h*.5&&m.x>V.w*.6)o.fim=m.x/V.w;
 return o;
}
/* Onde a pose está, de 0 a 1. A curta pula o começo. */
function pose(s){const u=faixa(s.t,s.T.antes,s.T.antes+s.T.pose),z=SOLTA[s.p.classId]+.02;return s.inteira?min(1,u*z+faixa(s.t,s.dura-s.T.sobra,s.dura)*.13):.3+(z-.3)*u}
function pula(){if(!cena||!cena.inteira||cena.t<.45)return false;cena.t=max(cena.t,cena.dura-.12);return true}
// Para onde a câmera olha, a partir do herói: quem mexe no chão fica mais alto na tela, longe do nome da ult.
const OLHA={warrior:6,viking:-4,archer:2,mage:-34,necromancer:-12};
function camera(s){
 if(!s.inteira||g.MXWorld.cfg.motion)return;
 const V=g.MXView,w=g.MXWorld,cam=g.MXCamera,k=suave(faixa(s.t,0,.6))*(1-suave(faixa(s.t,s.dura-.3,s.dura)));
 // No instante do golpe a câmera dá um soco para a frente e volta.
 const soco=s.solto===undefined?0:.075*(1-faixa(s.t-s.solto,0,.3))**2,z=(s.de.z+(max(s.de.z,min(2,s.de.z*1.7))-s.de.z)*k)*(1+soco),mira=(de,centro,tam,lim)=>{const meio=de+tam/s.de.z/2,span=tam/z,pos=meio+(centro-meio)*k-span/2;return max(0,min(max(0,lim-span),R(pos*V.s)/V.s))};
 cam.z=z;cam.x=mira(s.de.x,s.alma?(s.p.x*2+s.alma.x)/3:s.p.x,V.w,w.w);cam.y=mira(s.de.y,s.p.y+OLHA[s.p.classId],V.h,w.h+56);
}
/* O Viking cresce em três trancos. */
function cresce(p){
 if(!de(p))return 0;const k=pose(cena),t=g.MXUlt.CFG.viking.tamanho-1,l=cena.inteira?[.36,.48,.6]:[.38,.48,.58];let e=0;
 l.forEach((v,i)=>{if(k>=v)e=(i+1)/3+(k<v+.035?.14:0)});return 1+t*e;
}
function passo(dt){
 const s=cena;if(!s)return;
 const antes=pose(s);s.t+=dt;const k=pose(s),cls=s.p.classId,flash=g.MXWorld.cfg.flash;
 camera(s);
 if(cls==='viking')for(const v of s.inteira?[.36,.48,.6]:[.48])if(antes<v&&k>=v){triggerScreenShake(6+v*8,200);g.Audio?.reforged?.('hit','boss_brute');s.tranco=s.t}
 if(cls==='necromancer'&&antes<.2&&k>=.2){triggerScreenShake(8,240);g.Audio?.reforged?.('rupture','umbra')}
 if(!s.feito&&k>=SOLTA[cls]){s.feito=1;s.solto=s.t;s.clarao=flash?.12:0;triggerScreenShake(cls==='archer'?9:15,360);g.Audio?.reforged?.('rupture',TIMBRE[cls]);if(cls==='viking')g.Audio?.reforged?.('queda','pancada')}
 s.clarao=max(0,(s.clarao||0)-dt);
 for(const q of parts)q.update();releaseDeadParts();updateScreenShake(dt);
 g.CombatJuiceSystem?.atualizar?.(dt);
 if(s.t>=s.dura){cena=null;restos.set(s.p,{ms:0,k:min(.97,k),dura:300});s.fim()}
 updateUI();
}
const relogio=t=>ativa()?cena.parado+(t-cena.parado)*.12:t;
function limpa(){cena=null;soltos=[];marcas=[];restos.clear()}
/* O fim da pose, já com a luta andando, se o herói não saiu do lugar. */
function resto(c,p,pe){const r=restos.get(p);return !!r&&g.MXAnimation.cena(c,p,'ult',r.k+(1-r.k)*r.ms/r.dura,R(p.x),R(pe))}

/* Camadas da cena: atras fica por baixo do herói; frente, por cima do chão em volta dele. */
const viraDe=p=>p.dir==='right'||p.dir!=='left'&&cos(p.lastAngle??PI)>.1?1:-1;
/* O pó que corre pelo chão: s é há quanto tempo (em segundos) foi a pancada. */
const onda=(c,x,y,s)=>{if(s>=0&&s<.5)peca(c,'abalo',F(s*14),x,y)};
const CENAS={
 warrior:{
  atras(c,s,x,y,k,t){
   // Espadas descem em volta dele enquanto a dele ainda está no alto.
   const n=s.inteira?9:5;for(let i=0;i<n;i++){const a=i/n*TAU+.4,e=k-(.3+i*(.3/n)),r=62+sorte(i)*46,u=x+cos(a)*r,v=y+sin(a)*r*.55;if(e<=0||sin(a)>0)continue;espadaEm(c,u,v,i,e,k,t)}
   if(k>=.74){peca(c,'fendaFogo',min(7,F((k-.74)*60)),x+viraDe(s.p)*12,y+2);onda(c,x+viraDe(s.p)*12,y+4,s.t-s.solto)}
   brasas(c,x,y,k,t,['#fff6c4','#ffd03a','#ff8a1c','#d8321a']);
  },
  frente(c,s,x,y,k,t){const n=s.inteira?9:5;for(let i=0;i<n;i++){const a=i/n*TAU+.4,e=k-(.3+i*(.3/n)),r=62+sorte(i)*46;if(e>0&&sin(a)>0)espadaEm(c,x+cos(a)*r,y+sin(a)*r*.55,i,e,k,t)}},
 },
 viking:{
  atras(c,s,x,y,k,t){
   if(k>.355){const n=k<.48?0:k<.6?1:2,e=[.62,.84,1.08][n],abre=min(2,F((k-[.355,.48,.6][n])*60));peca(c,'cratera',n===2&&abre===2?3+F(t/110)%3:max(abre,n),x,y+2,e);onda(c,x,y+4,s.t-s.tranco)}
   // Pedras soltas sobem com ele a cada tranco.
   for(let i=0;i<22;i++){const u=k*1.5-.45-sorte(i)*.3;if(u<=0||u>1)continue;const a=i*2.39996,r=26+sorte(i,2)*60,h=sin(u*PI)*(18+sorte(i,3)*46);peca(c,'pedra',(i%3?0:4)+F(t/90+i)%4,x+cos(a)*r,y+sin(a)*r*.4-h)}
   // Bafo quente nos ombros, atrás dele.
   if(k>.36)for(let i=0;i<6;i++){const u=(t*.0011+i/6)%1,e=cresce(s.p)||1;peca(c,'bafo',(i%2)*7+F(u*7),x+(i%2?1:-1)*(7+sorte(i,6)*7)*e,y-(28+sorte(i,7)*12)*e-u*8)}
   brasas(c,x,y,k,t,['#ffe0b0','#ff9a5a','#d8321a','#7a1f1c']);
  },
 },
 archer:{
  atras(c,s,x,y,k,t){
   // O vento da arena inteira corre para o arco.
   const v=viraDe(s.p),forca=faixa(k,.12,.4)*(1-faixa(k,.78,.84)),px=x+v*26,py=y-26,V=g.MXView,cam=g.MXCamera,largo=V.w/cam.z;
   if(forca>0)for(let i=0;i<(pobre()?12:30);i++){const u=(t*.0011*(1+sorte(i)*.8)+sorte(i,1))%1,dy=(sorte(i,2)-.5)*150*(1-u),X=px-v*(1-u)*largo*.6,Y=py+dy+sin(u*7+i)*6*(1-u),n=8+u*22;c.globalAlpha=forca*min(1,u*3);caixa(c,min(X,X-v*n),Y,R(n),i%4?1:2,['#fdfadf','#e4f08a','#93d37e','#5b9a3c'][i%4])}
   c.globalAlpha=1;
   for(let i=0;i<14;i++){const u=(t*.0006+sorte(i,5))%1,a=u*7+i,r=(1-u)*95+14;if(forca>.1)peca(c,'folha',F(t/80+i)%4,px+cos(a)*r,py+sin(a)*r*.5)}
   // A primeira flecha sai já na cena; quando o mundo volta a andar ela acerta quem estava na linha.
   if(k>.78)fita(c,{x:s.p.x,y:s.p.y-8,a:s.p.lastAngle||0,foi:40+faixa(k,.78,.9)*660,ms:faixa(k,.78,.9)*90,lado:0});
  },
 },
 mage:{
  atras(c,s,x,y,k,t){
   // O chão congela a partir dos pés dele.
   const g0=faixa(k,.2,.5);if(g0>0){c.globalAlpha=.6*g0;peca(c,'geada',g0<.4?0:g0<.8?1:2,x,y);c.globalAlpha=1}
   for(let i=0;i<7;i++){const a=i/7*TAU+.3,e=k-.26-i*.03,r=44+sorte(i)*34;if(e>0)peca(c,'cristal',(i%3)*8+min(4,F(e*34)),x+cos(a)*r,y+sin(a)*r*.42)}
  },
  frente(c,s,x,y,k,t){
   const cres=s.inteira?suave(faixa(k,.14,.62)):faixa(k,.28,.6);if(cres<=0)return;
   const cx=x,cy=y-14-ALTO,e=.12+cres*1.18;
   // Neve de todos os lados entra na bola.
   for(let i=0;i<(pobre()?14:34);i++){const u=(t*.0012+sorte(i))%1,a=sorte(i,1)*TAU,r=(1-u)*(90+sorte(i,2)*60)+18*e,z=u<.6?2:3;if(k<.76)caixa(c,cx+cos(a+u*1.4)*r,cy+sin(a+u*1.4)*r*.8,z,z,i%3?'#d6f5ff':'#ffffff')}
   if(k<.76)for(let i=0;i<(pobre()?3:8);i++){const u=(t*.0009+i/8)%1,a=i*2.39996+u*2.2,r=(1-u)*96+20*e;peca(c,'caco',F(t/60+i)%6,cx+cos(a)*r,cy+sin(a)*r*.7)}
   peca(c,'bola',F(t/46)%12,cx,cy+(k>.4&&k<.72?R(sin(t*.05)):0)+(k>.7?-R(faixa(k,.7,.77)*8):0),e);
  },
 },
 necromancer:{
  atras(c,s,x,y,k,t){
   const o=s.alma;if(!o)return;const ox=R(o.x),oy=R(o.y+14),abre=faixa(k,.2,.36);
   if(abre>0)peca(c,'fendaAlma',abre<1?F(abre*5):5+F(t/90)%3,ox,oy,1.2);
   // Dois arrancos: o chão responde a cada um.
   for(const v of s.inteira?[.2,.42,.6]:[.42])onda(c,ox,oy+4,(k-v)*2.4);
   almas(c,ox,oy,k,t,0);
   const sobe=s.inteira?suave(faixa(k,.34,.74)):faixa(k,.3,.8);
   if(sobe>0){espirito(c,o,t,{sobe});if(sobe<1)for(let i=0;i<9;i++)peca(c,'labaredaAlma',(i%2)*8+2+F(t/70+i)%4,ox+(i-4)*13,oy+3+(i%2)*3)}
   brasas(c,x,y,k,t,['#f4ffe0','#c4ff8a','#6feb49','#2e9a3c']);
  },
  frente(c,s,x,y,k,t){if(s.alma)almas(c,R(s.alma.x),R(s.alma.y+14),k,t,1)},
 },
};
function espadaEm(c,x,y,i,e,k,t){
 const m=e*2300;if(m>QUEDA){peca(c,'queimado',(i%3)*3+(m<500?0:1),x,y);if(m<QUEDA+300)peca(c,'pisada',F((m-QUEDA)/50),x,y+3)}
 if(k>=.8&&m>QUEDA){const q=F((k-.8)*32);if(q<3)peca(c,'espada',(i%3)*10+7+q,x,y)}else gladio(c,x,y,i%3,m<QUEDA+60?m:QUEDA+60+(t+i*90)%1e5,1e9);
}
/* Almas saem da fenda e sobem rodando em volta de quem volta: metade por trás (lado 0), metade pela frente. */
function almas(c,x,y,k,t,lado){
 const f=faixa(k,.24,.44);if(f<=0)return;
 for(let i=0;i<(pobre()?5:10);i++){const u=(t*.00052+i/10)%1,a=u*7+i*2.1;if((sin(a)>0?1:0)!==lado||sorte(i,9)>f)continue;c.globalAlpha=min(1,u*6,(1-u)*3);peca(c,'alma',F(t/80+i)%8,x+cos(a)*(58-u*22),y+sin(a)*10-u*128)}
 c.globalAlpha=1;
}
/* O instante do golpe: por um piscar, traços correm para o herói de todos os lados. */
function raios(c,s,x,y,cor,luz){
 const k=(s.t-s.solto)/.17;if(!(k>=0&&k<1)||!g.MXWorld.cfg.flash)return;
 const n=pobre()?12:20,q=F(k*3);
 for(let i=0;i<n;i++){
  const a=(i+sorte(i,q+50)*.8)/n*TAU,r0=78+sorte(i,q+51)*70+k*60,r1=r0+150+sorte(i,q+52)*190,u=cos(a),v=sin(a)*.8;c.globalAlpha=(1-k)*.95;
  for(let r=r0,z;r<r1;r+=z){z=2+F((r-r0)/46)*2;caixa(c,x+u*r-z/2,y+v*r-z/2,z,z,i%3?luz:cor)}
 }
 c.globalAlpha=1;
}
/* Fagulhas que sobem do chão em volta do herói. */
function brasas(c,x,y,k,t,cs){const f=faixa(k,.08,.4);for(let i=0;i<(pobre()?12:30);i++){const u=(t*.0007*(1+sorte(i)*.7)+sorte(i,1))%1;if(sorte(i,2)>f)continue;caixa(c,x+(sorte(i,3)-.5)*230+sin(u*6+i)*6,y+(sorte(i,4)-.4)*50-u*110,u<.4?2:1,u<.3?4:u<.7?3:2,cs[min(3,F(u*4))])}}
function sobre(c){
 if(!ativa())return;
 const s=cena,p=s.p,cam=g.MXCamera,V=g.MXView,k=pose(s),x=R(p.x),y=R(p.y+14),t=Date.now(),D=CENAS[p.classId],luz=s.inteira?suave(faixa(s.t,0,.28))*(1-faixa(s.t,s.dura-.22,s.dura)):faixa(s.t,0,.08)*(1-faixa(s.t,s.dura-.1,s.dura))*.7;
 c.save();c.globalAlpha=.68*luz;c.fillStyle='#050914';c.fillRect(cam.x-24,cam.y-24,V.w/cam.z+48,V.h/cam.z+48);c.globalAlpha=1;c.imageSmoothingEnabled=false;
 if(s.solto!==undefined)raios(c,s,x,y-26,g.MXUlt.DADOS[p.classId].cor,g.MXUlt.DADOS[p.classId].luz);
 D.atras?.(c,s,x,y,k,t);c.globalAlpha=1;
 const e=cresce(p)||1,w=R(17*e);
 c.save();c.globalAlpha=.34;for(const [v,l] of [[-3,.7],[-1,1],[1,1],[3,.7]])caixa(c,x-w*l,y+v,R(w*l)*2,2,'#000000');c.restore();
 c.save();c.translate(x,y);if(p.classId==='viking')c.scale(e,e);g.MXAnimation.cena(c,p,'ult',k,0,0);c.restore();
 D.frente?.(c,s,x,y,k,t);
 if(s.clarao>0){c.globalAlpha=s.clarao*3.4;c.fillStyle=g.MXUlt.DADOS[p.classId].luz;c.fillRect(cam.x-24,cam.y-24,V.w/cam.z+48,V.h/cam.z+48)}
 c.restore();
}
/* Faixas de cinema, nome da ult e a fala, direto na tela. */
const FONTE='"Vigil Pixel",monospace';
function tela(c,W,H){
 if(!ativa()||!cena.inteira)return;
 const s=cena,D=g.MXUlt.DADOS[s.p.classId],entra=suave(faixa(s.t,.05,.4)),sai=1-suave(faixa(s.t,s.dura-.26,s.dura)),a=entra*sai,u=max(1,F(min(W/420,H/250))),h=R(24*u*a);
 c.save();c.fillStyle='#04070e';c.fillRect(0,0,W,h);c.fillRect(0,H-h,W,h);
 c.fillStyle=D.cor;c.fillRect(0,h-u,W,u);c.fillRect(0,H-h,W,u);
 const nome=faixa(s.t,.55,.8)*sai;
 if(nome>0){
  // O nome fica rente à faixa de baixo e a fala dentro dela, para não tapar o que acontece no chão.
  // Havendo cartão da HUD no caminho, o bloco anda para o lado; em dupla, sobe para cima dos dois.
  const t=D.nome.toUpperCase(),larga=(q,tam)=>{c.font=tam+'px '+FONTE;return c.measureText(q).width/2},meio=max(larga(t,24*u),larga('“'+s.fala+'”',8*u))+8*u,b=s.piso.borda*W;
  const solto=b+meio*2<s.piso.fim*W,y=R(solto?H-h-14*u:min(H-h-30*u,s.piso.topo*H-28*u)),yFala=solto?H-R(h/2)+3*u:y+20*u,cx=R(solto?max(W/2,b+meio):W/2),risco=(q,tam,X,Y,cor,sombra)=>{c.font=tam+'px '+FONTE;c.textAlign='center';c.textBaseline='alphabetic';const a=c.globalAlpha;c.globalAlpha=a**4;c.fillStyle=sombra;for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1],[1,2],[0,2]])c.fillText(q,X+i*u,Y+j*u);c.globalAlpha=a;c.fillStyle=cor;c.fillText(q,X,Y)};
  c.globalAlpha=nome;const larg=R(150*u*suave(nome));c.fillStyle='#04070e';c.fillRect(cx-larg,y+6*u,larg*2,3*u);c.fillStyle=D.cor;c.fillRect(cx-larg+u,y+7*u,larg*2-2*u,u);
  risco(t,24*u,cx+R((1-nome)*30*u),y,D.luz,'#04070e');
  if(s.t>.95){c.globalAlpha=faixa(s.t,.95,1.15)*sai;risco('“'+s.fala+'”',8*u,cx,yFala,'#eaf6ff','#04070e')}
 }
 c.restore();
}
g.MXUltCena={SOLTA,MEDIDA,comeca,ativa,de,pula,passo,relogio,sobre,tela,tick,limpa,finca,estoura,soca,corta,murcha,desmancha,cresce,resto,under,ents,over,vulto,espirito,get cena(){return cena},get soltos(){return soltos},get marcas(){return marcas}};
})(globalThis);
