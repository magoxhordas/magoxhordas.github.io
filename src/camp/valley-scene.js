/* O que tem altura no vale: construções, árvores, pedras, portal e fogo.
   O chão (assets/source/camp.js) é uma pintura só; estas peças entram na mesma fila de
   profundidade do herói e dos moradores, então dá para passar por trás de tudo. As posições
   vêm de CampValley.objetos, as mesmas da colisão. */
(function(g){
 'use strict';
 const {round:R,sin,cos,PI,min,max,abs,floor}=Math;
 const V=g.CampValley,folha=new Image();folha.src='assets/camp/casas.png';
 const arvores=new Set(['pinheiro','ambar','verde']);
 // Peças do pincel original; os objetos miúdos (postes, bancos, bigorna) ficam em village-art.js.
 const pintadas=new Set([...arvores,'rocha','cristal','toco','portal']);
 const quadro=(casa,x,y)=>{const [,,w,h,ax,ay]=CampCasas[casa];return [x-2*ax,y-2*ay,2*w,2*h]};
 // Linha em que a peça encosta no chão: abaixo dela o herói passa na frente.
 function fundo(o){
   const b=V.BASES[o.nome];
   return Array.isArray(b)?o.y+b[1]+b[3]-10:o.y+b.y-8;
 }
 const cena=V.objetos.filter(o=>o.casa||pintadas.has(o.nome)).map(o=>{
   if(o.casa)return {...o,alto:true,caixa:quadro(o.nome,o.x,o.y),y0:fundo(o),abre:0,alfa:1,vao:o.x+(V.portas[o.nome]||0)};
   return {...o,alto:arvores.has(o.nome)||o.nome==='portal',y0:fundo(o),alfa:1};
 });
 function medir(o){
   if(o.caixa)return o.caixa;
   const p=MXCampArt.peca(o.nome,o.v);
   return o.caixa=[o.x-2*p.x,o.y-2*p.y,2*p.w,2*p.h];
 }
 function casa(c,o,x,y){
   const [sx,sy,w,h]=CampCasas[o.nome],b=o.caixa;
   if(folha.naturalWidth)c.drawImage(folha,sx,sy,w,h,b[0]-x,b[1]-y,2*w,2*h);
   const i=min(2,floor(o.abre*3.2)-1);
   if(i<0||!folha.naturalWidth)return;
   const [px,py,pw,ph,ax,ay]=CampCasas['porta_'+o.nome];
   c.drawImage(folha,px+i*(pw+1),py,pw,ph,o.x-2*ax-x,o.y-2*ay-y,2*pw,2*ph);
 }
 function peca(c,o){
   const b=medir(o),p=MXCampArt.peca(o.nome,o.v);
   c.drawImage(p.tela,b[0],b[1],b[2],b[3]);
 }
 // O vórtice gira dentro do arco, em pixels da mesma grade do desenho.
 function vortice(c,o,t){
   const x=o.x,y=o.y-48;
   for(let i=0;i<3;i++)for(let j=0;j<14;j++){
     const a=t*2.55+i*PI*2/3-j*.13,r=17-j*.65;
     c.fillStyle=j<3?'#cbfbff':j<8?'#5ccffe':'#477bc6';
     c.fillRect(x+2*R(cos(a)*r),y+2*R(sin(a)*r*1.21),4,4);
   }
 }
 /* Fila de profundidade em coordenadas do mundo. `S` é o herói: as portas abrem quando ele
    chega e o que é alto fica translúcido quando o esconde. */
 let antes=0;
 function camadas(c,t,S,quieto){
   const dt=min(.1,max(0,t-antes))||0,lista=[];antes=t;
   const L=S.camX-8,T=S.camY-8,W=c.canvas.width+16,H=c.canvas.height+16;
   for(const o of cena){
     const b=medir(o);
     if(o.casa){
       const perto=abs(S.x-o.vao)<58&&S.y>o.y-14&&S.y<o.y+66;
       o.abre=quieto?+perto:max(0,min(1,o.abre+(perto?dt*4.5:-dt*3)));
     }
     if(o.alto){
       const some=S.y<o.y0&&S.y>b[1]+34&&S.x>b[0]+14&&S.x<b[0]+b[2]-14;
       o.alfa=quieto?(some?.5:1):o.alfa+((some?.5:1)-o.alfa)*min(1,dt*9);
     }
     if(b[0]>L+W||b[0]+b[2]<L||b[1]>T+H||b[1]+b[3]<T)continue;
     lista.push({y:o.y0,draw(){
       c.globalAlpha=o.alfa>.98?1:o.alfa;
       if(o.casa){casa(c,o,0,0);g.MXCampUI?.insignia(c,o.nome,o.x,o.y,quieto?0:t)}
       else{peca(c,o);if(o.nome==='portal')vortice(c,o,quieto?0:t)}
       c.globalAlpha=1;
     }});
   }
   if(!quieto)lista.push({y:552,draw(){c.save();c.scale(2,2);MXLife.fogo(c,t);c.restore()}});
   return lista;
 }
 // Retrato do vale inteiro, na metade do tamanho, para o mapa e as telas de viagem.
 let retrato=null;
 function vista(){
   if(retrato?.pronto)return retrato.tela;
   const chao=MXCampArt.build(),tela=document.createElement('canvas');
   tela.width=chao.width;tela.height=chao.height;
   const c=tela.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(chao,0,0);c.scale(.5,.5);
   for(const o of [...cena].sort((a,b)=>a.y0-b.y0)){
     medir(o);if(o.casa)casa(c,{...o,abre:0},0,0);else peca(c,o);
   }
   retrato={tela,pronto:folha.naturalWidth>0};
   return tela;
 }
 g.CampValleyScene={camadas,vista,cena,fundo,folha};
})(globalThis);
