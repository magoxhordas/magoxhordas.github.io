/* Baús do jogo: Amaldiçoado, Tesouro Profanado, Ancestral e o comum da masmorra.
   Folhas de scripts/build-baus.cjs, com oito quadros por estado. Quem manda nas regras
   só diz onde o baú está e há quanto tempo abriu; aqui ele respira, reage a quem chega,
   abre a tampa e se desfaz. Entram na fila de profundidade: ninguém pisa por cima deles. */
(function(g){
'use strict';
const {sin,cos,sqrt,PI,round:R,floor:F,min,max}=Math,L=88,A=80,PE=66,K=1.2,DIR='assets/objects/baus/';
const LINHA={fechado:0,perto:1,abre:2,aberto:3,some:4,vai:5},ABRE=600,MOSTRA=1500,SOME=640;
const COR={amaldicoado:['#5b1c9c','#9a3fe0','#d58cff','#f6dcff'],profanado:['#9c3a10','#ff8a2a','#ffd25a','#fff3b4'],ancestral:['#0f7f7e','#28c2ae','#86f2d6','#e6fff6'],comum:['#8a5412','#e0a030','#ffd766','#fff3b4']};
const folhas=new Map();let fila=[],restos=[],antes=0;
function folha(tipo){
 if(typeof Image!=='function'||!COR[tipo])return null;
 if(!folhas.has(tipo)){const im=new Image();im.src=DIR+tipo+'.png';folhas.set(tipo,im)}
 const im=folhas.get(tipo);return im.complete&&im.naturalWidth?im:null;
}
function preparar(...tipos){for(const t of tipos)folha(t)}
const px=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),max(1,R(w)),max(1,R(h)))};
function poe(c,tipo,est,q,x,pe,k){const im=folha(tipo);c.imageSmoothingEnabled=false;c.drawImage(im,(q&7)*L,LINHA[est]*A,L,A,R(x-L/2*k),R(pe-PE*k),R(L*k),R(A*k))}
/* Almas que escapam da boca do Amaldiçoado: testa redonda, olhos vazios e cauda em S. */
const ALMA=[4,8,10,10,10,8,8,6,6,4,4,2,2];
function alma(c,x,y,v,cs){
 for(const o of [1,0])ALMA.forEach((w,j)=>{const d=j<6?0:sin(v*8+j*.8)*(j-5)*.55;px(c,x+d-w/2-o,y+j*2-o,w+o*2,2+o*2,o?'#2a0b52':cs[j<2?3:j<7?2:1])});
 px(c,x-3,y+6,2,4,'#1a0730');px(c,x+1,y+6,2,4,'#1a0730');px(c,x-1,y+11,2,3,'#1a0730');
}
/* Moeda de frente, meio virada e de perfil. */
function moeda(c,x,y,v){const w=[8,6,2,6][v];px(c,x-w/2,y-4,w,8,'#3f1f0c');if(w>2)px(c,x-w/2-1,y-3,w+2,6,'#3f1f0c');px(c,x-w/2,y-3,w,6,'#f0ba45');if(w>4){px(c,x-w/2+1,y-3,2,5,'#fffbd8');px(c,x+w/2-2,y-2,1,4,'#c07f25')}}
function jorro(c,tipo,x,y,t,forca){
 const cs=COR[tipo];
 if(tipo==='amaldicoado')for(let i=0;i<3;i++){const u=(t*.00042+i/3)%1;c.globalAlpha=min(1,sin(u*PI)*1.7)*.92*forca;alma(c,x+(i-1)*19+sin(u*6+i*2)*9,y-16-u*56,u+i,cs)}
 else if(tipo==='ancestral')for(let i=0;i<9;i++){const u=(t*.0005+i*.371)%1;c.globalAlpha=sin(u*PI)*forca;px(c,x+sin(i*2.4)*24+sin(u*6+i)*4,y+2-u*46,i%3?2:3,i%3?3:5,cs[i%3+1])}
 // Moeda que salta, gira no ar e cai em volta.
 else for(let i=0;i<7;i++){const u=(t*.00085+i*.283)%1,v=(i%2?1:-1)*(30+i*31%23);c.globalAlpha=min(1,(1-u)*5)*min(1,u*8)*forca;moeda(c,x+v*u,y-8-sin(u*PI)*(42+i%4*8)+u*u*34,F(t/75+i)&3)}
 c.globalAlpha=1;
}
/* Desenha já. o = {perto, aberto: ms desde que abriu, some: 0..1, inteiro: some fechado, escala}. */
function agora(c,tipo,x,pe,t,o={}){
 if(!folha(tipo))return false;
 const k=o.escala||K,quieto=!!g.MXWorld?.cfg.motion,cs=COR[tipo],ab=o.aberto,saindo=o.some>=0,forca=saindo?1-o.some:ab>=0?min(1,ab/ABRE):o.perto?.5:.22,alfa=c.globalAlpha;
 const est=saindo?(o.inteiro?'vai':'some'):ab>=0?(ab<ABRE?'abre':'aberto'):o.perto?'perto':'fechado';
 const q=saindo?min(7,F(o.some*8)):est==='abre'?min(7,F(ab/ABRE*8)):quieto?0:F(t/(est==='fechado'?170:est==='perto'?85:115))&7;
 c.save();
 const s=saindo?1-o.some:1,l=30*k;
 for(const [y,h,m,a] of [[-4,3,.72,.3],[-1,4,1,.42],[3,3,.74,.3]]){c.globalAlpha=alfa*a*s;px(c,x-l*m,pe+y,l*m*2,h,'#05060f')}
 // Poça de luz no chão, em faixas: treme como brasa.
 const v=quieto?.8:.76+.14*sin(t*.009)+.1*sin(t*.023);
 c.globalCompositeOperation='lighter';for(const [w,h,a] of [[54,14,.1],[38,8,.13]]){c.globalAlpha=alfa*a*v*(.7+forca*1.6);for(let j=-h;j<h;j+=2){const m=R(w*k*sqrt(1-((j+1)/h)**2)/2)*2;px(c,x-m,pe+1+j,m*2,2,cs[1])}}
 c.globalCompositeOperation='source-over';c.globalAlpha=alfa;
 poe(c,tipo,est,q,x,pe,k);
 if(!quieto&&ab>ABRE*.45&&g.MXWorld?.cfg.particles!==false)jorro(c,tipo,x,pe-18*k,t,forca);
 c.restore();return true;
}
/* Pede lugar na fila deste quadro. Sem a folha pronta, devolve false e quem chamou usa a reserva. */
function por(tipo,x,pe,o){if(!folha(tipo))return false;if(fila.length>12)fila.length=0;fila.push({tipo,x,pe,o});return true}
/* O baú deixa de valer para o jogo, mas ainda termina a cena: abre (se `abrir`), mostra o que tem e some. */
function partir(tipo,x,pe,{abrir=false,aberto=false}={}){if(folha(tipo))restos.push({tipo,x,pe,ms:0,abrir,aberto})}
function resto(c,r,t){
 const espera=r.abrir?ABRE+MOSTRA:0;
 return r.ms<espera?agora(c,r.tipo,r.x,r.pe,t,{aberto:r.ms}):agora(c,r.tipo,r.x,r.pe,t,{some:min(.999,(r.ms-espera)/SOME),inteiro:!r.abrir&&!r.aberto});
}
function ents(c,t){
 // O relógio dos restos anda por quadro: pausar o jogo não engole a cena.
 const dt=min(50,max(0,t-antes));antes=t;
 for(const r of restos)r.ms+=dt;restos=restos.filter(r=>r.ms<(r.abrir?ABRE+MOSTRA:0)+SOME);
 const l=[...fila.map(f=>({y:f.pe-17,fn:()=>agora(c,f.tipo,f.x,f.pe,t,f.o)})),...restos.map(r=>({y:r.pe-17,fn:()=>resto(c,r,t)}))];
 fila=[];return l;
}
function limpar(){fila=[];restos=[]}
g.MXBaus=Object.freeze({preparar,por,agora,partir,ents,limpar,restos:()=>restos.length});
})(typeof window!=='undefined'?window:globalThis);
