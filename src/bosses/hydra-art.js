/* Corpo da Hidra dos Afogados: escolhe a vista da cabeça, faz o pescoço seguir com inércia
   e desenha tudo na grade do convés. As folhas saem de scripts/build-chefes-navio.cjs. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,atan2,hypot,exp,PI}=Math;
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const PERFIL=[-.7,-.35,0,.35,.7,1.05],QUINA=[-.1,.35,.8];
 /* n: lado do quadro, k: escala do desenho, alt: altura em repouso, rc/rb: raio do pescoço na cabeça e na base. */
 const TIPOS=Object.freeze({
  rei:Object.freeze({folha:'rei',n:132,k:.74,alt:172,rc:23,rb:36,crista:1}),
  lateral:Object.freeze({folha:'lateral',n:108,k:.6,alt:134,rc:17,rb:27,crista:.9}),
 });
 const PELES={
  rei:{corpo:['#06121f','#0c2638','#144152','#1f646c','#34908a','#69c0a8','#b6ebc8','#f2fff2'],ventre:['#2b2a2c','#5a4f42','#8f7c56','#c4aa6b','#ecd796','#fff6cf'],fino:['#2a0812','#5c1120','#a02a2c','#dd5230','#ff9a45','#ffd88f'],tinta:'#040914'},
  lateral:{corpo:['#07140f','#0f2b1c','#1b4a2c','#2f713b','#55a04e','#8fcb70','#ccf0a0','#f6ffe0'],ventre:['#2c2a24','#5b5240','#91825a','#c3b377','#e8dfa4','#fdf8d4'],fino:['#1d0c26','#46173f','#8a2a4e','#d0514a','#f59a58','#ffdca0'],tinta:'#040914'},
 };
 const imagens={},img=n=>{const im=imagens[n]??=Object.assign(new Image(),{src:'assets/bosses/hydra/'+n+'.png'});return im.complete&&im.naturalWidth?im:null};
 img('rei');img('lateral');
 const perto=(l,v)=>l.reduce((m,a,i)=>A(a-v)<A(l[m]-v)?i:m,0);

 /* Vista da cabeça para um azimute (0 = direita, PI/2 = para quem joga) e uma inclinação (+ abaixa).
    `antes` evita que ela fique trocando de vista na divisa entre duas. */
 function vista(az,pit,antes){
  const x=cos(az),y=sin(az),ax=A(x),f=antes?.12:0;
  let nome;
  if(ax>(antes==='perfil'?.78-f:.78)||y<0&&ax>(antes==='perfil'?.3:.42))nome='perfil';
  else if(y>=0)nome=ax>(antes==='quina'?.3:.42)?'quina':'frente';else nome='costas';
  const s=x<0?-1:1,cp=cos(pit),ang=atan2(y*.3*cp+sin(pit),max(.05,ax*cp));
  if(nome==='perfil'){const i=perto(PERFIL,ang);return {nome,s,ang:PERFIL[i],linha:(s>0?0:6)+i}}
  if(nome==='quina'){const i=perto(QUINA,ang);return {nome,s,ang:QUINA[i],linha:(s>0?12:15)+i}}
  return {nome,s,ang:0,linha:nome==='frente'?18:19};
 }
 /* Onde a boca fica na tela, contando do centro do crânio. */
 function boca(tipo,v){
  const e=TIPOS[tipo].k*2;
  if(v.nome==='frente')return [0,34*e];if(v.nome==='costas')return [0,-30*e];
  const c=(v.nome==='quina'?.72:1)*46;return [v.s*cos(v.ang)*c*e,(sin(v.ang)*c+11*cos(v.ang))*e];
 }
 function coluna(ab,olho){return olho==='xis'?4:olho==='dor'?5:ab<.18?0:ab<.53?1:ab<.86?2:3}
 function cabeca(c,tipo,x,y,v,ab,olho){
  const T=TIPOS[tipo],im=img(T.folha);if(!im)return false;
  const l=T.n*2;c.imageSmoothingEnabled=false;
  c.drawImage(im,coluna(ab,olho)*T.n,v.linha*T.n,T.n,T.n,R(x/2)*2-T.n,R(y/2)*2-T.n,l,l);return true;
 }

 /* Pescoço: a base e a cabeça mandam; os dois apoios do meio são massas presas por mola. */
 class Pescoco{
  constructor(tipo,bx,by,lado=1){this.tipo=tipo;this.bx=bx;this.by=by;this.lado=lado;this.m=[[bx,by,60],[bx,by,120]];this.v=[[0,0,0],[0,0,0]];this.bojo=-1}
  apoios(h,t,solto=0){
   const T=TIPOS[this.tipo],{bx,by}=this,ca=cos(h.az),sa=sin(h.az),cp=cos(h.pit),k=T.k/.74;
   const E=[h.x-ca*cp*12*k,h.y-sa*cp*8*k,h.z+sin(h.pit)*10*k-7*k];
   const d=hypot(E[0]-bx,E[1]-by),longe=min(1,d/260),b=(58+d*.2)*k,s=this.lado*A(sa)*46*k*(1-longe);
   // Perto da base ele faz um S; longe, um arco alto que sai do casco e desce na cabeça.
   const p1=[bx-ca*(44*k*(1-longe))+(E[0]-bx)*.1+s,by+(E[1]-by)*.1-sa*14*(1-longe),max(70*k,E[2]*.62+26*k+d*.24)*(1-solto*.75)];
   const p2=[E[0]-ca*cp*b-s*1.15,E[1]-sa*cp*b*.8,max(16,E[2]+sin(h.pit)*b+22*k+longe*34*k)*(1-solto*.7)];
   return [E,p1,p2];
  }
  assenta(h){const [,a,b]=this.apoios(h,0);this.m=[a.slice(),b.slice()];this.v=[[0,0,0],[0,0,0]]}
  passo(dt,h,t,solto=0){
   const [E,a,b]=this.apoios(h,t,solto),n=max(1,Math.ceil(dt/.01)),q=min(dt,.06)/n;this.E=E;
   for(let i=0;i<n;i++)for(const [j,alvo,k,f] of [[0,a,150,11.5],[1,b,230,14]])for(let e=0;e<3;e++){
    this.v[j][e]+=((alvo[e]-this.m[j][e])*k-this.v[j][e]*f)*q;this.m[j][e]+=this.v[j][e]*q;
   }
  }
  pontos(h,t){
   const T=TIPOS[this.tipo],E=this.E||this.apoios(h,t)[0],o=sin(t*.0021+this.bx)*4;
   const P=[[this.bx,this.by,-30],[this.m[0][0]+o,this.m[0][1],this.m[0][2]],[this.m[1][0]-o*.6,this.m[1][1],this.m[1][2]],E],bj=this.bojo;
   return g.MXLimb.pescoco(P,{frente:[cos(h.az),sin(h.az)],passo:7,raio:(s,total)=>T.rc+(T.rb-T.rc)*(1-exp(-s/150))+(bj>=0?9*exp(-(((s-(1-bj)*total)/26)**2)):0)});
  }
 }
 /* Cabeça e pescoço juntos. `h`: {x,y,z,az,pit,ab,olho}. Devolve a vista usada. */
 function desenhar(c,p,h,t,{agua=true}={}){
  const T=TIPOS[p.tipo],v=h.vista=vista(h.az,h.pit,h.vista?.nome),X=h.x,Y=h.y-h.z;
  const corte={x:p.bx,y:p.by+4,rx:T.rb+3,ry:T.rb*.42};
  const cab=()=>{
   c.save();
   if(agua&&h.z<T.n*.9&&hypot(h.x-p.bx,h.y-p.by)<T.rb*1.6){c.beginPath();c.rect(X-T.n*1.5,Y-T.n*2,T.n*3,p.by+10-(Y-T.n*2));c.clip()}
   const ok=cabeca(c,p.tipo,X,Y,v,h.ab,h.olho);c.restore();return ok;
  };
  // Subindo ou afundando, nada aparece abaixo da borda do rombo.
  c.save();if(p.afunda){c.beginPath();c.rect(p.bx-420,p.by-520,840,530);c.clip()}
  // De costas, a cabeça olha para longe e o pescoço passa na frente dela.
  if(v.nome==='costas')cab();
  g.MXLimb.desenhar(c,[{pts:p.pontos(h,t),pele:PELES[p.tipo],corte,crista:T.crista,sombraPonta:v.nome==='costas'?0:.2}]);
  if(v.nome!=='costas')cab();
  c.restore();return v;
 }
 /* Água batendo onde o pescoço sai do casco. */
 function espuma(c,p,t){
  const r=TIPOS[p.tipo].rb+3;
  for(let i=0;i<19;i++){const a=.03*PI+i/18*.94*PI,q=(t*.0019+i*.37)%1,n=sin(i*2.3+t*.004);box(c,p.bx+cos(a)*(r+n*2)-4,p.by+5+sin(a)*r*.42-q*8,9-q*5,3,i%3?'#8fe0d0':'#eafff8')}
  for(let i=0;i<9;i++){const q=(t*.0007+i*.23)%1,a=(.08+.84*((i*.41)%1))*PI;c.globalAlpha=.7*(1-q);box(c,p.bx+cos(a)*(r+4+q*18)-5,p.by+6+sin(a)*(r+4+q*18)*.42,10-q*4,2,'#c9fff0')}
  c.globalAlpha=1;
 }
 const sombra=(c,l,t)=>g.MXLimb.sombra(c,l.map(([p,h])=>p.pontos(h,t)));

 /* Retrato para a conversa: as três cabeças viradas para o herói, à esquerda. */
 const retratos=[];
 function retrato(c,x,y,t,{ruge=false}={}){
  if(!g.MXLimb||!img('rei')||!img('lateral'))return false;
  const ms=t*1000;
  if(!retratos.length)for(const [tipo,dx,dy,alto,gx,s] of [['lateral',92,-8,150,64,1.5],['lateral',-66,-2,112,-86,3.1],['rei',18,0,196,-30,.4]])retratos.push({p:new Pescoco(tipo,dx,dy,s>2?-1:1),alto,gx,s});
  c.save();c.translate(x,y);c.scale(.5,.5);
  for(const o of retratos){
   const h=o.h??={},bufa=sin(ms*.0021+o.s);
   Object.assign(h,{x:o.p.bx+o.gx*.6+sin(ms*.0013+o.s)*8-(ruge?16:0),y:o.p.by+4,z:o.alto+sin(ms*.0019+o.s*2)*6,az:PI-.05,pit:ruge?-.2+sin(ms*.05)*.05:.1+bufa*.05,ab:ruge?1:bufa>.6?.4:0});
   o.p.assenta(h);desenhar(c,o.p,h,ms,{agua:false});espuma(c,o.p,ms);
  }
  c.restore();return true;
 }
 g.MXHidraArte=Object.freeze({TIPOS,PELES,PERFIL,QUINA,img,vista,boca,cabeca,Pescoco,desenhar,espuma,sombra,retrato});
})(globalThis);
