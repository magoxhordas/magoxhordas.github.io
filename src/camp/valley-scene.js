/* O que tem altura no vale: construções, portal, fogo, lâmpadas, árvores, pedras e plantas.
   O chão (assets/source/camp.js) é uma pintura só; estas peças entram na mesma fila de
   profundidade do herói e dos moradores, então dá para passar por trás de tudo. As posições
   vêm de CampValley, as mesmas da colisão, e os desenhos de casas.png e objetos.png. */
(function(g){
 'use strict';
 const {min,max,abs,floor}=Math;
 const V=g.CampValley,folha=new Image(),objetos=new Image();
 folha.src='assets/camp/casas.png';objetos.src='assets/camp/objetos.png';
 /* Desenha a peça com o pé em (x, y). `q` é o quadro e `e` o tamanho do pixel da arte. */
 function sprite(c,nome,x,y,q=0,e=2){
   if(!objetos.naturalWidth)return;
   const [sx,sy,w,h,ax,ay,n]=CampObjetos[nome];
   c.drawImage(objetos,sx+(q%n)*(w+1),sy,w,h,x-e*ax,y-e*ay,e*w,e*h);
 }
 const nomeDe=o=>{
   const {nome,v}=o;
   if(nome==='poste')return ['poste','poste_e','poste_duplo'][v];
   if(nome==='rocha')return v<24?'rocha0':v<29?'rocha1':'rocha2';
   return CampObjetos[nome]?nome:nome+v;
 };
 // Peças montadas: o que vai por cima da base, com o deslocamento em unidades de mundo.
 const VORTICE=-16,CHAMA=-16;
 const arvores=new Set(['pinheiro','ambar','verde']),grandes=new Set([...arvores,'portal','fogueira','rocha','cristal','toco']);
 const quadro=(a,x,y)=>{const [,,w,h,ax,ay]=a;return [x-2*ax,y-2*ay,2*w,2*h]};
 // Linha em que a peça encosta no chão: abaixo dela o herói passa na frente.
 function fundo(o){
   const b=V.BASES[o.nome];
   return Array.isArray(b)?o.y+b[1]+b[3]-10:o.y+b.y-8;
 }
 const cena=V.objetos.filter(o=>o.casa||grandes.has(o.nome)).map(o=>{
   if(o.casa)return {...o,alto:true,caixa:quadro(CampCasas[o.nome],o.x,o.y),y0:fundo(o),abre:0,alfa:1,vao:o.x+(V.portas[o.nome]||0)};
   const nome=nomeDe(o);
   return {...o,peca:nome,caixa:quadro(CampObjetos[nome],o.x,o.y),alto:arvores.has(o.nome)||o.nome==='portal',y0:fundo(o),alfa:1};
 });
 const solta=(peca,x,y,y0,mais)=>cena.push({nome:peca,peca,x,y,v:0,y0,alfa:1,caixa:quadro(CampObjetos[peca],x,y),...mais});
 // Plantas balançam em três quadros; tabuado, píer e barco ficam por baixo de todo mundo.
 for(const f of V.flora)solta(f.nome,f.x,f.y,f.y-6,{vento:true});
 for(const y of V.bridges){
   const x=V.ponte(y);
   solta('ponte',x,y,-1e6);solta('corrimao',x,y-42,y-46);solta('corrimao',x,y+50,y+40);
   // Uma lamparina em cada ponta, em cantos opostos.
   solta('lamparina',x+92,y-84,y-45.9);solta('lamparina',x-92,y+8,y+40.1);
 }
 solta('pier',V.pier.x,V.pier.y,-1e6);solta('barco',V.pier.x+136,V.pier.y+78,-1e5,{boia:true});solta('lamparina',V.pier.x+V.pier.w+2,V.pier.y+4,V.pier.y+3);
 // Onde brilha cada lamparina, para a camada de luz.
 const lamparinas=cena.filter(o=>o.peca==='lamparina').map(o=>[o.x,o.y-14]);
 function casa(c,o){
   const [sx,sy,w,h]=CampCasas[o.nome],b=o.caixa;
   if(folha.naturalWidth)c.drawImage(folha,sx,sy,w,h,b[0],b[1],2*w,2*h);
   const i=min(2,floor(o.abre*3.2)-1);
   if(i<0||!folha.naturalWidth)return;
   const [px,py,pw,ph,ax,ay]=CampCasas['porta_'+o.nome];
   c.drawImage(folha,px+i*(pw+1),py,pw,ph,o.x-2*ax,o.y-2*ay,2*pw,2*ph);
 }
 // O retrato do vale sai sem a chama: quem o mostra acende o fogo por cima (MXLife.fogo).
 const SEM_FOGO=-1;
 function peca(c,o,t){
   const q=o.vento&&t>0?[0,1,0,2][floor(t*1.7+o.x*.013)&3]:0;
   sprite(c,o.peca,o.x,o.y+(o.boia?2*floor(1.5+Math.sin(t*1.3)):0),q);
   if(o.nome==='portal')sprite(c,'vortice',o.x,o.y+VORTICE,floor(max(0,t)*7));
   if(o.nome==='fogueira'&&t!==SEM_FOGO){sprite(c,'chama',o.x,o.y+CHAMA,floor(t*9));sprite(c,'fogueira_frente',o.x,o.y)}
 }
 /* Fila de profundidade em coordenadas do mundo. `S` é o herói: as portas abrem quando ele
    chega e o que é alto fica translúcido quando o esconde. */
 let antes=0;
 function camadas(c,t,S,quieto){
   const dt=min(.1,max(0,t-antes))||0,lista=[],hora=quieto?0:t;antes=t;
   const L=S.camX-8,T=S.camY-8,W=c.canvas.width+16,H=c.canvas.height+16;
   for(const o of cena){
     const b=o.caixa;
     if(o.casa){
       const perto=abs(S.x-o.vao)<58&&S.y>o.y-14&&S.y<o.y+66;
       o.abre=quieto?+perto:max(0,min(1,o.abre+(perto?dt*4.5:-dt*3)));
     }
     if(o.alto){
       const some=S.y<o.y0&&S.y>b[1]+34&&S.x>b[0]+14&&S.x<b[0]+b[2]-14;
       o.alfa=quieto?(some?.5:1):o.alfa+((some?.5:1)-o.alfa)*min(1,dt*9);
     }
     // a chama sobe acima da roda de pedras
     if(b[0]>L+W||b[0]+b[2]<L||b[1]-(o.nome==='fogueira'?70:0)>T+H||b[1]+b[3]<T)continue;
     lista.push({y:o.y0,draw(){
       c.globalAlpha=o.alfa>.98?1:o.alfa;
       if(o.casa){casa(c,o);g.MXCampUI?.insignia(c,o.nome,o.x,o.y,hora)}
       else peca(c,o,hora);
       c.globalAlpha=1;
     }});
   }
   return lista;
 }
 // Retrato do vale inteiro, na metade do tamanho, para o mapa e as telas de viagem.
 let retrato=null;
 function vista(){
   const pronto=folha.naturalWidth>0&&objetos.naturalWidth>0;
   if(retrato&&retrato.pronto===pronto)return retrato.tela;
   const chao=MXCampArt.build(),tela=document.createElement('canvas');
   tela.width=chao.width;tela.height=chao.height;
   const c=tela.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(chao,0,0);c.scale(.5,.5);
   const miudos=V.objetos.filter(o=>!o.casa&&!grandes.has(o.nome)&&CampObjetos[nomeDe(o)]).map(o=>({y0:fundo(o),draw(){
     sprite(c,nomeDe(o),o.x,o.y);
     if(o.nome==='boneco')sprite(c,'boneco_corpo',o.x,o.y-20);
     if(o.nome==='pedestal')sprite(c,'pedraviva',o.x,o.y-44);
     if(o.nome==='caldeirao')sprite(c,'panela',o.x,o.y-40);
   }}));
   for(const o of [...cena.map(o=>({y0:o.y0,draw:()=>o.casa?casa(c,{...o,abre:0}):peca(c,o,SEM_FOGO)})),...miudos].sort((a,b)=>a.y0-b.y0))o.draw();
   retrato={tela,pronto};
   return tela;
 }
 g.CampValleyScene={camadas,vista,cena,fundo,folha,objetos,sprite,nomeDe,lamparinas};
})(globalThis);
