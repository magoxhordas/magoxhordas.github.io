/* Serpentes da arena: a cauda da Quimera, o cabelo da Medusa e as que brotam do chão usam a mesma cabeça.
   `cabeca` esculpe uma dentro de um Talhe; `solta` gera a cabeça sozinha, em 16 direções, para o jogo
   colar na ponta do corpo que ele desenha ao vivo (src/rendering/serpents.js). */
const B=require('./boneco.cjs'),{Talhe}=require('./talhe.cjs');
const {soma,tira,norma,mist,grampo,vista}=B,{sin,cos,PI,abs,hypot,floor:F,round:R}=Math;
const PELES={
 verde:{cs:['#08242a','#0f4644','#1b7460','#38a677','#7fd68c','#d2f7a8'],ventre:['#3a2b1e','#7c6a3a','#c2ae62','#efe0a0'],olho:'#ffd23f'},
 noite:{cs:['#0d0a24','#1f1c4a','#36377c','#565cae','#8b96d8','#d6e2ff'],ventre:['#2a1836','#5a3a68','#a07aa8','#e6c8e0'],olho:'#fff04a'},
 pedra:{cs:['#1c1626','#3a2f45','#5f5063','#8a7580','#b8a59a','#efe2c8'],ventre:['#3a2f45','#6b5b6b','#a08f92','#d8c8b8'],olho:'#c06bff'},
};
const BOCA={cs:['#1e060c','#4e1018','#9a2c34','#d85a58'],sombra:.05,chao:0},cache=new Map();
/* Escama com faixa escura a cada treze pixels e barriga clara de um lado. */
function escama(pele,k=1){
 const id=pele+k;if(cache.has(id))return cache.get(id);const {cs,ventre}=PELES[pele];
 const m={cs,linha:cs[0],dobra:cs[1],chao:.03,det:({v,a,b})=>{const q=(a/k+(F(b*3+9)%2)*1.6)%3.2;return q<.9?v-.12:v+.02},pinta:({a,b,tom})=>{const f=(a/k%13)/13;return b>.52?ventre[grampo(tom*.7,3)]:f<.24&&abs(b)<.5?cs[Math.max(0,tom-2)]:null}};
 cache.set(id,m);return m;
}
/* z é a nuca e d para onde ela olha. boc abre a boca de 0 a 1. */
function cabeca(t,v,z,d,{boc=0,k=1,pele='verde',capelo=0,brilho=0,fecha=0,lin=0,g='c',dz=0,olhos=null}={}){
 const E=escama(pele),q=PELES[pele],bo=boc*.9;d=norma(d);
 const lado=hypot(d[0],d[1])<.05?[0,1,0]:norma([-d[1],d[0],0]),alto=norma([-d[0]*d[2],-d[1]*d[2],d[0]*d[0]+d[1]*d[1]+.001]);
 const P=(f,l,u)=>soma(soma(soma(z,d,f*k),lado,l*k),alto,u*k),e=(f,l,u)=>tira(P(f,l,u),z);
 const cima=(f,l,u)=>P(f*cos(bo*.4)-u*sin(bo*.4),l,f*sin(bo*.4)+u*cos(bo*.4)),baixo=(f,l,u)=>P(f*cos(bo*.7),l,-2-f*sin(bo*.7)+u);
 if(capelo)t.massa(g+'apelo',P(-9,0,-1),[e(9.6,0,0),e(0,9.6*capelo,0),e(0,0,3.4)],{...E,pinta:({a,b,tom})=>{const h=hypot(a*1.2,b);return h>.42&&h<.62?q.cs[5]:h>.8?q.cs[Math.max(0,tom-1)]:null}},{k:2,dz:dz-.4});
 if(bo>.1)t.membro(g+'goela',[[P(1,0,0),4.6*k],[baixo(8,0,1.6),3*k]],BOCA,{dz:dz+.4});
 t.membro(g+'queixo',[[baixo(0,0,0),4.4*k],[baixo(7,0,0),3.4*k],[baixo(12,0,0),2.2*k]],{...E,cs:q.ventre,pinta:null},{dz:dz+.2});
 t.massa(g+'cab',cima(2,0,1.6),[e(8.4,0,0),e(0,7.4,0),e(0,0,4.8)],E,{k:2*k,dz:dz+.6});
 t.membro(g+'cab',[[cima(4,0,1.6),5.4*k],[cima(10,0,1),4.3*k],[cima(14.4,0,.3),2.9*k]],E,{k:2*k,dz:dz+.6});
 if(k>.6)for(const s of [-1,1])t.membro(g+'cab',[[cima(1,s*4.4,5.4),1.8*k],[cima(7,s*3.6,4.6),1.7*k]],E,{k:1,parte:3,dz:dz+.6});
 if(bo>.3)for(const s of [-1,1])t.fim(cima(11.6,s*2.6,-2.8),(c,x,y)=>c.caixa(x,y-1,k>.6&&!v.lado?2:1,k>.6?5:3,'#fffbe8'),12*k);
 if(lin||bo>.5)t.fim(baixo(9,0,1),(c,x,y)=>{
  const o=v.p(z),p=v.p(baixo(16,0,1)),m=p[0]-o[0],n=p[1]-o[1],l=hypot(m,n)||1,N=k>.6?6:4;let X=x,Y=y;for(let i=0;i<N;i++){X=x+m/l*i;Y=y+n/l*i+i*.12;c.ponto(R(X),R(Y),'#ff5a7a')}c.ponto(R(X+n/l*1.4+m/l),R(Y-m/l*1.4+n/l),'#ff5a7a');c.ponto(R(X-n/l*1.4+m/l),R(Y+m/l*1.4+n/l),'#ff5a7a');
 },14);
 for(const s of [-1,1])t.fim(cima(6,s*5,3),(c,x,y)=>{
  if(fecha){c.linha(x-1,y,x+1,y,q.cs[0]);return}
  if(k>.6){c.caixa(x-1,y-1,4,3,q.cs[0]);c.caixa(x,y-1,2,2,brilho?'#ffffff':q.olho)}else{c.caixa(x-1,y-1,3,2,q.cs[0]);c.ponto(x,y-1,brilho?'#ffffff':q.olho)}olhos?.push([x,y]);
 },7*k);
 return P(12,0,0);
}
/* Cabeça solta: 16 direções no chão, a partir da direita e no sentido do relógio; três aberturas de boca. */
const LADO=64;
function solta(i,boca,pele){
 const L=LADO,k=1,v=vista('south',L/2,L/2,.62),t=new Talhe(L,L,v),a=i/16*PI*2,d=[sin(a),cos(a),boca?.12:.02];
 t.membro('pesc',[[soma([0,0,0],d,-13*k),5.4*k],[soma([0,0,0],d,-6*k),5.2*k],[[0,0,0],5*k]],escama(pele,k),{k:2,dz:-1});
 cabeca(t,v,[0,0,0],d,{boc:[0,.6,1][boca],pele,k,capelo:.8,lin:boca===1});return t.talha();
}
/* Pontas soltas para a cauda e a língua compridas: chocalho, ferrão e língua partida (fechada e aberta). */
const OURO={cs:['#2c1410','#653414','#a5661d','#dc9d36','#fbcf6a','#fff4bc'],chao:0},OSSO={cs:['#1a1630','#4c4768','#8a87a4','#c4c3cf','#ecebe6','#ffffff'],chao:0},LINGUA={cs:['#3c0814','#6a0f22','#a01c34','#d63a4a','#ff6a6a','#ffc2ba'],chao:0};
function ponta(i,tipo){
 const L=LADO,v=vista('south',L/2,L/2,.62),t=new Talhe(L,L,v),a=i/16*PI*2,d=[sin(a),cos(a),0],q=[-d[1],d[0],0],P=(f,l=0,u=0)=>[d[0]*f+q[0]*l,d[1]*f+q[1]*l,u];
 if(tipo==='guizo')for(let n=0;n<6;n++)t.membro('g'+n,[[P(n*4.1,0,n*.7),5.2-n*.6],[P(n*4.1+1.2,0,n*.7),5.2-n*.6]],{...OURO,linha:OURO.cs[0]},{dz:n*.05});
 if(tipo==='ferrao'){t.membro('f',[[P(-2),4.4],[P(4,0,1),5],[P(11,0,3),3],[P(22,0,6),.6]],OSSO,{k:1});for(const s of [-1,1])t.membro('e'+s,[[P(2,s*2,1),2.4],[P(9,s*9,3),.6]],OSSO,{dz:.6})}
 if(tipo==='lingua0'||tipo==='lingua1'){const o=tipo==='lingua1'?1:.45;t.membro('l',[[P(-4),2.7],[P(2),3.6],[P(6),3.1]],LINGUA,{k:1});for(const s of [-1,1])t.membro('l',[[P(5,s*1.2),2.4],[P(11,s*4.6*o),1.8],[P(17,s*7*o),1.2],[P(21,s*(o>.9?5.4:3.4)),.5]],LINGUA,{k:1})}
 return t.talha();
}
const PONTAS=['guizo','ferrao','lingua0','lingua1'];
module.exports={PELES,escama,cabeca,solta,ponta,PONTAS,LADO};
