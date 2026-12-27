/* Santuário e runa das cinco primeiras regiões: um templo que cura e uma pedra em pé que propõe um
   juramento. O navio (concha) e a Grécia (macieira) têm as próprias peças, em assets/source.
   Arte: scripts/build-santuarios.cjs. O templo não some depois de usado: só a pia se apaga. */
(function(g){
 'use strict';
 const {floor:F,round:R,sin,cos,min,max,PI}=Math;
 const REGIOES=['crypt','forest','snow','desert','volcano'],folhas={};
 // Medidas da folha, em pixels de arte: quadro, ponto de apoio e altura da linha.
 const Q={shrine:{w:68,h:82,ax:34,ay:70,y:0,meia:62,alto:138},rune:{w:36,h:52,ax:18,ay:44,y:82,meia:32,alto:84}};
 const CURA=['#12806f','#2fcf9f','#7dffd2','#e2fff4'],CENA=1.5;
 const tem=arena=>REGIOES.includes(arena);
 function folha(arena){
  if(!folhas[arena]&&typeof Image==='function'){const im=new Image();im.src='assets/santuarios/'+arena+'.png';folhas[arena]=im}
  return folhas[arena];
 }
 const medida=(arena,tipo)=>tem(arena)?Q[tipo]:null;
 function pinta(c,arena,o,t){
  const q=Q[o.type],im=folha(arena);if(!im?.naturalWidth)return false;
  const passo=F(t/170+o.phase*4)%4,quadro=o.type==='rune'?(o.gasto?0:passo):o.gasto?0:1+passo;
  c.drawImage(im,quadro*q.w,q.y,q.w,q.h,R(o.x)-q.ax*2,R(o.y)-q.ay*2,q.w*2,q.h*2);
  return true;
 }
 /* A cura sai da pia, sobe e desce em arco até cada herói. */
 function usa(o,herois){o.gasto=true;o.cena={de:g.MXWorld.elapsed,quem:herois.slice()}}
 function efeito(c,o){
  const e=o.cena;if(!e)return;
  const s=g.MXWorld.elapsed-e.de;if(s>CENA){o.cena=null;return}
  const px=o.x,py=o.y-(tem(g.MXWorld.arena)?50:36);
  c.save();
  e.quem.forEach((p,n)=>{for(let j=0;j<14;j++){
   const k=min(1,max(0,(s-j*.035)/.95));if(k<=0||k>=1)continue;
   const a=j*2.4+n,ida=k*k*(3-2*k),x=px+(p.x-px)*ida+sin(a)*22*sin(k*PI),y=py+(p.y-14-py)*ida-sin(k*PI)*(46+(j%4)*9),l=j%3?4:6;
   c.fillStyle=CURA[1+(j%3)];c.fillRect(R(x/2)*2-l/2,R(y/2)*2-l/2,l,l);
   if(j%3===0){c.fillStyle=CURA[3];c.fillRect(R(x/2)*2-1,R(y/2)*2-1,2,2)}
  }});
  c.restore();
 }
 g.MXSantuarios={tem,folha,medida,pinta,usa,efeito};
})(globalThis);
