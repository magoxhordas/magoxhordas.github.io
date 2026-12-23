/* O exército do Necromante em cena: seis aliados com arte própria, em três vistas.
   Folhas de scripts/build-exercito.cjs: cada linha é uma animação numa vista, na
   ordem south/north/side; o perfil olha para a ESQUERDA.

   Aqui só se escolhe o quadro. Dano, alcance e ritmo continuam em necromancer-system.js:
   os quadros 0–4 armam o golpe antes de ele sair, 5–6 acertam junto com o dano e 7–11 voltam. */
(function(g){
'use strict';
const {sin,cos,PI,abs:A,round:R,floor:F,min,max,hypot,atan2}=Math,N=96,PE=76,CHAO=13,QUEDA=680,DIR='assets/necromancer/exercito/';
const LINHAS={idle:0,walk:1,hit:2,surge:3,morte:4},VISTAS={south:0,north:1,side:2},COLUNAS={walk:8,hit:12,surge:8,morte:8};
/* k: tamanho · alto: do pé ao topo · passo: pixels de mundo por quadro da caminhada ·
   arma: quanto antes do dano o golpe começa · voo: quanto o tiro leva até o alvo. */
const SERES=Object.freeze({
 skeleton_warrior:{arte:'guerreiro',k:1,alto:58,passo:5.4,arma:230,idle:6},
 reanimated:{arte:'reanimado',k:1.05,alto:44,passo:4.4,arma:240,idle:6},
 spirit:{arte:'espirito',k:1,alto:52,passo:9,arma:400,voo:170,idle:8,flutua:true,mao:[13,21],tiro:['#f3ffff','#9beaff','#46a8e8','#1f559f']},
 skeleton_archer:{arte:'arqueiro',k:1,alto:46,passo:5,arma:440,voo:150,idle:6,mao:[14,27],tiro:['#f0fff8','#7dffc4','#25b887','#0f6b57'],flecha:true},
 abomination:{arte:'abominacao',k:1.18,alto:54,passo:4.6,arma:280,idle:6},
 death_knight:{arte:'cavaleiro',k:1.14,alto:58,passo:5,arma:270,idle:6},
});
/* Os três que as armas de hoje chamam baixam junto com a classe; os outros, quando surgirem. */
const EM_JOGO=['reanimated','skeleton_warrior','spirit'];
const folhas=new Map(),recortes=new Map();
function folha(nome){
 if(typeof Image!=='function')return null;
 if(!folhas.has(nome)){const im=new Image();im.src=DIR+nome+'.png';folhas.set(nome,im)}
 const im=folhas.get(nome);return im.complete&&im.naturalWidth?im:null;
}
function preparar(tipos=EM_JOGO){for(const t of tipos)if(SERES[t])folha(SERES[t].arte)}
function quadro(e,est,vista,i){
 const n=est==='idle'?e.idle:COLUNAS[est],c=est==='idle'||est==='walk'?((i%n)+n)%n:max(0,min(n-1,i)),chave=e.arte+est+vista+c;
 if(recortes.has(chave))return recortes.get(chave);
 const im=folha(e.arte);if(!im)return null;
 const t=document.createElement('canvas');t.width=t.height=N;
 t.getContext('2d').drawImage(im,c*N,(LINHAS[est]*3+VISTAS[vista])*N,N,N,0,0,N,N);
 recortes.set(chave,t);return t;
}
/* Memória do desenho de cada aliado: para onde olha e quanto já andou. */
const nova=s=>({x:s.x,y:s.y,andou:(s.phase||0)*9,vx:0,vy:1,vista:'south',vira:false,golpe:0,durGolpe:1,nasce:0,durNasce:1});
function olha(a,dx,dy){
 if(hypot(dx,dy)<.01)return;
 a.vista=A(dx)>A(dy)*(a.vista==='side'?.62:.95)?'side':dy<0?'north':'south';
 if(A(dx)>1||a.vista==='side')a.vira=dx>0;
}
/* Quadro do golpe, ou -1. Conta o tempo que falta: a espera da arma ou o chão até o alcance. */
function golpe(s,a,e){
 const dano=s.attackAnim||0,t=s.target;
 if(dano>a.golpe)a.durGolpe=dano;a.golpe=dano;a.voo=-1;
 if(dano>0){
  const p=1-dano/a.durGolpe,de=e.voo?7:5;
  if(!(p>.55&&(s.moving||s.attackTimer<e.arma)))return min(11,de+F(p*(12-de)));
 }
 if(!t||t.dead||s.spawnAnim>0)return -1;
 const falta=max(s.attackTimer||0,(hypot(t.x-s.x,t.y-s.y)-(s.range||40))/max(30,s.speed||80)*1000);
 if(falta>=e.arma)return -1;
 if(e.voo&&falta<e.voo){a.voo=1-falta/e.voo;return falta>e.voo*.5?5:6}
 return min(4,F((e.arma-falta)/(e.arma-(e.voo||0))*5));
}
/* Flecha ou fogo de alma da mão até o alvo, em blocos. */
function tiro(c,s,a,e,P){
 const t=s.target,lado=a.vista==='side'?(a.vira?1:-1):0,x0=s.x+lado*e.mao[0],y0=s.y+CHAO-e.mao[1],ax=t.x-x0,ay=t.y-6-y0,ang=atan2(ay,ax),dx=cos(ang),dy=sin(ang),x=x0+ax*a.voo,y=y0+ay*a.voo;
 if(e.flecha){P.line(c,x-dx*15,y-dy*15,x,y,3,'#100a18');P.line(c,x-dx*15,y-dy*15,x-dx*3,y-dy*3,1,'#d6cab0');P.box(c,x-dx*15-1,y-dy*15-1,3,3,'#8450b4');P.line(c,x-dx*4,y-dy*4,x,y,3,e.tiro[2]);P.box(c,x-1,y-1,2,2,e.tiro[0]);return}
 // Alma de cabeça redonda e olhos vazios, com a cauda afinando em S.
 const gota=(i,l,cor)=>{const v=sin(a.voo*13-i*.8)*i*.5,X=x-dx*i*3.4-dy*v,Y=y-dy*i*3.4+dx*v;P.box(c,X-l/2,Y-l/2+1,l,l-2,cor);P.box(c,X-l/2+1,Y-l/2,l-2,l,cor)};
 for(let i=8;i>=0;i--)gota(i,max(3,11-i),'#0f2a58');for(let i=8;i>=0;i--)gota(i,max(2,9-i),e.tiro[i<1?0:i<3?1:i<6?2:3]);
 for(const s of [-1,1])P.box(c,x+dx*1.5-dy*s*2-1,y+dy*1.5+dx*s*2-1,2,2,'#0b2350');
}
function desenha(c,s,time){
 const e=s&&SERES[s.type];if(!e||!folha(e.arte))return false;
 const a=s.arte?.durGolpe?s.arte:(s.arte=Object.assign(s.arte||{},nova(s))),P=g.MXPixelFx,parado=!!g.MXWorld?.cfg.motion,caiu=s.queda>=0,k=e.k;
 const dx=s.x-a.x,dy=s.y-a.y,d=hypot(dx,dy);a.x=s.x;a.y=s.y;
 if(s.moving&&d<30){a.andou+=d;a.vx=a.vx*.75+dx*.25;a.vy=a.vy*.75+dy*.25}
 let est='idle',i=parado?0:F((s.visualTime||0)/(e.flutua?120:140));
 const nasce=s.spawnAnim||0;if(nasce>a.nasce)a.durNasce=nasce;a.nasce=nasce;
 if(caiu){est='morte';i=F(s.queda/QUEDA*8)}
 else if(nasce>0){est='surge';i=F((1-nasce/a.durNasce)*8);a.vista='south'}
 else{
  const q=golpe(s,a,e);
  if(q>=0){est='hit';i=q;if(s.target)olha(a,s.target.x-s.x,s.target.y-s.y)}
  else if(s.moving){est='walk';i=F(a.andou/e.passo);olha(a,a.vx,a.vy)}
 }
 const im=quadro(e,est,a.vista,i);if(!im)return false;
 const x=R(s.x),pe=R(s.y)+CHAO,sobe=e.flutua?6+(parado?0:R(sin(time*.004+(s.phase||0))*3)):0,alfa=c.globalAlpha,firme=!caiu&&!nasce,largo=e.k>1.1?17:12;
 s.topo=e.alto*k-CHAO+sobe+5;
 c.save();c.imageSmoothingEnabled=false;
 // Sombra em degraus e a marca pontilhada de quem é aliado.
 if(!caiu||s.queda<QUEDA*.4){
  c.globalAlpha=alfa*(e.flutua?.24:.38);for(const [y,h,l] of [[-3,2,.66],[-1,3,1],[2,2,.72]])P.box(c,x-R(largo*l),pe+y,R(largo*l)*2,h,'#05040b');
  if(firme){c.globalAlpha=alfa*.5;P.ring(c,x,pe,largo+4,6,'#25b887',1,.42,parado?0:time*.0008+(s.phase||0),9)}
 }
 c.globalAlpha=alfa;
 const poe=(q,y,op)=>{c2.save();c2.imageSmoothingEnabled=false;c2.globalAlpha*=op;c2.translate(x,y);if(a.vista==='side'&&a.vira)c2.scale(-1,1);c2.drawImage(q,-N/2*k,-PE*k,N*k,N*k);c2.restore()};
 let c2=c;
 // O Espírito arrasta o próprio vulto quando corre.
 if(e.flutua&&firme&&s.moving&&!parado){const n=hypot(a.vx,a.vy)||1;for(const [m,op] of [[13,.14],[7,.26]]){c.save();c.translate(R(-a.vx/n*m),R(-a.vy/n*m));poe(im,pe-sobe,op);c.restore()}}
 const corpo=q=>{c2=q;poe(im,pe-sobe,e.flutua?.93:1);c2=c};
 if(caiu)corpo(c);else g.MXBodyFx.paint(s,c,time,corpo,{lado:60*k,cima:78*k,baixo:28,pe:CHAO});
 if(firme&&a.voo>=0&&s.target)tiro(c,s,a,e,P);
 c.restore();return true;
}
g.MXExercito=Object.freeze({SERES,QUEDA,preparar,desenha});
})(typeof window!=='undefined'?window:globalThis);
