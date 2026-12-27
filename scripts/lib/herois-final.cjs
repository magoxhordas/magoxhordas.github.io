/* O golpe final na Medusa, visto de lado e virado para a esquerda. Cada herói usa a arma dele:
   espada, machado, facão de caça, lâmina arcana e foice de fogo-fátuo. São 24 quadros:
     0-1 toma impulso · 2-5 salto · 6-9 pendurado no cabelo (repete) · 10-12 ergue a arma ·
     13-14 mira · 15-17 corte · 18 cai com a cabeça na mão · 19-20 pousa · 21-23 ergue o troféu.
   Junto de cada quadro vai o lugar da mão que segura as cobras (E) e o da arma (D). */
const B=require('./herois-boneco.cjs'),{naHora}=require('./herois-poses.cjs');
const {quadro,planoArma,ARMA,CORTES,NANQUIM,dobra}=B,{sin,cos,PI,round:R,hypot,abs,max,min}=Math;
const N=24,pes=(d,e)=>({peD:d,peE:e}),COT=[-.5,-.9,.2];
// Presa no cabelo: os dois pés firmes nas costas dela e o corpo todo puxando para trás.
const PENDURA={maoE:[11,2,8],cotE:[.2,.9,-.5],maoD:[-3,-6,-5],arma:[-11,-4,-11],inc:-4.6,b:-1,cab:[1,-1],vento:2,...pes([8,0,7],[9,0,11])};
const ALTO={...PENDURA,maoD:[-5,-5,12],arma:[-9,-3,17],inc:-6,cab:[2,-1]},MIRA={...ALTO,maoD:[-7,-5,11],arma:[-15,-3,13],inc:-6.8};
const POSES=[
 [0,{maoD:[-4,-6,-4],arma:[-13,-4,-9],maoE:[4,4,-8],inc:3.6,b:5,cab:[-1,1],...pes([-5,0,0],[4,0,0])}],
 [1,{maoD:[-6,-6,-2],arma:[-15,-4,-5],maoE:[-4,5,-7],inc:5,b:7,cab:[-2,2],...pes([-6,0,0],[4,0,0])}],
 [2,{maoD:[-6,-6,3],arma:[-15,-4,6],maoE:[8,3,5],inc:4,b:-2,cab:[-1,0],vento:4,...pes([-8,0,1],[-3,0,4])}],
 [4,{maoD:[-6,-5,7],arma:[-13,-3,12],maoE:[10,3,9],inc:2,b:-3,cab:[0,-1],vento:4,...pes([-7,0,5],[3,0,8])}],
 [5,{maoD:[-5,-5,4],arma:[-13,-4,4],maoE:[12,2,9],inc:0,b:-2,cab:[0,-1],vento:3,...pes([3,0,6],[7,0,9])}],
 [6,PENDURA],[7,{...PENDURA,inc:-5.8,maoE:[10,2,9]}],[8,{...PENDURA,inc:-5,maoE:[11,2,7],maoD:[-2,-6,-7]}],[9,{...PENDURA,inc:-6.2,maoE:[10,2,8]}],
 [10,{...PENDURA,maoD:[-7,-6,3],arma:[-15,-4,6],inc:-5.4}],[11,ALTO],[12,MIRA],[13,MIRA],[14,{...MIRA,inc:-7.4,maoD:[-7,-5,12]}],
 [15,{...PENDURA,maoD:[4,-6,11],arma:[9,-7,15],inc:-2,maoE:[10,2,9],cab:[0,0],vento:-2}],
 [16,{...PENDURA,maoD:[12,-4,4],arma:[20,-2,3],inc:2,maoE:[8,3,10],cab:[-2,0],vento:-3,...pes([4,0,6],[6,0,9])}],
 [17,{...PENDURA,maoD:[9,3,-5],arma:[12,7,-14],inc:3.4,maoE:[3,3,12],cab:[-2,1],vento:-3,...pes([1,0,5],[4,0,8])}],
 [18,{maoD:[4,-5,-7],arma:[8,-3,-16],maoE:[-2,4,13],cotE:[-.6,.7,.3],inc:-1,b:-1,cab:[0,0],vento:-4,...pes([-4,0,4],[3,0,7])}],
 [19,{maoD:[8,-3,-7],arma:[15,-2,-11],maoE:[-7,5,2],cotE:[-.6,.7,.3],inc:5,b:9,cab:[-2,2],vento:-3,...pes([-7,0,0],[5,0,0])}],
 [20,{maoD:[8,-3,-7],arma:[15,-2,-11],maoE:[-7,5,1],cotE:[-.6,.7,.3],inc:4,b:8,cab:[-1,2],vento:-1,...pes([-7,0,0],[5,0,0])}],
 [21,{maoD:[6,-4,-9],arma:[12,-3,-14],maoE:[9,2,3],cotE:[.3,.9,-.5],inc:1,b:3,cab:[0,0],vento:1,...pes([-5,0,0],[4,0,0])}],
 [22,{maoD:[5,-4,-10],arma:[11,-3,-15],maoE:[11,1,10],cotE:[.5,.8,-.6],inc:-2,b:-1,cab:[1,-1],vento:2,...pes([-4,0,0],[4,0,0])}],
 [23,{maoD:[5,-4,-10],arma:[11,-3,-15],maoE:[11,1,11],cotE:[.5,.8,-.6],inc:-2.4,b:-1,cab:[1,-1],vento:2,...pes([-4,0,0],[4,0,0])}]
];
/* Armas que só existem nesta cena; m = mão, d = direção na tela. */
const LAMINA={
 // Facão: folha curta e larga, com o cabo do mesmo verde da roupa.
 archer(t,[x,y],d){
  const n=hypot(...d)||1,a=d[0]/n,b=d[1]/n,px=-b,py=a,l=min(15,n),q=(u,w)=>[x+a*u+px*w,y+b*u+py*w];
  t.peca(NANQUIM,p=>p.linha(...q(-3,0),...q(2,0),'#406a36',2));
  t.peca(NANQUIM,p=>p.poli([[3,-1.6],[l*.6,-2.5],[l,-.4],[l*.92,1.2],[3,1.5]].flatMap(v=>q(...v)),(i,j)=>{const w=(i-x)*px+(j-y)*py;return w<-.9?'#ffffff':w<.5?'#d3dcd6':'#8f9c98'}));
  t.peca(NANQUIM,p=>p.linha(...q(2.6,-2.4),...q(2.6,2.4),'#c8963c',1));
 },
 // O orbe vira lâmina: miolo branco e borda que falha, como luz.
 mage(t,[x,y],d,i){
  const n=hypot(...d)||1,a=d[0]/n,b=d[1]/n,px=-b,py=a,l=max(14,n*1.18);
  for(let u=-1;u<=l;u+=.5){const f=u/l,w=(u<2?2.6:(1-f**3)*2.5+sin(u*1.3-i*2.1)*.5)*min(1,(l-u)/4+.15);if(w<.3)continue;for(let k=-3.5;k<=3.5;k+=.5){const s=abs(k)/(w+.01);if(s>1.25)continue;t.ponto(R(x+a*u+px*k),R(y+b*u+py*k),s<.42?'#ffffff':s<.8?'#eba0f4':'#a43ae8')}}
  for(let j=0;j<6;j++){const u=(j*5.3+i*3.7)%l,k=(j%2?1:-1)*(3.6+(i+j)%3);t.ponto(R(x+a*u+px*k),R(y+b*u+py*k),j%3?'#a43ae8':'#eba0f4')}
 },
 // O fogo do cajado se curva e vira foice. vira = para que lado fica o fio.
 necromancer(t,[x,y],d,i,vira=1){
  const [a,b]=d,n=hypot(a,b)||1,ux=a/n,uy=b/n,px=-uy*vira,py=ux*vira,X=x+a,Y=y+b;
  for(let k=-.12;k<=1;k+=.03){const e=k*19,volta=k*k*9,w=(1-max(0,k))**.7*4.2+.7;for(let j=-w;j<=w;j+=.5){const s=(j+w)/(2*w),u=2-volta-j;t.ponto(R(X+px*e+ux*u),R(Y+py*e+uy*u-(s<.2&&(i+R(k*20))%3===0?1:0)),s<.24?'#eeffc2':s<.55?'#96fc51':s<.8?'#6feb49':'#1f7a3a')}}
  for(let j=0;j<4;j++){const k=(j*.27+i*.19)%1;t.ponto(R(X+px*k*19),R(Y+py*k*19-4-j-(i%3)),'#96fc51')}
 }
};
const pose=i=>naHora(POSES,i);
function final(cls,i){
 const p=pose(i),maos={};if(i>5&&i<15)p.b=(p.b||0)+(i%2?.6:0);
 // Fio do machado para a frente no corte.
 if(cls==='viking')p.vira=-1;
 if(cls==='necromancer')p.fogo=-1;
 if(cls==='mage')p.orbe=0;const arma=p.arma;if(cls==='archer')delete p.arma;
 if((cls==='warrior'||cls==='viking')&&i>=15&&i<=17){p.rastro=[];for(let k=0;k<=12;k++){const q=pose(max(14.2,i-1.5)+(i-max(14.2,i-1.5))*k/12);p.rastro.push([q.maoD,q.arma])}}
 const q=quadro(cls,'side',{...p,semSombra:1,onda:1.4,fase:i*.9,i,depois:(t,{tela,C})=>{
  const [a,b]=CORTES[cls].ossos,mao=(n,v,c,l)=>tela(C['o'+n],dobra([0,0,0],v,a,b,c||[-.7,l*.8,-.4])[1]);
  maos.E=mao('E',p.maoE,p.cotE,1);maos.D=mao('D',p.maoD,p.cotD,-1);LAMINA[cls]?.(t,maos.D,planoArma('side',arma),i,-1);
 }});
 return {q,maos};
}
module.exports={N,final};
