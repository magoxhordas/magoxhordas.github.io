/* Tentáculos vivos. Cada um tem doze juntas com azimute (para onde aponta no convés) e
   elevação (quanto sobe). A pose diz o ângulo desejado de cada junta e uma mola leva até lá,
   mais frouxa na ponta: por isso o golpe chicoteia e a ponta chega atrasada. O comprimento
   é fixo; o que muda é quanto já saiu do buraco. */
(function(g){
 'use strict';
 const {sin,cos,min,max,abs:A,PI,sqrt,hypot,atan2,exp,floor:F}=Math;
 const N=12,volta=a=>{while(a>PI)a-=PI*2;while(a<-PI)a+=PI*2;return a};
 const PELE={corpo:['#1a0826','#33103c','#581a54','#842a66','#b03f72','#d8657f','#f59a93'],ventre:['#5a2a50','#8f5577','#c98397','#f3c7ba','#fff0dc'],tinta:'#040914',tipo:'ventosa'};
 const FUNDO={corpo:['#12061c','#240c30','#401648','#612359','#853566','#ab4f70','#cf7480'],ventre:['#43203f','#6e4060','#a06a80','#cda298','#e6cfc0'],tinta:'#040914',tipo:'ventosa'};

 class Tentaculo{
  constructor(o){Object.assign(this,{x:0,y:0,z:0,len:236,grosso:20,fora:1,semente:0},o);this.az=new Float64Array(N).fill(o.a??0);this.el=new Float64Array(N).fill(PI/2);this.va=new Float64Array(N);this.ve=new Float64Array(N)}
  /* pose(u) → [azimute, elevação]; rigidez da mola na base e quanto a ponta afrouxa. */
  passo(dt,pose,{rigidez=130,frouxo=.62,freio=.72}={}){
   const n=max(1,Math.ceil(dt/.009)),h=min(dt,.06)/n;
   for(let q=0;q<n;q++)for(let i=0;i<N;i++){
    const u=i/(N-1),[a,e]=pose(u),k=rigidez*(1-frouxo*u),c=2*sqrt(k)*freio;
    this.va[i]+=(volta(a-this.az[i])*k-this.va[i]*c)*h;this.ve[i]+=((e-this.el[i])*k-this.ve[i]*c)*h;
    this.az[i]+=this.va[i]*h;this.el[i]+=this.ve[i]*h;
   }
   return this;
  }
  pronto(pose){for(let i=0;i<N;i++){const [a,e]=pose(i/(N-1));this.az[i]=a;this.el[i]=e;this.va[i]=this.ve[i]=0}return this}
  le(l,u){const f=u*(N-1),i=min(N-2,F(f)),k=f-i;return l[i]+(l[i+1]-l[i])*k}
  azim(u){const f=u*(N-1),i=min(N-2,F(f)),k=f-i;return this.az[i]+volta(this.az[i+1]-this.az[i])*k}
  /* A grossura conta da ponta, então o tentáculo desliza para fora sem esticar. */
  pontos(){
   const L=max(8,this.len*this.fora),T=this.conta||this.len;
   return g.MXLimb.braco({x:this.x,y:this.y,z:this.z,len:L,n:max(8,Math.ceil(L/7)),raio:u=>{const d=(1-u)*L;return min(this.grosso,1.6+min(1.9,d*.3)+(this.grosso-2)*min(1.2,d/T)**.7)},azim:u=>this.azim(u),elev:u=>this.le(this.el,u)});
  }
  ponta(){const p=this.pontos();return p[p.length-1]}
 }

 /* ── Poses: devolvem uma função de u (0 na base, 1 na ponta) ── */
 const enrola=(u,de,volta_)=>u<de?0:((u-de)/(1-de))**1.25*volta_;
 const poses={
  // De pé, com a ponta enrolada e um balanço que sobe pela carne.
  solto:(lado,t,s=0)=>{const b=sin(t*1.1+s),v=PI*(1.5+.35*sin(t*.8+s*2));return u=>[lado+.3*sin(t*.9+s+u*2),PI/2+.16*b*(1-u)+.2*sin(t*1.7+s-u*4)*u-enrola(u,.32,v)]},
  // Inclinado para trás do alvo, com a ponta tremendo.
  armado:(a,t,k=1)=>u=>[a+.05*sin(t*31+u*6)*u,PI/2+.62*k*min(1,u*2.4)-enrola(u,.52,PI*1.2)+.04*sin(t*37+u*9)],
  // Cravado no convés: sobe da borda, desce e corre pelo chão se debatendo.
  chao:(a,t,s=0,mexe=1)=>u=>[a+mexe*.2*sin(t*8+s-u*7)*u,u<.24?1.05*cos(u/.24*PI):.03],
  // Rente ao chão, para varrer: `arco` deixa a ponta para trás do movimento.
  rente:(a,arco=0)=>u=>[a-arco*u**1.6,u<.16?.62*cos(u/.16*PI):.02],
  // Jogado para a frente, alto o bastante para agarrar ou lançar.
  lanca:(a,k=0)=>u=>[a,(.95-u*1.5)*(1-k)+(PI*.62)*k-enrola(u,.7,PI*1.5)*k],
  // Espeta reto para cima e depois murcha.
  espeta:(lado,t,s,k)=>u=>[lado+.3*sin(s+u*2),PI/2+.1*sin(t*9+s-u*5)-enrola(u,.3,PI*1.5)*k],
  // Aberto em coroa para os lados, com as pontas enrolando: quem mergulha puxa os braços por último.
  coroa:(a,t,s=0,k=1)=>u=>[a+.3*sin(t*5+s-u*4)*u,1.02+.12*sin(t*7+s-u*5)-enrola(u,.4,PI*1.15)*k],
  murcho:(a)=>u=>[a+.5*u,u<.2?.5*cos(u/.2*PI):0],
 };
 /* Mistura duas poses. */
 const entre=(p,q,k)=>u=>{const a=p(u),b=q(u);return [a[0]+volta(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]};
 /* Braço que anda: arco até o pé em (px,py) e a ponta sobrando no chão. */
 function pisada(x,y,len,px,py,{alto=0,curva=0,t=0,s=0}={}){
  const d=hypot(px-x,(py-y)),a=atan2(py-y,px-x),uf=.72,j=max(.12,min(.96,d/(len*uf))),E=min(1.75,2*sqrt(1-j)*(1+(1-j)*.16));
  return u=>u<uf?[a-curva*.5+curva*u/uf,E*cos(u/uf*PI)+alto*(1-u)*.9]:[a+curva*.5+(u-uf)*curva*3.4,alto*1.1+(.05+.25*A(sin(t*2+s)))*(u-uf)*1.4];
 }
 const desenhar=(c,l,o)=>g.MXLimb.desenhar(c,l.map(t=>({pts:t.pontos?t.pontos():t.pts,pele:t.pele||PELE,corte:t.corte})),o);
 const sombra=(c,l,f)=>g.MXLimb.sombra(c,l.map(t=>t.pontos?t.pontos():t.pts),f);
 g.MXTentaculo={Tentaculo,poses,entre,pisada,desenhar,sombra,PELE,FUNDO};
})(globalThis);
