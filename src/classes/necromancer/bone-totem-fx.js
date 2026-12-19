/* ══ TOTEM DE OSSOS · desenho ══
   A regra (quando dispara, quanto dura, quem apanha) vive em necromancer-system.js.
   Aqui só se desenha, com o mesmo grão de 1 pixel dos heróis:

     chao    sombra, terra rachada, luz da alma e o Pulso dos Mortos;
     corpo   o totem brota do chão, encara o alvo, dá tranco no tiro e racha no fim;
     lascas  os ossos que saem da boca do crânio até o alvo. */
(function(g){
'use strict';
const {round:R,floor:F,max,min,sin,cos,atan2,PI}=Math;
const P=g.MXPixelFx,{box,line,ring,unit,sorte}=P;
// Metade esquerda mais a coluna do meio. O lado direito nasce espelhado e mais escuro.
const META=[
 '..X...........',
 '.XWX..........',
 '.XWX..........',
 '.XwWX.........',
 '.XwWX...XXXXXX',
 '.XswWXXXWWWWWW',
 '..XswWXWWWWWWW',
 '..XsswWXWWWWWW',
 '...XsswXWWWWwW',
 '....XXsXwWWWwW',
 '......XXwdddwW',
 '......XwdDDDdw',
 '......XwdDDDdw',
 '......XswdDddw',
 '.......XswwwwX',
 '.......XXswwXX',
 '........XwWwWw',
 '........XdWdWd',
 '........XdwdwX',
 '.........XXXXX',
 '..........XbBB',
 '.XX..XX...XbBB',
 'XWWXXWWXXXRrRr',
 'XWwWWwWWWWrRrR',
 'XwswwswwwwRrRr',
 '.XXXXPpXXXXbBB',
 '....XPpX..XbBB',
 '....XPpX.XXXXX',
 '....XPpXXWWWWW',
 '....XpPXXWwWWW',
 '.....XpXXwddwW',
 '.....XpXXwDDdw',
 '......XXXswdwX',
 '.........XwWwW',
 '.........XdWdW',
 '..........XXXX',
 '..........XbBB',
 '....XX...XXbBB',
 '...XWWXXXwXbBB',
 '..XwwsXWWwXbBB',
 '..XXsXXwwsXXbB',
 '.XGGXGGXXXGGXX',
 'XGGgGGggXGGGgG',
 'XgggXgggXggggg',
 '.XXXXXXXXXXXXX'];
const LARG=27,ALTO=META.length,MEIO=13;
const COR={X:'#120d1c',W:'#fbf3dc',w:'#d9c8a0',s:'#a08a68',d:'#5d4a44',D:'#1a1020',
 B:'#7a5136',b:'#4a2e24',R:'#e2b765',r:'#8c6132',P:'#8a4fc4',p:'#532a80',G:'#75829c',g:'#465067'};
const SOMBRA={W:'w',w:'s',s:'d',B:'b',R:'r',P:'p',G:'g'};
const ALMA=['#0f5a48','#25b887','#7dffc4','#f0fff8'];
let pronto=null;
function arte(){
 if(pronto||typeof document==='undefined')return pronto;
 const el=document.createElement('canvas');el.width=LARG;el.height=ALTO;
 const c=el.getContext('2d');
 META.forEach((linha,y)=>{
  for(let x=0;x<LARG;x++){
   const direita=x>MEIO,ch=linha[direita?LARG-1-x:x];
   // A luz vem da esquerda: só a borda de lá perde um tom.
   const borda=direita&&(LARG-1-x<9||linha[LARG-2-x]==='X');
   const cor=COR[borda&&SOMBRA[ch]||ch];
   if(cor){c.fillStyle=cor;c.fillRect(x,y,1,1)}
  }
 });
 // Rachadura na testa e musgo na pedra quebram a simetria.
 for(const [x,y,k] of [[16,5,'d'],[15,6,'d'],[16,7,'d'],[16,8,'s'],[17,9,'d'],[11,29,'s'],[20,38,'w'],[21,39,'s']]){c.fillStyle=COR[k];c.fillRect(x,y,1,1)}
 for(const [x,y] of [[4,42],[5,42],[17,42],[18,41],[22,42],[9,43]]){c.fillStyle='#2f8f6a';c.fillRect(x,y,1,1)}
 return pronto=el;
}
const pe=t=>R(t.y)+9;
const boca=t=>({x:R(t.x),y:pe(t)-28});
// Quanto do totem está fora da terra: sobe ao nascer e afunda no fim.
function fora(t){
 const nasce=unit((t.idade||0)/380),fim=unit(t.duration/300);
 return min(nasce<1?1-(1-nasce)**3+sin(nasce*PI)*.06:1,fim);
}
function chao(c,t,tempo){
 const x=R(t.x),y=pe(t),q=fora(t),parado=g.MXWorld?.cfg?.motion;
 c.save();
 c.globalAlpha=.42;box(c,x-15,y-2,30,4,'#05040b');box(c,x-12,y-3,24,6,'#05040b');
 // Fendas no piso, acesas pela alma presa no totem.
 const luz=.45+.2*(parado?0:sin(tempo*.004+t.x));
 for(let i=0;i<6;i++){
  const a=i*PI/3+.4,d=13+sorte(t.x,i)*8,u=x+cos(a)*d*q,v=y+sin(a)*d*.36*q;
  c.globalAlpha=.8;line(c,x+cos(a)*9,y+sin(a)*3,u,v,2,'#0b0913');
  c.globalAlpha=luz;line(c,x+cos(a)*9,y+sin(a)*3,u,v,1,ALMA[1]);
 }
 if(t.pulso>0){
  const k=1-t.pulso/520;
  c.globalAlpha=1-k*k;
  ring(c,x,y,14+64*k,(14+64*k)*.42,ALMA[2],2,.45,k*1.4);
  ring(c,x,y,8+54*k,(8+54*k)*.42,ALMA[1],2,.6,-k);
 }
 c.restore();
}
function chama(c,x,y,tempo,forca,parado){
 const n=parado?0:F(tempo/95),h=R(8*forca);
 for(let j=0;j<h;j++){
  const u=j/h,w=max(0,R((1-u)*3.2*(j?1:.7))),dx=R(sin(n*1.3+j*.9)*u*1.7);
  box(c,x+dx-w,y-j,w*2+1,1,ALMA[1]);
  if(w>1)box(c,x+dx-w+1,y-j,w*2-1,1,ALMA[u<.45?3:2]);
 }
 for(let i=0;i<2;i++){
  const k=parado?.5:(tempo*.0011+i*.5)%1;
  c.globalAlpha=1-k;box(c,x+sin(i*4+k*6)*4,y-6-k*13,k<.5?2:1,k<.5?2:1,ALMA[2]);
 }
 c.globalAlpha=1;
}
function corpo(c,t,tempo){
 const el=arte();if(!el)return false;
 const q=fora(t),visto=R(ALTO*min(1,q)),parado=g.MXWorld?.cfg?.motion;
 if(visto<2)return true;
 const tiro=unit((t.tiro||0)/210),fim=t.duration<1100&&!parado;
 let x=R(t.x),y=pe(t);
 if(tiro>0&&!parado){x-=R(cos(t.mira||0)*3*tiro);y+=R(tiro)}
 if(fim)x+=F(tempo/45)%2?1:-1;
 const topo=y-visto;
 c.save();c.imageSmoothingEnabled=false;
 c.drawImage(el,0,0,LARG,visto,x-MEIO,topo,LARG,visto);
 // Os olhos acompanham o alvo e clareiam no disparo.
 const olha=t.mira===undefined?0:R(cos(t.mira)),pisca=!parado&&(tempo+t.x*37)%3100<90&&!tiro;
 const olho=(lx,ly,w,h)=>{
  if(ly+h>visto||pisca)return;
  box(c,x-MEIO+lx,topo+ly,w,h,tiro>.35?ALMA[3]:ALMA[1]);
  box(c,x-MEIO+lx+(olha>0?w-1:olha<0?0:F(w/2)),topo+ly,1,h,ALMA[3]);
 };
 olho(9,11,3,2);olho(15,11,3,2);olho(10,31,2,1);olho(15,31,2,1);
 if(tiro>.2&&visto>18){box(c,x-2,topo+17,5,2,ALMA[2]);box(c,x-1,topo+17,3,1,ALMA[3])}
 if(visto>20)chama(c,x,topo+3,tempo+t.x*9,.8+.5*tiro,parado);
 // No último segundo o osso racha e deixa a alma vazar.
 if(t.duration<1100){
  const f=1-t.duration/1100;
  for(let i=0;i<R(9*f);i++)box(c,x-5+sorte(t.x,i)*11,topo+6+sorte(t.y,i+9)*30,1,2,ALMA[2]);
 }
 // Terra levantada enquanto ele brota.
 if((t.idade||0)<430)for(let i=0;i<9;i++){
  const k=unit(t.idade/430),a=sorte(t.x,i+20)*2-1;
  c.globalAlpha=1-k;
  box(c,x+a*(9+15*k),y-sin(k*PI)*(7+9*sorte(t.y,i)),2,2,i%3?'#465067':COR.w);
 }
 c.restore();return true;
}
function lascas(c,t){
 for(const l of t.lascas||[]){
  const a=atan2(l.v-l.y,l.u-l.x),k=unit(l.k),x=l.x+(l.u-l.x)*k,y=l.y+(l.v-l.y)*k;
  const n=l.menor?4:8,dx=cos(a),dy=sin(a);
  c.globalAlpha=.55;line(c,x-dx*n*2.4,y-dy*n*2.4,x-dx*n,y-dy*n,1,ALMA[2]);c.globalAlpha=1;
  line(c,x-dx*n,y-dy*n,x+dx,y+dy,l.menor?3:4,COR.X);
  line(c,x-dx*n,y-dy*n,x,y,l.menor?1:2,COR.W);
  if(!l.menor)for(const s of [-1,1])box(c,x-dx*n-dy*s*2-1,y-dy*n+dx*s*2-1,2,2,COR.w);
 }
}
g.MXTotem={arte,boca,chao,corpo,lascas,LARG,ALTO};
})(typeof window!=='undefined'?window:globalThis);
