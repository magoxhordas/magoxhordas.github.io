/* Aranha Caçadora: o corpo dela. As regras da luta moram em campaign-objectives.js; aqui fica a
   escolha da pose, o desenho, a morte e o retrato dos menus.
   Arte: scripts/lib/cacadora.cjs · medidas: hunter-spider-frames.js (gerado). */
(function(g){
 'use strict';
 const {round:R,floor:F,sin,min,max,sqrt}=Math;
 // esc: unidades do mapa por pixel da arte · pe: do centro da colisão até o chão.
 const ESC=1.5,PE=16,CAIXA=Object.freeze({lado:124,cima:150,baixo:64,pe:PE});
 const D=()=>g.MXCacadoraFolhas,mortas=[];let folha=null;
 function img(){if(typeof Image==='undefined')return null;folha??=Object.assign(new Image(),{src:'assets/bosses/huntress/corpo.png'});return folha.complete&&folha.naturalWidth?folha:null}
 img();
 function quadro(c,est,i,dir,vira,x,y,{esc=ESC,alfa=1}={}){
  const l=D()?.mapa[est]?.[dir==='side'?1:dir==='north'?2:0],im=img();if(!l||!im)return false;
  const n=l.length,[sx,sy,w,h,ox,oy]=l[((F(i)%n)+n)%n];
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alfa;c.translate(R(x/2)*2,R(y/2)*2);if(vira)c.scale(-1,1);c.drawImage(im,sx,sy,w,h,ox*esc,oy*esc,w*esc,h*esc);c.restore();return true;
 }
 const lado=t=>({dir:t.facing==='up'?'north':t.facing==='down'?'south':'side',vira:t.facing==='right'});
 /* Qual quadro mostrar agora: [estado, quadro]. `S` são os tempos da luta (HUNTER_SKILLS). */
 function pose(t,S,time){
  const st=t.combatState,n=D()?.total||{},anda=(e,dur,de=0,ate=null)=>{const f=ate??n[e];return [e,min(f-.01,de+(f-de)*max(0,min(1,1-t.stateTimer/dur)))]};
  switch(st){
   case 'phase_wind':return ['encolhe',(1-t.stateTimer/680)*5.9];
   case 'phase_strike':return anda('mordida',500);
   case 'charge_wind':return ['encolhe',t.stateTimer>S.chargeWindMs-260?(S.chargeWindMs-t.stateTimer)/87:3+F(time/70)%3];
   case 'charge_dash':return ['corre',time/46];
   case 'charge_recover':return ['encolhe',1.4+sin(time*.013)*.9]; // cansada da corrida
   case 'silk_wind':return anda('tece',S.silkWindMs);
   case 'spit_wind':return anda('cospe',S.spitWindMs,0,6);
   case 'spit_recover':return anda('cospe',S.spitRecoverMs,6);
   case 'lasso_wind':return anda('laco',S.lassoWindMs,0,5);
   case 'lasso_throw':return ['laco',5+min(2.9,(t.lasso?.tip||0)/50)];
   case 'lasso_pull':case 'lasso_return':return ['puxa',time/80];
   case 'drop_rise':return ['sobe',time/80];
   case 'drop_fall':return ['cai',t.stateTimer>S.dropFallMs/2?0:1];
   case 'drop_land':return t.drop?.stuck&&S.dropStuckMs-t.stateTimer>260?['presa',time/90]:['pousa',min(4.9,((t.drop?.stuck?S.dropStuckMs:S.dropLandMs)-t.stateTimer)/75)];
  }
  if(t.furyMs>0)return ['furia',min(7.9,(1-t.furyMs/900)*8)];
  if(t.biteMs>0)return ['mordida',3+(1-t.biteMs/420)*5.9];
  return t.parada?['idle',time/130]:['walk',(t.passo||0)/9];
 }
 /* De onde sai o veneno (boca) e o laço (ponta das lanças), no mundo. */
 function ponto(t,tipo){
  const {dir,vira}=lado(t),p=tipo==='boca'?D()?.boca?.[dir]?.[6]:D()?.ponta?.[dir]?.[t.combatState==='lasso_pull'?'puxa':'laco']?.[t.combatState==='lasso_pull'?1:6];
  if(!p)return {x:t.x+(t.facing==='left'?-12:t.facing==='right'?12:0),y:t.y-14};
  return {x:t.x+(vira?-1:1)*p[0]*ESC,y:t.y+PE+p[1]*ESC};
 }
 function sombra(c,x,y,rx,ry,k){c.save();c.globalAlpha*=k;c.fillStyle='#0b0f16';for(let j=-ry;j<=ry;j+=2){const l=R(rx*sqrt(max(0,1-(j/(ry+1))**2))/2)*2;c.fillRect(R(x/2)*2-l,R(y/2)*2+j,l*2,2)}c.restore()}
 function pinta(c,t,S,time){
  const {dir,vira}=lado(t),[e,i]=pose(t,S,time),lift=R(t.drop?.lift||0),treme=t.combatState==='lasso_pull'?sin(time*.05):0;
  const f=q=>quadro(q,e,i,dir,vira,t.x+treme,t.y+PE-lift,{alfa:t.combatState==='phase_wind'?.45+.25*(F(time/60)%2):1});
  return g.MXBodyFx&&!lift?g.MXBodyFx.paint(t,c,performance.now(),f,CAIXA):f(c);
 }
 /* Caiu: as pernas se fecham sobre o corpo e a carcaça some aos poucos. */
 function morre(t){mortas.push({x:t.x,y:t.y,ms:0,...lado(t)});if(mortas.length>2)mortas.shift()}
 function tick(dt){for(const q of mortas)q.ms+=dt*1000;while(mortas.length&&mortas[0].ms>3600)mortas.shift()}
 function ents(c){return mortas.map(q=>({y:q.y,fn(){const k=min(1,max(0,(3600-q.ms)/800));sombra(c,q.x,q.y+PE,50,13,.34*k);quadro(c,'morte',min(11,q.ms/115),q.dir,q.vira,q.x,q.y+PE,{alfa:k})}}))}
 function reset(){mortas.length=0}
 function retrato(c,x,y,t,{golpe=0}={}){return quadro(c,golpe>0?'furia':'idle',golpe>0?golpe*7.9:t*7,'side',false,x,y)}
 g.MXCacadora={ESC,PE,quadro,pose,ponto,pinta,sombra,morre,tick,ents,reset,retrato,mortas};
})(globalThis);
