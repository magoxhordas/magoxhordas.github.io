/* A pose da ult de cada herói, tocada inteira no primeiro uso da partida e correndo nos seguintes.
   k corre de 0 a 1; SOLTA diz em que instante o golpe sai (o jogo usa o mesmo número, em ult-cena.js).
     Guerreiro   ergue a espada em chamas, salta e crava no chão com um arco de fogo
     Viking      encolhe, bate no peito e urra enquanto cresce (quem aumenta o corpo é o jogo)
     Arqueiro    ajoelha, puxa a corda devagar, junta o vento na flecha e leva o tranco do tiro
     Mago        sustenta a bola de gelo, dobra os joelhos com o peso, toma impulso e arremessa
     Necromante  bate o cajado no chão e puxa o morto para cima em dois arrancos
   Ninguém fica parado segurando a pose: sempre há peso, respiração ou pano em movimento. */
const B=require('./herois-boneco.cjs'),{naHora,BASE}=require('./herois-poses.cjs');
const {quadro,CX,PE,CORTES}=B,{sin,cos,PI,round:R,max,min,hypot}=Math;
const QUADROS=30,pes=(d,e)=>({peD:d,peE:e}),faixa=(k,a,b)=>max(0,min(1,(k-a)/(b-a)));
const GELO=['#ffffff','#d6f5ff','#8fd8f5','#3f97d0','#1b4a7c'],VENTO=['#fdfadf','#e4f08a','#93d37e','#5b9a3c'],BRASA=['#fff6c4','#ffd03a','#ff8a1c','#d8321a'],VERDE=['#f4ffe0','#c4ff8a','#6feb49','#2e9a3c'];
/* Rastro de lâmina: meia-lua cheia que nasce fina e engrossa até o fio. De a0 (fim) a a1 (fio), em voltas de PI. */
function arco(t,cx,cy,r,a0,a1,grosso,cs){
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
  const d=hypot(x,y);let a=Math.atan2(y,x)/PI;while(a>a0)a-=2;if(a<a1||d>r+.5)continue;
  const u=(a0-a)/(a0-a1),w=grosso*sin(min(1,u*1.12)*PI*.5)*(u>.9?1-(u-.9)*4:1),q=(r+.5-d)/w;if(q>1)continue;
  t.ponto(R(cx+x),R(cy+y),cs[q<.24?0:q<.5?1:q<.76?2:3]);
 }
}
/* Estalo curto: riscos que abrem de um ponto. */
function estalo(t,x,y,r,cs,n=7,s=0){for(let j=0;j<n;j++){const a=j/n*PI*2+s;t.linha(x+cos(a)*r*.5,y+sin(a)*r*.4,x+cos(a)*r,y+sin(a)*r*.8,cs[j%cs.length])}}
module.exports=({nova,lado,comMao,fogo,faiscas,urro,poeira,arrasta,gira,sorte})=>{
 const treme=(q,x)=>x?gira(q,0,0,0,x,0):q;
 return {
  warrior(k,i){
   const t=nova(),baixo={maoD:[10,-2,5],arma:[2,-1,-20]},alto={maoD:[3,-4,14],arma:[2,0,21],maoE:[5,3,12],inc:-1.8,b:-1,cab:[1,-1],vento:2,...pes([-5,0,0],[5,0,0])};
   const crava={...baixo,maoE:[10,2,6],inc:4,b:8,cab:[-1,2],vento:-3,...pes([-6,0,0],[5,0,0])};
   const p=naHora([
    [0,BASE.warrior],[.11,{maoD:[-4,-6,-6],arma:[-14,-4,-9],inc:3,b:4,cab:[-1,1],...pes([-5,0,0],[5,0,0])}],
    [.25,{...alto,b:-3,inc:-2.6,maoD:[3,-4,15]}],[.31,{...alto,b:0}],
    [.44,{...alto,b:1,inc:-1,vento:3.4,cab:[0,0]}],[.56,{...alto,b:-2,inc:-3,vento:4.4,cab:[2,-2],maoD:[2,-4,15.4],maoE:[4,3,13]}],
    // Junta as pernas, salta e desce com o corpo todo.
    [.61,{...alto,b:5,inc:1.4,vento:.6,cab:[-1,1],maoD:[1,-4,13],arma:[-4,0,20]}],
    [.68,{maoD:[2,-4,17],arma:[-7,-2,18],maoE:[4,3,15],inc:-3.4,b:-9,cab:[1,-2],vento:-2,...pes([-6,0,3],[4,0,7])}],
    [.72,{maoD:[10,-3,12],arma:[15,-2,4],maoE:[10,3,12],inc:1.6,b:-3,cab:[0,0],vento:-4,...pes([-7,0,5],[6,0,3])},1],
    [.74,crava,1],[.8,{...crava,b:9.4,inc:4.8,vento:3}],
    [.87,{...crava,b:7.4,inc:3.2,vento:1.4}],[.93,{...crava,b:7.8,inc:3.4,cab:[-1,1],vento:.4}],[1,BASE.warrior]],k);
   const segura=k>.27&&k<.6,{q,m}=comMao('warrior',{...p,fase:i*1.2,onda:segura?2.6:1.8}),d=B.planoArma('side',p.arma);
   const f=faixa(k,.18,.4)*(1-faixa(k,.9,1));
   // O corte desce em arco, da cabeça ao chão.
   if(k>=.7&&k<.8){const j=faixa(k,.735,.8);arco(t,CX+2,PE-26,36,-.56-j*.5,k<.735?-1.08:-1.24,k<.735?12:11*(1-j*.7),BRASA)}
   if(f>0)fogo(t,m,d,f*(segura?1.2+.5*faixa(k,.3,.58)+(i%2?.12:0):1.1),i);
   if(k>=.74&&k<.985){const j=faixa(k,.74,.985);poeira(t,CX-12,j,34,['#ffb84a','#c9632a','#5a2a26']);
    for(let n=0;n<18;n++){const a=PI*(n+.5)/18,r=6+j*(24+sorte(n)*20);if(j>.7&&n%2)continue;t.linha(CX-12+cos(a)*r,PE-1-sin(a)*r*.9+j*j*16,CX-12+cos(a)*(r+6*(1-j)),PE-1-sin(a)*(r+6*(1-j))*.9+j*j*16,BRASA[min(3,(j*4+n%2)|0)])}}
   t.colar(k>.74?arrasta(q):treme(q,segura&&i%2?1:0));
   if(k<.62)faiscas(t,m[0]+d[0]*.6,m[1]+d[1]*.6,faixa(k,.14,.6),{n:24,raio:36,cores:BRASA,junta:true,s:3});
   return t;
  },
  viking(k,i){
   const t=nova(),curvo={maoD:[7,-5,-9],maoE:[7,5,-9],arma:[9,0,-13],inc:5.6,b:6,cab:[-2,3],...pes([-5,0,0],[5,0,0])},peito={maoD:[5,-4,0],arma:[-9,-3,13],maoE:[5,6,2],inc:-2.4,b:1,cab:[2,-2],...pes([-5,0,0],[5,0,0])},alto={maoD:[-1,-5,14],arma:[-4,0,20],maoE:[3,11,9],inc:-3.6,b:-1,cab:[2,-3],...pes([-6,0,0],[6,0,0])};
   const bate=k>.37&&k<.6,soco=bate&&i%2===1;
   const p=naHora([[0,BASE.viking],[.12,curvo],[.2,{...curvo,b:8,inc:6.6}],[.26,{...curvo,b:6.6,inc:5.8}],[.32,{...curvo,b:9,inc:7,cab:[-2,4]}],[.38,peito],[.46,{...peito,b:-1,inc:-3}],[.54,{...peito,b:1,inc:-2}],
    // Fecha o corpo e abre tudo de uma vez.
    [.62,{maoD:[6,-4,-2],arma:[-2,-3,14],maoE:[7,4,-2],inc:3.6,b:5,cab:[-2,2],...pes([-5,0,0],[5,0,0])}],[.67,{...alto,b:-4,inc:-4.6},1],
    [.74,alto],[.82,{...alto,b:0,inc:-2.6,cab:[3,-3]}],[.9,{...alto,b:-1,inc:-3.8}],[1,BASE.viking]],k),forca=k>.1&&k<.35||k>.66&&k<.93;
   if(soco)p.maoE=[11,4,3];
   if(k>.67&&k<.95)poeira(t,CX,faixa(k,.67,.95),34,['#d8c3a0','#93775a','#57463c']);
   t.colar(treme(arrasta(lado('viking',{...p,fase:i,onda:1.6})),forca&&i%2?1:0));
   // O soco no peito estala.
   if(bate&&!soco)estalo(t,CX-9,PE-24,7,['#fff6c4','#ffb84a'],6,i*.4);
   if(k>.67&&k<.93)urro(t,CX-1,50,i);
   if(k<.36)faiscas(t,CX,62,faixa(k,.02,.36),{n:22,raio:42,cores:BRASA,junta:true,s:5});else faiscas(t,CX,54,faixa(k,.64,.97),{n:26,raio:42,cores:BRASA,s:7});
   return t;
  },
  archer(k,i){
   const t=nova(),mira={maoE:[9,-8,3],maoD:[-2,6,3],cotD:[-1,-1,.4],arma:[19,0,4],inc:-1,b:5,cab:[1,0],puxa:1,flecha:1,vento:-2.4,...pes([-7,0,0],[6,0,0])};
   const p=naHora([[0,{...BASE.archer,flecha:1}],[.12,{maoE:[6,-3,-6],maoD:[-4,5,10],arma:[13,0,-9],inc:-1,b:1,cab:[1,0],...pes([-3,0,0],[3,0,0])}],
    [.22,{maoE:[8,-7,1],maoD:[6,6,0],arma:[18,0,2],inc:1.8,b:6,puxa:1,flecha:1,vento:-1,...pes([-7,0,0],[6,0,0])}],
    [.4,{...mira,maoD:[2,6,2],inc:.4,vento:-2.6}],[.56,{...mira,vento:-3.8}],[.7,{...mira,inc:-2,b:5.6,maoD:[-4,6,3],vento:-4.6}],[.77,{...mira,inc:-2.4,b:6,maoD:[-5,6,3],vento:-5}],
    // O tranco: a mão abre para trás, o corpo recua e a capa vem para a frente.
    [.79,{...mira,maoD:[-9,-1,6],inc:2.6,b:4,puxa:0,flecha:0,vento:5,cab:[2,-1]},1],[.85,{...mira,maoD:[-8,-4,4],inc:1.2,b:5.4,puxa:0,flecha:0,vento:2.4}],[.93,{...mira,maoD:[-6,-5,1],inc:.6,puxa:0,flecha:0,vento:.6}],[1,BASE.archer]],k);
   if(k<.3)p.flecha=k>.14?1:0;if(k>.775)p.flecha=p.puxa=0;
   const tenso=k>.4&&k<.77,{q,m}=comMao('archer',{...p,fase:i*1.3,onda:2.6}),[px,py]=[R(m[0]-9),R(m[1]-2)];
   if(k>.77)poeira(t,CX+4,faixa(k,.77,1),30,['#e4f08a','#7fae62','#3c6a44']);
   t.colar(treme(arrasta(q),k>.775&&k<.84?3:tenso&&i%3===0?1:0));
   // O vento se junta na ponta: riscos curvos que entram na flecha.
   if(k>.26&&k<.775){const f=faixa(k,.26,.6);for(let n=0;n<12;n++){const u=((i*.13+n/12)%1),r=(1-u)*(28+n%3*8),a=n*.7+u*2.8;t.linha(px+cos(a)*r,py+sin(a)*r*.7,px+cos(a+.3)*(r-4),py+sin(a+.3)*(r-4)*.7,VENTO[min(3,((1-u)*4)|0)])}
    // A ponta cresce em lança de folha.
    const g=R(4+f*11);for(let a=-3;a<=g;a++){const w=a<0?0:R((1-a/g)*(1+f*2.8)*(a<2?.6:1));for(let b=-w;b<=w;b++)t.ponto(px-a+1,py+b,b===0?'#fdfadf':b<0?'#e4f08a':'#93d37e')}
    // Duas voltas de vento abraçam a haste.
    if(f>.5)for(let a=0;a<18;a++)for(const l of [0,PI]){const v=sin(a*.55+i*1.1+l);t.ponto(px+a-4,py+R(v*4.4),v>0?'#fdfadf':'#93d37e')}}
   if(k>.775)faiscas(t,px,py,faixa(k,.775,1),{n:22,raio:36,cores:VENTO,s:8});
   return t;
  },
  mage(k,i){
   const alto={maoD:[3,-7,13],maoE:[3,7,13],inc:-1.4,b:-1,balE:0,cab:[0,-1],...pes([-1,1.5,0],[-1,-1.5,0])},lanca={maoD:[11,-3,-1],maoE:[11,3,-1],inc:4.4,b:4,cab:[0,2],...pes([3,1,0],[-3,-1,0])};
   const p=naHora([[0,BASE.mage],[.11,{maoD:[6,-4,-7],maoE:[6,4,-7],inc:2.4,b:4,cab:[0,1]}],[.26,{...alto,b:-3,inc:-2}],[.34,{...alto,b:0}],
    // A bola cresce e pesa: os braços cedem, os joelhos dobram, ele empurra de volta.
    [.48,{...alto,b:4,inc:.4,maoD:[4,-7,10],maoE:[4,7,10],cab:[0,1]}],[.56,{...alto,b:1,inc:-1}],[.63,{...alto,b:4,inc:.6,maoD:[4,-7,10.6],maoE:[4,7,10.6],cab:[0,1]}],
    [.71,{...alto,b:-4,inc:-3.6,maoD:[0,-6,15],maoE:[0,6,15],cab:[0,-3]}],[.77,lanca,1],[.84,{...lanca,b:5,inc:5}],[.92,{maoD:[9,-4,-2],maoE:[9,4,-2],inc:2.4,b:2,cab:[0,1]}],[1,BASE.mage]],k);
   if(k>.06&&k<.96)p.orbe=0;const pesa=k>.36&&k<.7,t=nova();
   if(k>.77)poeira(t,CX,faixa(k,.77,1),30,['#ffffff','#a9dcf2','#4a86b4']);
   t.colar(treme(quadro('mage','down',{...p,semSombra:1,i,fase:i*1.2,onda:2.4,ponta:i%2}),pesa&&i%2?1:0));
   // Geada saindo das mangas.
   if(k>.1&&k<.77)for(let n=0;n<18;n++){const u=(i*.11+sorte(n))%1,l=n%2?1:-1;t.caixa(R(CX+l*(9+sorte(n,2)*7)+sin(u*6+n)*2),R(PE-34-u*22),u<.4?2:1,1,GELO[min(3,(u*4)|0)])}
   if(k>.77)faiscas(t,CX,PE-20,faixa(k,.77,1),{n:22,raio:38,cores:GELO,s:4});
   return t;
  },
  necromancer(k,i){
   const t=nova(),chao={maoD:[7,-3,-5],maoE:[7,4,-3],arma:[1,-1,17],inc:2.6,b:3,cab:[0,2],...pes([-1,1,0],[-1,-1,0])},alto={maoD:[2,-8,10],maoE:[2,8,10],arma:[-1,-4,16],inc:-2,b:-2,cab:[0,-2]};
   // Dois arrancos: puxa, o morto resiste, puxa de novo.
   const p=naHora([[0,BASE.necromancer],[.12,{maoD:[3,-5,9],maoE:[4,3,-4],arma:[0,-1,17],fogo:1,inc:-2,b:-4}],[.2,{...chao,fogo:2.4,b:5},1],[.26,{...chao,fogo:3}],[.36,{...chao,fogo:2.8,maoE:[9,5,-6],b:4}],
    [.46,{...alto,maoD:[4,-7,6],maoE:[4,8,6],b:0,fogo:3.2}],[.55,{...alto,maoD:[6,-6,1],maoE:[7,7,-1],inc:1.6,b:4,cab:[0,1],fogo:3}],
    [.67,{...alto,fogo:3.8,b:-3,inc:-3}],[.8,{...alto,fogo:3.4,b:-1}],[.9,{...alto,fogo:4,b:-3,inc:-3,maoD:[1,-9,11],maoE:[1,9,11]}],[1,BASE.necromancer]],k),sobe=-R(8*faixa(k,.42,.7)*(1-faixa(k,.92,1))-(k>.55&&k<.92?sin(i*.8)*1.2:0));
   const puxa=k>.4&&k<.48||k>.58&&k<.7;
   if(k>.19)poeira(t,CX,faixa(k,.19,.44),28,['#c4ff8a','#2e9a3c','#14503a']);
   if(k>=.2&&k<.27)estalo(t,CX-14,PE-1,9+i%3*4,VERDE,9);
   t.colar(gira(quadro('necromancer','down',{...p,semSombra:1,i,fase:i*1.1,onda:2.6}),0,0,0,puxa&&i%2?1:0,sobe));
   if(k>.36)for(let n=0;n<16;n++){const u=(i*.09+sorte(n,3))%1;if(u>faixa(k,.36,.56))continue;t.caixa(R(CX+(sorte(n,1)-.5)*46),R(PE-2-u*48),1,u<.5?3:2,VERDE[min(3,(u*4)|0)])}
   return t;
  }
 };
};
module.exports.QUADROS=QUADROS;
