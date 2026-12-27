/* Ferramentas que a Quimera e a Medusa dividem: limites da arena, dano, lascas no ar, sombra e
   o desenho dos quadros do atlas. Carrega antes das duas. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,sqrt,PI}=Math;
 const u01=k=>max(0,min(1,k)),mist=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a),suave=k=>k*k*(3-2*k);
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const mundo=()=>({w:g.MXWorld?.w||W,h:g.MXWorld?.h||H});
 const limites=()=>g.MXWorld?.bounds||{l:40,r:mundo().w-40,t:200,b:mundo().h-40};
 const dentro=(x,y,m=26)=>{const b=limites();return {x:max(b.l+m,min(b.r-m,x)),y:max(b.t+m*.8,min(b.b-m*.75,y))}};
 const herois=()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
 const fere=(b,p,k,continuo=false)=>danoChefe(b,p,b.damage*k,continuo);
 const empurra=(p,x,y,n)=>{if(n>=20&&g.MXDevorador)return void g.MXDevorador.lanca(p,x*n,y*n,220,false);p.x+=x*n;p.y+=y*n;if(typeof clampCampaignEntity==='function')clampCampaignEntity(p,p.radius)};
 const virar=a=>{while(a>PI)a-=PI*2;while(a<-PI)a+=PI*2;return a};
 const ateBorda=(x,y,a,n,m=50)=>{const b=limites(),ca=cos(a),sa=sin(a);let d=n;if(ca>.01)d=min(d,(b.r-m-x)/ca);if(ca<-.01)d=min(d,(b.l+m-x)/ca);if(sa>.01)d=min(d,(b.b-m*.75-y)/sa);if(sa<-.01)d=min(d,(b.t+m*.8-y)/sa);return max(0,d)};
 const quadroEm=(m,l)=>{for(let i=1;i<l.length;i++)if(m<l[i][0]){const [a,p]=l[i-1],[b,q]=l[i];return mist(p,q,u01((m-a)/(b-a||1)))}return l.at(-1)[1]};
 const tira=(l,f)=>{for(let i=l.length-1;i>=0;i--)if(f(l[i]))l.splice(i,1)};
 function sombra(c,x,y,rx,ry,k=.34,q='#120816'){c.globalAlpha=k;for(let j=-ry;j<=ry;j+=4){const l=rx*sqrt(max(0,1-(j/(ry+2))**2));box(c,x-l,y+j,R(l*2),4,q)}c.globalAlpha=1}
 /* Lascas que voam e caem: uma lista por chefe. */
 function lascas(){
  const l=[];
  return {l,solta(x,y,n,forca,cor,alto=1){for(let i=0;i<n;i++)l.push({x,y,dx:rnd(-1,1)*forca,dy:rnd(-.5,.6)*forca,ms:-rnd(0,50),dur:rnd(300,660),s:2+F(rnd(0,3))*2,h:rnd(.4,1.1)*forca*alto,c:cor[i%cor.length]})},
   anda(ms){for(const q of l)q.ms+=ms;tira(l,q=>q.ms>q.dur)},
   pinta(c){for(const q of l)if(q.ms>0){const k=q.ms/q.dur,s=max(2,R(q.s*(1-k*.5)/2)*2);box(c,q.x+q.dx*k-s/2,q.y+q.dy*k-sin(k*PI)*q.h-s/2,s,s,q.c)}}};
 }
 /* O nome do golpe aparece em cima do chefe, mas sempre dentro da tela, abaixo da barra de vida e fora
    dos painéis dos cantos. O aviso ainda sobe uns 40 pontos depois de nascer. */
 function fala(b,txt,alto){
  const K=g.MXCamera,v=g.MXView;let x=b.x,y=b.y-alto;
  if(K?.point&&v){const m=min(v.w*.45,txt.length*4.1*K.z+16),e=K.point(m+v.w*.2,v.h*.21),d=K.point(v.w*.87-m,v.h*.8);x=max(e.x,min(d.x,x));y=max(e.y+40,min(d.y,y))}
  spawnLevelUpNotice(x,y,txt,0);
 }
 const linha=dir=>dir==='side'?1:dir==='north'?2:0,DIRS=['south','side','north'];
 function pontoDe(mapa,nome,est,i,dir,vira,x,y,esc){
  const D=g[mapa],n=D?.total[est]||1,q=D?.pontos[nome]?.[DIRS[linha(dir)]]?.[est]?.[((F(i)%n)+n)%n];return q?{x:x+q[0]*esc*(vira?-1:1),y:y+q[1]*esc}:{x,y:y-90};
 }
 /* Atlas de um chefe: imagens da pasta e o mapa gerado por scripts/build-gorgonas.cjs. */
 function atlas(pasta,mapa,nomes,escala){
  const imagens={},abertas={},img=n=>{if(abertas[n])return abertas[n];if(typeof Image==='undefined')return null;const im=imagens[n]??=Object.assign(new Image(),{src:`assets/bosses/${pasta}/${n}.png`});return im.complete&&im.naturalWidth?im:null},D=()=>g[mapa];
  for(const n of nomes)img(n);
  function quadro(c,est,i,dir,vira,x,y,{esc=escala,alfa=1,furia=false,folha=null}={}){
   const l=D()?.mapa[est]?.[linha(dir)],im=folha&&img(folha)||furia&&img('corpo_furia')||img('corpo');if(!l?.length||!im)return false;
   const n=l.length,[sx,sy,w,h,ox,oy]=l[((F(i)%n)+n)%n];
   c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alfa;c.translate(R(x/2)*2,R(y/2)*2);if(vira)c.scale(-1,1);c.drawImage(im,sx,sy,w,h,ox*esc,oy*esc,w*esc,h*esc);c.restore();return true;
  }
  /* Onde um ponto do corpo (boca, mão…) está agora, em unidades do mapa. */
  const ponto=(nome,est,i,dir,vira,x,y,esc=escala)=>pontoDe(mapa,nome,est,i,dir,vira,x,y,esc);
  function peca(c,l,i,x,y,{esc=2,pe=null,vira=false,alfa=1,gira=0}={}){
   const im=img('pecas'),q=D()?.pecas[l];if(!im||!q)return;const [w,h,sy,n]=q;c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alfa;c.translate(R(x/2)*2,R(y/2)*2);if(vira)c.scale(-1,1);if(gira)c.rotate(gira);c.drawImage(im,(((F(i)%n)+n)%n)*w,sy,w,h,-w/2*esc,-(pe??h/2)*esc,w*esc,h*esc);c.restore();
  }
  /* Folha grande que entra no meio da luta: fica aberta na memória antes da hora e sai quando a luta acaba. */
  let pedido=0;
  function abre(n){
   img(n);const im=imagens[n],v=pedido;if(!im||abertas[n]||typeof createImageBitmap!=='function')return;
   im.decode().then(()=>createImageBitmap(im)).then(b=>{if(v===pedido)abertas[n]=b;else b.close()}).catch(()=>{});
  }
  function fecha(){pedido++;for(const n in abertas){abertas[n].close?.();delete abertas[n]}}
  return {img,quadro,ponto,peca,D,abre,fecha,carrega(){for(const n in imagens)imagens[n].decode?.().catch(()=>{})}};
 }
 g.MXArena={u01,mist,rnd,suave,box,mundo,limites,dentro,herois,fere,empurra,virar,ateBorda,quadroEm,tira,sombra,lascas,fala,pontoDe,atlas};
})(globalThis);
