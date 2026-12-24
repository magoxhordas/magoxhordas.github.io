/* Templo Antigo em movimento: a fogueira, o grupo em volta dela e o que acontece em cada escolha.
   Os planos vêm de scripts/build-templo.cjs; as regras ficam em src/campaign/temple.js. */
(function(g){
'use strict';
const {sin,cos,PI,abs,hypot,min,max,round:R,floor:F}=Math;
const W=704,H=396,FOGO=[352,238],ASTRO=[352,86],DIR='assets/temple/';
const RUNAS=[[280,108],[280,75],[294,46],[320,25],[352,18],[384,25],[410,46],[424,75],[424,108]];
const DURA=Object.freeze({rest:2100,bless:3100,shop:1250}),CURTA=520;
const QUENTE=['#6b1a18','#b5301c','#ec641d','#ffa12c','#ffdb60','#fff8cf'],BENTO=['#1d2a86','#2d5fd2','#49a0ff','#9adaff','#e0f6ff','#ffffff'];
const L=(v)=>max(0,min(1,v)),suave=v=>(v=L(v))*v*(3-2*v),passo=(t,a,b)=>suave((t-a)/(b-a));
const sorte=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-F(v)};
function ruido(x,y){const i=F(x),j=F(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return (sorte(i,j)*(1-u)+sorte(i+1,j)*u)*(1-v)+(sorte(i,j+1)*(1-u)+sorte(i+1,j+1)*u)*v}
const arte={};let cena=null,quadroId=0;
function preparar(){
 if(typeof Image!=='function')return;
 for(const n of ['fundo','templo','fogo','graca','frente','runas','fogueira'])if(!arte[n]){arte[n]=new Image();arte[n].src=DIR+n+'.png'}
}
const pronta=n=>arte[n]?.complete&&arte[n].naturalWidth?arte[n]:null;
const parado=()=>document.body.classList.contains('rv-still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const px=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),w,h)};
const plano=(c,n,a=1)=>{const im=pronta(n);if(!im||a<=0)return;c.globalAlpha=min(1,a);c.drawImage(im,0,0);c.globalAlpha=1};

/* ── Fogo: línguas de chama feitas de ruído que sobe, em seis tons chapados ── */
const FW=58,FH=74;let folhaFogo=null,ultimoFogo=-1;
function fogo(c,t,forca,bento){
 folhaFogo||=tela(FW,FH);
 const k=F(t*20);
 if(k!==ultimoFogo){
  ultimoFogo=k;const o=folhaFogo.getContext('2d'),q=k/20,alto=(34+forca*22),largo=8+forca*9,cs=bento?BENTO:QUENTE;o.clearRect(0,0,FW,FH);
  for(let y=0;y<FH;y++){
   const v=(FH-y)/alto;if(v>1.35)continue;
   const danca=sin(q*3.1+v*3.4)*v*4+sin(q*7.3+v*6)*v*1.8;
   for(let x=0;x<FW;x++){
    const u=(x-FW/2-danca)/(largo*(1.1-v*.42)),n=ruido(x*.15,y*.085+q*5.2)*.66+ruido(x*.33+9,y*.17+q*8.4)*.34,f=1.12-v*.92-u*u*(.5+v*.9)+(n-.5)*(.55+v*1.5);
    if(f<.16)continue;o.fillStyle=cs[min(5,F(f*5.6))];o.fillRect(x,y,1,1);
   }
  }
 }
 c.drawImage(folhaFogo,FOGO[0]-FW/2,FOGO[1]-FH+3);
 // Línguas que se soltam da ponta.
 for(let i=0;i<4;i++){const q=(t*(.9+i*.13)+i*.27)%1,x=FOGO[0]+sin(t*2.4+i*2.2)*(5+q*7),y=FOGO[1]-34-forca*16-q*30,s=q<.35?3:q<.7?2:1;c.globalAlpha=1-q*q;px(c,x,y,s,s+2,(bento?BENTO:QUENTE)[q<.4?4:3]);}
 c.globalAlpha=1;
}
/* ── Herói num quadro só dele: assim a luz acompanha o corpo, sem forma solta por cima ── */
const OL=132,OA=124,OX=66,OY=100,ESC=1.35;let corpo=null,molde=null;
function heroi(c,p,t,x,y,andando,luz){
 corpo||=tela(OL,OA);molde||=tela(OL,OA);
 const o=corpo.getContext('2d'),m=molde.getContext('2d');
 o.globalCompositeOperation='source-over';o.globalAlpha=1;o.clearRect(0,0,OL,OA);o.imageSmoothingEnabled=false;
 o.save();o.translate(OX,OY);g.MXAnimation?.camp(o,p.id,'side',p.flip,0,0,andando,t*1000+p.fase);o.restore();
 // O lado virado para o fogo recebe a cor dele.
 const lado=x<FOGO[0]?1:-1,perto=L(1-abs(x-FOGO[0])/190)*luz.fogo;
 m.globalCompositeOperation='source-over';m.clearRect(0,0,OL,OA);m.drawImage(corpo,0,0);m.globalCompositeOperation='source-in';m.fillStyle='#fff';m.fillRect(0,0,OL,OA);
 o.globalCompositeOperation='source-atop';
 for(const [d,a] of [[2,.13],[8,.16],[14,.2]]){o.globalAlpha=a*perto*luz.pisca;o.fillStyle=luz.bento?'#8fd0ff':'#ffb04d';o.fillRect(lado>0?OX+d-4:0,0,lado>0?OL:OX-d+4,OA)}
 if(luz.enche>0){ // A luz sobe dos pés à cabeça, no formato do corpo.
  const topo=OY+4-luz.enche*78;o.globalAlpha=.34*luz.vivo;o.fillStyle=luz.cor[0];o.fillRect(0,topo,OL,OA);
  if(luz.enche<1){o.globalAlpha=.9;o.fillStyle=luz.cor[1];o.fillRect(0,topo,OL,2);o.globalAlpha=.5;o.fillRect(0,topo+3,OL,1);o.globalAlpha=.3;o.fillRect(0,topo+6,OL,2)}
 }
 o.globalCompositeOperation='source-over';o.globalAlpha=1;
 g.MXMeetingGround?.sombra(c,R(x),R(y)+1,32,.5);
 c.save();c.translate(R(x),R(y));c.scale(ESC,ESC);const X=-OX,Y=-OY;
 if(luz.enche>0){
  m.globalCompositeOperation='source-in';m.fillStyle=luz.cor[1];m.fillRect(0,0,OL,OA);
  const h=R(luz.enche*82),corte=OY+6-h;c.globalAlpha=.85*luz.vivo;
  for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])c.drawImage(molde,0,corte,OL,h,X+a,Y+corte+b,OL,h);
  c.globalAlpha=.22*luz.vivo;for(const [a,b] of [[-3,0],[3,0],[0,-3],[-2,-2],[2,-2]])c.drawImage(molde,0,corte,OL,h,X+a,Y+corte+b,OL,h);c.globalAlpha=1;
 }
 c.drawImage(corpo,X,Y);c.restore();
 // Fios finos que se soltam da roupa e do cabelo.
 if(luz.enche>.2)for(let i=0;i<12;i++){const q=(t*.9+sorte(i,7))%1,u=x-20+sorte(i,3)*40+sin(t*3+i)*2,v=y-8-sorte(i,5)*46*luz.enche-q*34;c.globalAlpha=sin(q*PI)*luz.vivo;px(c,u,v,1,3+(i%3),luz.cor[i%3?1:0])}
 c.globalAlpha=1;
}
const PENA=[['....##','.####.','####..','##....','#.....'],['......','#..###','######','.####.','......']];
function pena(c,x,y,q,cor,claro){const f=PENA[sin(q)>0?0:1],vira=cos(q*.5)<0;for(let j=0;j<5;j++)for(let i=0;i<6;i++)if(f[j][vira?5-i:i]==='#')px(c,x+i-3,y+j-2,1,1,(i+j)%3?cor:claro)}
function estrela(c,x,y,r,cor,miolo){
 for(let i=-r;i<=r;i++){const l=max(0,F((1-abs(i)/r)**2.2*r*.42));px(c,x+i,y-l,1,l*2+1,cor);px(c,x-l,y+i,l*2+1,1,cor)}
 const s=max(1,F(r*.3));px(c,x-s,y,s*2+1,1,miolo);px(c,x,y-s,1,s*2+1,miolo);
}
/* Fita de luz que sai da estátua, dá uma volta e chega ao peito. */
function fita(c,x,y,q,t,semente){
 const [ax,ay]=ASTRO,n=70;
 for(let j=0;j<3;j++)for(let i=0;i<n;i++){
  const k=q*1.35-i/n*.72;if(k<0||k>1)continue;
  const u=ax+(x-ax)*k+sin(k*PI*2.2+semente+j*2.1)*18*sin(k*PI),v=ay+(y-ay)*k-sin(k*PI)*30+cos(k*PI*2.2+semente+j*2.1)*6*sin(k*PI);
  c.globalAlpha=(1-i/n)*.9;px(c,u,v,i<10?3:i<40?2:1,i<30?2:1,i<8?'#ffffff':j===1?'#ffe39a':'#8fd0ff');
 }
 c.globalAlpha=1;
}
/* Na bênção o portal atrás da guardiã se abre: cortinas de luz que ondulam dentro do anel. */
function veu(c,t,a){
 if(a<=0)return;
 const [cx,cy,r]=[352,92,67];
 for(let x=-r;x<=r;x+=2){
  const l=Math.sqrt(r*r-x*x),n=ruido(x*.07+t*.5,t*.8),m=ruido(x*.21-t*.9,4),topo=cy-l,alto=min(l*2,188-topo),pe=alto*(.35+n*.65);
  c.globalAlpha=a*(.16+m*.2);px(c,cx+x,topo,2,R(alto),'#2f63d8');
  c.globalAlpha=a*(.2+m*.5);px(c,cx+x,topo,2,R(pe),m>.62?'#dff3ff':n>.5?'#8fd0ff':'#5b8cf0');
  if(m>.7){c.globalAlpha=a*.7;px(c,cx+x,topo+pe-3,2,5,'#ffe9b0')}
 }
 c.globalAlpha=1;
}
function pintar(c,s,agora){
 const quieto=s.quieto,t=quieto?1.7:(agora-s.inicio)/1000,e=s.escolha,te=e?(agora-s.desde)/1000:0,k=e?L(te*1000/s.dura):0;
 const chega=quieto?1:suave(t/1.5),bento=e==='bless',desc=e==='rest',sai=e==='shop';
 const acende=quieto?1:passo(t,.5,1.7),pisca=.86+.09*sin(t*9.1)+.05*sin(t*23.7);
 const forca=(.25+acende*.5)+(desc?1.15*passo(te,0,.55)*(1-.35*passo(te,1.4,2.1)):0)+(bento?.35*passo(te,.9,1.5):0)-(sai?.35*passo(te,.2,1):0);
 const graca=bento?(quieto?.9:passo(te,.55,1.25)):0;
 c.imageSmoothingEnabled=false;c.globalAlpha=1;c.globalCompositeOperation='source-over';
 px(c,0,0,W,H,'#0a1228');plano(c,'fundo');
 // Céu vivo: brilho das estrelas e um risco de vez em quando.
 for(let i=0;i<44;i++){const x=sorte(i,1)*W,y=sorte(i,2)*150,b=sin(t*(1.1+sorte(i,4)*2)+i*2.3);if(b<.35)continue;c.globalAlpha=(b-.35)*1.3;px(c,x,y,1,1,'#ffffff');if(b>.86&&i%4===0){px(c,x-1,y,3,1,'#cfe6ff');px(c,x,y-1,1,3,'#cfe6ff')}}
 const cad=(t+3)%7.5;if(cad<.7&&!quieto){const q=cad/.7,n=F((t+3)/7.5),x=440+sorte(n,8)*200-q*150,y=14+sorte(n,9)*40+q*46;for(let i=0;i<22;i++){c.globalAlpha=(1-i/22)*sin(q*PI);px(c,x+i*1.8,y-i*.55,2,1,i<3?'#ffffff':'#9fd0ff')}}
 c.globalAlpha=1;veu(c,t,graca);plano(c,'templo');
 const calor=(desc?1+.4*passo(te,0,.6):1)*acende*pisca*(sai?1-.5*k:1)*(1-graca*.45);
 plano(c,'fogo',calor);c.globalCompositeOperation='lighter';plano(c,'fogo',calor*.34);c.globalCompositeOperation='source-over';
 plano(c,'graca',graca*(.92+.08*sin(t*7))+(bento?0:.12+.05*sin(t*1.3)));
 if(graca>0){c.globalCompositeOperation='lighter';plano(c,'graca',graca*.5);c.globalCompositeOperation='source-over'}
 // Runas: respiram em onda; na bênção acendem uma a uma, das pontas para o alto.
 const rs=pronta('runas');
 if(rs)RUNAS.forEach(([x,y],i)=>{const ordem=4-abs(i-4),a=bento?max(.25,passo(te,ordem*.13,ordem*.13+.16)):.16+.3*max(0,sin(t*1.2-i*.7));c.globalAlpha=a;c.drawImage(rs,i*15,0,15,15,x-7,y-7,15,15);if(bento&&!quieto){const n=te-ordem*.13;if(n>0&&n<.3){c.globalAlpha=1-n/.3;estrela(c,x,y,5+R(n*20),'#9fdcff','#ffffff')}}});
 c.globalAlpha=1;
 // Neblina rasteira em dois planos.
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){const x=((sorte(i,j+20)*W+t*(5+j*4))%(W+180))-90,y=206+j*34+sorte(i,j+30)*18,l=50+sorte(i,j+40)*60;c.globalAlpha=.07+.03*sin(t*.7+i);for(let h=0;h<3;h++)px(c,x-l*(1-h*.24)/2,y+h*2,R(l*(1-h*.24)),1,bento?'#cfe9ff':'#8fb1d8')}
 c.globalAlpha=1;
 // A estrela entre as mãos da guardiã.
 {const [ax,ay]=ASTRO,b=ay+R(sin(t*1.6)*1.4),r=6+R(sin(t*2.7)*1)+(bento?R(12*passo(te,.5,1.1)*(1-.4*passo(te,2,3))):0),h=c.createRadialGradient(ax,b,0,ax,b,24+r*3.4);
  h.addColorStop(0,'rgba(190,228,255,'+(.42+graca*.4)+')');h.addColorStop(1,'rgba(120,180,255,0)');c.fillStyle=h;c.fillRect(ax-90,b-90,180,180);estrela(c,ax,b,r,'#9fd8ff','#ffffff');
  if(!quieto&&bento&&te>.6&&te<1.25){const q=(te-.6)/.65;for(let i=0;i<20;i++){const a=i/20*PI*2+.1,d=14+q*150*(.7+sorte(i,11)*.5),n=R(14*(1-q)+2);for(let v=0;v<n;v++){c.globalAlpha=(1-q)*(1-v/n);px(c,ax+cos(a)*(d-v*2),b+sin(a)*(d-v*2)*.8,2,1,i%3?'#dff3ff':'#ffe39a')}}c.globalAlpha=1}}
 // Fogueira.
 const fg=pronta('fogueira'),luz=c.createRadialGradient(FOGO[0],FOGO[1]-14,4,FOGO[0],FOGO[1]-14,80+forca*44);
 luz.addColorStop(0,bento?'rgba(120,190,255,'+.42*pisca+')':'rgba(255,170,70,'+.42*pisca*L(forca+.2)+')');luz.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=luz;c.fillRect(FOGO[0]-160,FOGO[1]-150,320,260);
 if(fg)c.drawImage(fg,0,0,72,30,FOGO[0]-36,FOGO[1]-13,72,30);
 fogo(c,t,forca,bento&&te>.95);
 if(fg)c.drawImage(fg,72,0,72,30,FOGO[0]-36,FOGO[1]-13,72,30);
 // O grupo: chega, para em volta do fogo e, se seguir viagem, sai andando.
 const vivo=desc?1-passo(te,1.75,2.1):bento?1-.5*passo(te,2.5,3.1):0,enche=desc?passo(te,.45,1.2):bento?passo(te,1.35,2.1):0;
 const cor=bento?['#6fb8ff','#e8f7ff']:['#ffbd5a','#fff0b0'];
 const gente=[...s.grupo];
 for(const p of gente){
  const x=p.x+(p.x<FOGO[0]?-190:190)*(1-chega)+(sai?te*te*150+te*190:0),anda=!quieto&&(chega<.985||sai&&te>.05),y=p.y;
  const vira=sai&&te>.05?!p.pet:p.flip;   // seguir em frente: todos para a direita
  if(p.pet){g.MXMeetingGround?.sombra(c,R(x),y+1,19,.45);c.save();c.translate(R(x),R(y-(p.id==='zefiro'?16+sin(t*4)*3:0)));c.scale(1.25,1.25);g.MXFamiliars?.camp(c,p.id,0,0,vira,anda,t*1000);c.restore();continue}
  heroi(c,{...p,flip:vira},t,x,y,anda,{fogo:acende,pisca,bento:bento&&te>.95,enche:quieto&&e&&!sai?1:enche,vivo:quieto?1:vivo,cor});
 }
 if(bento&&!quieto)gente.filter(p=>!p.pet).forEach((p,i)=>{const q=(te-.9)/.75;if(q>0&&q<1.75)fita(c,p.x,p.y-34,q,t,i*1.7)});
 // Fagulhas do fogo; penas de luz na bênção.
 const n=R(14+forca*16);
 for(let i=0;i<n;i++){const v=.16+sorte(i,12)*.16,q=(t*v+sorte(i,13))%1,x=FOGO[0]+(sorte(i,14)-.5)*26+sin(t*1.7+i*1.9)*(4+q*26),y=FOGO[1]-24-q*(120+forca*60);c.globalAlpha=(1-q)*(q<.08?q/.08:1);px(c,x,y,q<.4?2:1,q<.3?2:1,(bento?BENTO:QUENTE)[q<.3?4:q<.65?3:2])}
 if(bento&&!quieto)for(let i=0;i<22;i++){const ini=1+sorte(i,15)*.9,q=(te-ini)/1.9;if(q<=0||q>1)continue;const x=352+(sorte(i,16)-.5)*360+sin(q*7+i)*14,y=30+q*230;c.globalAlpha=min(1,sin(q*PI)*1.6);pena(c,x,y,q*9+i,'#a9d9ff','#ffffff')}
 // Vaga-lumes na relva.
 for(let i=0;i<9;i++){const b=sin(t*(.9+sorte(i,17))+i*2);if(b<0)continue;const x=(i%2?90+sorte(i,18)*150:470+sorte(i,18)*160)+sin(t*.6+i)*16,y=215+sorte(i,19)*70+sin(t*.9+i*2)*7;c.globalAlpha=b*.8;px(c,x,y,1,1,'#eaffb0');c.globalAlpha=b*.28;px(c,x-1,y,3,1,'#b8f27a');px(c,x,y-1,1,3,'#b8f27a')}
 c.globalAlpha=1;plano(c,'frente');
 // Entrada e saída no escuro.
 const escuro=max(quieto?0:1-passo(t,0,.45),e&&!quieto?passo(te*1000,s.dura-330,s.dura-20):0);
 if(escuro>0){c.globalAlpha=escuro;px(c,0,0,W,H,'#050814');c.globalAlpha=1}
}
function laco(){
 const s=cena;if(!s)return;
 if(!s.viva()){fechar();return}
 try{pintar(s.c,s,performance.now())}catch(erro){console.error('Templo:',erro);fechar();return}
 quadroId=requestAnimationFrame(laco);
}
/* grupo: [{id}], pet e pet2: ids dos mascotes, viva(): enquanto a tela for esta. */
function abrir(canvas,{grupo,pet,pet2,viva}){
 fechar();preparar();
 const lugar=grupo.length>1?[[290,257,true],[414,257,false]]:[[292,257,true]];
 const lista=grupo.slice(0,2).map((p,i)=>({id:p.id,x:lugar[i][0],y:lugar[i][1],flip:lugar[i][2],fase:i*430}));
 if(pet)lista.unshift(grupo.length>1?{id:pet,pet:true,x:236,y:247,flip:false}:{id:pet,pet:true,x:410,y:254,flip:true});
 if(pet2)lista.unshift(grupo.length>1?{id:pet2,pet:true,x:466,y:247,flip:true}:{id:pet2,pet:true,x:208,y:250,flip:false});
 lista.sort((a,b)=>a.y-b.y);
 cena={c:canvas.getContext('2d'),grupo:lista,viva,inicio:performance.now(),quieto:parado(),escolha:null,desde:0,dura:0};
 laco();
}
/* Começa a cena da escolha e devolve quanto ela dura, em ms. */
function escolher(tipo){
 const dura=!cena||cena.quieto?CURTA:DURA[tipo]||0;
 if(cena)Object.assign(cena,{escolha:tipo,desde:performance.now(),dura});
 return dura;
}
function fechar(){cancelAnimationFrame(quadroId);quadroId=0;cena=null}
g.MXTemplo=Object.freeze({abrir,escolher,fechar,preparar,DURA,W,H});
})(globalThis);
