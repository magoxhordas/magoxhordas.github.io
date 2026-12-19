// Os dez peixes do vale, cada um com corpo, nadadeira e cor próprios.
// Tudo é pintado numa grade de 40×26 pixels, virado para a direita. O nado sai
// da mesma grade: as colunas sobem e descem em onda, mais fortes perto da cauda.
(function(g){
 'use strict';
 const LARG=40,ALT=26,QUADROS=4;
 const {round:R,floor:F,sin,cos,PI,abs,max,min,hypot}=Math;
 const entre=(v,a,b)=>max(a,min(b,v));

 // Pincel: pinta numa grade de cores, sem depender de canvas.
 function pincel(){
   const m=new Array(LARG*ALT).fill(null);
   const p=(x,y,c)=>{x=R(x);y=R(y);if(x>=0&&y>=0&&x<LARG&&y<ALT)m[y*LARG+x]=c};
   const ler=(x,y)=>x<0||y<0||x>=LARG||y>=ALT?null:m[y*LARG+x];
   const poli=(pts,c)=>{
     const ys=pts.filter((_,i)=>i%2);
     for(let y=F(min(...ys));y<=Math.ceil(max(...ys));y++)for(let x=0;x<LARG;x++){
       let d=false;
       for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
         const xa=pts[i],ya=pts[i+1],xb=pts[j],yb=pts[j+1];
         if((ya>y+.01)!==(yb>y+.01)&&x<(xb-xa)*(y+.01-ya)/(yb-ya)+xa+.5)d=!d;
       }
       if(d)p(x,y,typeof c==='function'?c(x,y):c);
     }
   };
   const traco=(x,y,u,v,c)=>{const n=max(1,abs(u-x),abs(v-y));for(let i=0;i<=n;i++)p(x+(u-x)*i/n,y+(v-y)*i/n,c)};
   // Corpo por perfil: pontos [x, topo, base]; a luz vem de cima.
   const corpo=(perfil,tons,extra)=>{
     for(let i=1;i<perfil.length;i++){
       const [xa,ta,ba]=perfil[i-1],[xb,tb,bb]=perfil[i];
       for(let x=xa;x<=xb;x++){
         const k=(x-xa)/max(1,xb-xa),s=k*k*(3-2*k),t=R(ta+(tb-ta)*s),b=R(ba+(bb-ba)*s);
         for(let y=t;y<=b;y++){
           const v=(y-t+.5)/(b-t+1);
           let c=tons[v<.24?0:v<.5?1:v<.76?2:3];
           if(extra)c=extra(x,y,v,c)||c;
           p(x,y,c);
         }
       }
     }
   };
   const olho=(x,y,iris,pupila='#0b0d18')=>{p(x,y,iris);p(x+1,y,pupila);p(x,y+1,iris);p(x+1,y+1,pupila);p(x,y,'#ffffff')};
   return {m,p,ler,poli,traco,corpo,olho};
 }
 // Nadadeira raiada: a cor alterna a cada duas colunas.
 const raios=(a,b)=>(x,y)=>(x+F(y/2))%3?a:b;

 const PEIXES={
   truta:{onda:1.1,contorno:'#1c2417',pinta:a=>{
     a.poli([9,12,2,5,4,12,2,19,9,14],raios('#b5764a','#e0a468'));
     a.poli([17,7,21,2,25,4,25,8],raios('#8c6a3c','#c79552'));
     a.poli([12,8,13,5,15,8],'#c79552');
     a.poli([19,17,17,22,23,18],raios('#b5764a','#e0a468'));a.poli([12,16,11,19,15,16],'#c79552');
     a.corpo([[8,11,14],[14,8,17],[22,7,18],[30,8,17],[35,11,15],[36,12,14]],['#4d6b3a','#7d9350','#c9c98a','#f6edcf'],
       (x,y,v)=>v>.4&&v<.62&&x<31?(x%4===1?'#f2a0a8':'#df6f86'):null);
     for(const [x,y] of [[13,9],[16,9],[18,11],[20,8],[22,10],[24,8],[26,10],[28,9],[15,11],[25,12],[21,12]])a.p(x,y,'#26351f');
     a.traco(30,10,30,15,'#a8a868');a.traco(33,14,36,14,'#7a6238');
     a.poli([25,14,22,18,27,16],'#e0a468');a.olho(32,10,'#f7d774');
   }},
   carpa:{onda:.8,contorno:'#3a1a0a',pinta:a=>{
     a.poli([10,12,1,4,4,12,1,21,10,15],raios('#d8752a','#f6a63f'));
     a.poli([13,7,15,1,27,3,28,7],raios('#c8611f','#f09a35'));
     a.poli([17,19,15,24,22,20],raios('#d8752a','#f6a63f'));a.poli([12,17,9,21,15,18],'#f09a35');
     a.corpo([[9,11,15],[14,6,19],[21,4,21],[29,6,20],[35,11,17],[37,13,16]],['#c8731c','#eda02c','#ffcb52','#fff0b4'],
       (x,y,v)=>x<30&&v>.1&&v<.86?((x+(y%2)*2)%4===0?(v<.5?'#b25f16':'#e39a34'):null):null);
     a.traco(30,8,30,18,'#c8731c');a.p(36,17,'#f6a63f');a.p(36,18,'#f6a63f');a.p(34,18,'#f6a63f');a.p(34,19,'#f6a63f');
     a.poli([27,15,23,20,29,18],raios('#d8752a','#f6a63f'));a.olho(32,10,'#fff3c4');
   }},
   perca:{onda:1,contorno:'#18240f',pinta:a=>{
     a.poli([9,12,2,6,4,12,2,19,9,15],raios('#d8592c','#f48a45'));
     a.poli([13,7,14,2,16,5,18,1,20,4,22,1,24,4,26,2,28,7],raios('#56743a','#8eb04e'));
     a.poli([18,18,16,23,22,18],raios('#d8592c','#f48a45'));a.poli([12,16,10,20,15,17],'#f48a45');
     a.corpo([[8,11,15],[14,7,18],[22,6,19],[30,8,18],[35,11,16],[36,13,15]],['#4c6b2c','#86a53e','#d2d467','#fbf7cf'],
       (x,y,v)=>x>10&&x<30&&v<.72&&x%5<2?(v<.4?'#22361a':'#4f6f2d'):null);
     a.traco(31,9,31,17,'#6f8f36');a.poli([27,14,24,19,30,17],'#f48a45');
     a.traco(34,15,36,15,'#5f4a20');a.olho(32,10,'#ffb03b');
   }},
   enguia:{onda:2.6,comprida:true,contorno:'#081127',pinta:a=>{
     a.poli([7,12,1,9,2,12,1,16,7,14],raios('#1f5fb0','#4fb4ee'));
     a.corpo([[5,12,14],[10,9,16],[28,9,16],[34,9,16],[37,11,15],[38,12,14]],['#15306e','#2355a8','#3a86d8','#a8e4ff']);
     for(let x=9;x<32;x++){a.p(x,8,x%2?'#4fb4ee':'#1f5fb0');if(x%3)a.p(x,17,'#4fb4ee')}
     for(let x=9;x<31;x+=6){a.p(x,12,'#fff27a');a.p(x+1,11,'#fff27a');a.p(x+2,12,'#fff27a');a.p(x+3,13,'#ffd028');a.p(x+1,12,'#ffffff')}
     a.traco(34,14,38,14,'#0d1f4c');a.p(33,13,'#15306e');a.olho(34,10,'#fff27a');
   },solto:(a,q)=>{
     for(const [x,y,k] of [[7,4,0],[17,21,1],[25,4,2],[31,21,3]]){
       if(k===(q+3)%4)continue;
       a.p(x,y,'#fff27a');a.p(x+1,y+1,'#ffffff');a.p(x,y+2,'#fff27a');a.p(x+1,y+3,'#ffd028');
     }
   }},
   bagre:{onda:1.2,contorno:'#0b0918',pinta:a=>{
     a.poli([9,12,2,6,5,13,2,20,9,16],raios('#3b3168','#5a4c93'));
     a.poli([17,8,18,2,23,7],raios('#3b3168','#5a4c93'));a.poli([9,10,10,7,13,9],'#5a4c93');
     a.poli([17,18,14,22,24,19],raios('#3b3168','#5a4c93'));
     a.corpo([[8,12,16],[13,9,18],[21,7,19],[29,7,20],[33,10,19],[35,13,17]],['#231d45','#362d66','#54478c','#b3a7d8'],
       (x,y,v)=>v<.6&&(x*7+y*5)%11===0?'#6d5fae':null);
     a.traco(28,17,35,17,'#15112e');a.traco(29,18,34,18,'#8a7dbb');
     // Bigodes: dois para a frente, dois caídos.
     a.traco(34,13,37,11,'#b3a7d8');a.traco(37,11,38,8,'#b3a7d8');a.traco(34,18,37,20,'#b3a7d8');a.traco(37,20,38,22,'#b3a7d8');
     a.traco(31,20,30,24,'#8a7dbb');a.traco(33,19,34,23,'#b3a7d8');
     a.poli([24,16,19,21,27,18],'#5a4c93');a.olho(29,10,'#9df5d0');
   }},
   lampreia:{onda:2.6,comprida:true,contorno:'#1d0f12',pinta:a=>{
     a.poli([8,12,1,9,2,13,1,17,8,15],raios('#7d4a3c','#a66a50'));
     a.poli([11,9,15,5,22,9],raios('#7d4a3c','#a66a50'));
     a.corpo([[5,12,14],[11,9,16],[27,8,17],[34,7,18]],['#5d3430','#8a5346','#b77f64','#ecc9a0'],
       (x,y,v)=>v<.5&&(x*5+y*3)%9===0?'#48262a':null);
     for(let i=0;i<5;i++){a.p(22+i*2,13,'#2a1216');a.p(22+i*2,12,'#5d3430')}
     // Boca redonda com duas voltas de dentes.
     for(let y=-6;y<=6;y++)for(let x=-3;x<=3;x++){
       const d=hypot(x/3.2,y/6.2);if(d>1)continue;
       a.p(35+x,12.5+y,d>.74?'#c98a6c':d>.5?((y+x)%2?'#fff4dc':'#8e2436'):d>.24?'#8e2436':'#2a0a14');
     }
     a.olho(29,9,'#ffd98a');
   }},
   lanterna:{onda:.9,contorno:'#0a0a1c',pinta:a=>{
     a.poli([10,13,2,7,5,14,2,21,10,17],raios('#3a2c6a','#6a51a8'));
     a.poli([14,8,17,3,22,6],raios('#3a2c6a','#6a51a8'));a.poli([15,21,13,25,21,22],'#6a51a8');
     a.corpo([[9,13,17],[14,8,21],[22,5,23],[30,7,23],[35,12,21]],['#241b48','#392c6c','#54439a','#8877c8'],
       (x,y,v)=>(x*3+y*7)%13===0&&x<28?'#7c6bd0':null);
     // Bocarra aberta, com dentes em cima e embaixo.
     a.poli([25,15,36,12,38,14,36,21,26,20],'#140a1e');
     for(let i=0;i<5;i++){a.p(27+i*2,15,'#eafff0');a.p(27+i*2,i%2?16:15,'#eafff0');a.p(28+i*2,19,'#eafff0');a.p(28+i*2,i%2?18:19,'#eafff0')}
     a.traco(25,21,36,22,'#54439a');a.poli([20,14,15,18,22,19],'#6a51a8');
     a.traco(27,6,30,1,'#54439a');a.traco(30,1,35,2,'#54439a');a.traco(35,2,36,4,'#54439a');
     a.olho(28,9,'#c9ffe9');
   },solto:(a,q)=>{
     const b=q%2;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(abs(x)+abs(y)<=2)a.p(36+x,7+y,abs(x)+abs(y)<1?'#ffffff':abs(x)+abs(y)<2?'#fff6a6':b?'#ffd44a':'#f2a52c');
   }},
   fantasma:{onda:1.8,claro:true,contorno:'#3f7fae',pinta:a=>{
     a.poli([13,11,3,3,6,9,1,10,6,13,1,17,7,16,4,23,14,15],(x,y)=>x<5?'#6fb9dc':(y+F(x/4))%3?'#8ad4ee':'#c9f4ff');
     a.poli([16,8,14,2,21,4,26,7],raios('#8ad4ee','#c9f4ff'));
     a.poli([17,18,12,24,20,21,25,18],raios('#8ad4ee','#c9f4ff'));
     a.corpo([[11,11,15],[17,8,18],[25,6,19],[32,8,18],[36,12,15]],['#7cc6e6','#b4ecfb','#e6fdff','#ffffff'],
       (x,y,v)=>x<26&&x%4===0&&v>.2&&v<.82?'#6fb9dc':null);
     // Olho vazio e boca triste.
     a.poli([30,9,34,9,34,13,30,13],'#17375a');a.p(30,9,'#b4ecfb');a.p(33,12,'#7ff0ff');a.p(32,11,'#7ff0ff');
     a.traco(32,16,35,15,'#4d93bd');a.p(31,17,'#4d93bd');
   }},
   dragao:{onda:1.2,contorno:'#2c0708',pinta:a=>{
     a.poli([10,12,1,2,4,9,0,13,4,16,1,23,10,15],(x,y)=>x<4?'#ffe27a':x<7?'#ff9a30':'#e0431f');
     a.poli([12,8,12,1,16,5,18,0,21,5,24,1,26,6,29,4,30,8],(x,y)=>y<3?'#ffc94a':y<5?'#f2702a':'#b32a1c');
     a.poli([16,18,12,23.6,19,21,20,24,25,19],(x,y)=>y>21?'#ffc94a':'#e0431f');
     a.corpo([[9,11,15],[15,7,18],[23,6,20],[30,7,19],[35,10,17],[38,12,16]],['#8c1a1c','#cc3320','#f0652c','#ffd27a'],
       (x,y,v)=>x<29&&v<.74&&(x+(y%2)*2)%4===0?(v<.4?'#6b1016':'#a82419'):null);
     a.traco(30,7,27,2,'#f7e2b0');a.traco(31,7,29,2,'#d8ac6a');a.p(27,1,'#fff6d8');
     a.traco(33,15,38,15,'#4c0d10');a.p(35,16,'#fff6e0');a.p(37,16,'#fff6e0');a.p(36,14,'#fff6e0');
     a.traco(35,17,38,20,'#ffc94a');a.poli([26,14,21,21,29,17],(x,y)=>(x+y)%2?'#ff9a30':'#ffc94a');a.olho(32,9,'#fff27a');
   }},
   celestial:{onda:1.5,contorno:'#14123e',pinta:a=>{
     a.poli([12,12,2,1,6,9,0,8,5,13,0,18,6,17,2,23,12,15],(x,y)=>x<4?'#fff3b8':x<8?'#f5c95a':'#8f7be8');
     a.poli([14,8,13,1,19,3,27,0,28,6],(x,y)=>y<2?'#fff3b8':y<4?'#f5c95a':'#8f7be8');
     a.poli([16,18,13,23,20,21,26,23,27,18],(x,y)=>y>21?'#fff3b8':'#8f7be8');
     a.corpo([[10,11,15],[16,7,18],[24,5,20],[31,7,18],[36,11,15],[37,12,14]],['#2c2a86','#4a56c8','#86a8ff','#f0f6ff'],
       (x,y,v)=>v>.44&&v<.56&&x<30?'#f5c95a':null);
     // Uma constelação no flanco.
     for(const [x,y] of [[14,10],[18,9],[21,11],[25,8],[27,11]]){a.p(x,y,'#ffffff')}
     for(const [x,y] of [[16,10],[19,10],[23,9],[26,9]])a.p(x,y,'#a9c4ff');
     a.p(22,15,'#f5c95a');a.p(17,14,'#f5c95a');
     a.traco(34,5,34,9,'#f5c95a');a.traco(32,7,36,7,'#f5c95a');a.p(34,7,'#ffffff');
     a.poli([27,14,22,21,30,17],(x,y)=>(x+y)%2?'#f5c95a':'#fff3b8');a.olho(32,10,'#fff3b8');
   },solto:(a,q)=>{
     for(const [x,y,k] of [[9,3,0],[4,21,2],[36,20,1],[31,2,3]])if(k!==q){a.p(x,y,'#ffffff');if(k===(q+1)%4)for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])a.p(x+u,y+v,'#f5c95a')}
   }}
 };
 const IDS=Object.keys(PEIXES);
 const grades={},telas={},marcas={};

 // Devolve a grade pronta (cores por pixel) de um quadro do nado.
 function grade(id,quadro=0){
   const d=PEIXES[id];if(!d)return null;
   const q=((quadro%QUADROS)+QUADROS)%QUADROS,chave=id+q;
   if(grades[chave])return grades[chave];
   const a=pincel();d.pinta(a);
   const b=pincel(),fase=q/QUADROS*2*PI;
   for(let x=0;x<LARG;x++){
     const cauda=d.comprida?.35+.65*(1-x/LARG):Math.pow(1-x/LARG,1.4);
     const dy=R(sin(fase+x*(d.comprida?.26:.16))*d.onda*cauda);
     for(let y=0;y<ALT;y++){const c=a.ler(x,y);if(c)b.p(x,y+dy,c)}
   }
   // Contorno por fora, uma vez só, depois da onda.
   const fora=[];
   for(let y=0;y<ALT;y++)for(let x=0;x<LARG;x++)
     if(!b.ler(x,y)&&(b.ler(x-1,y)||b.ler(x+1,y)||b.ler(x,y-1)||b.ler(x,y+1)))fora.push([x,y]);
   for(const [x,y] of fora)b.p(x,y,d.contorno);
   d.solto?.(b,q);
   return grades[chave]=b.m;
 }
 // Canvas de um quadro. `sombra` troca todas as cores por uma só (peixe ainda não pescado).
 function tela(id,quadro=0,sombra=''){
   const q=((quadro%QUADROS)+QUADROS)%QUADROS,chave=id+q+sombra;
   if(telas[chave])return telas[chave];
   const m=grade(id,q);if(!m)return null;
   const cv=document.createElement('canvas');cv.width=LARG;cv.height=ALT;
   const c=cv.getContext('2d');
   for(let i=0;i<m.length;i++)if(m[i]){c.fillStyle=sombra||m[i];c.fillRect(i%LARG,F(i/LARG),1,1)}
   return telas[chave]=cv;
 }
 // (x,y) é o centro do peixe. `vira` olha para a esquerda; `giro` em radianos.
 function desenhar(c,id,x,y,{escala=1,vira=false,quadro=0,sombra='',giro=0}={}){
   const im=tela(id,quadro,sombra);if(!im)return false;
   const s=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;
   c.save();c.translate(R(x),R(y));if(giro)c.rotate(giro);if(vira)c.scale(-1,1);
   c.drawImage(im,-LARG/2*escala,-ALT/2*escala,LARG*escala,ALT*escala);
   c.restore();c.imageSmoothingEnabled=s;
   return true;
 }
 // SVG para as telas em HTML: um caminho por cor, nítido em qualquer tamanho.
 function marca(id,sombra){
   const chave=id+(sombra||'');if(marcas[chave])return marcas[chave];
   const m=grade(id,0),cores={};
   for(let y=0;y<ALT;y++)for(let x=0;x<LARG;){
     const c=m[y*LARG+x];let n=1;
     while(x+n<LARG&&m[y*LARG+x+n]===c)n++;
     if(c){const k=sombra||c;cores[k]=(cores[k]||'')+'M'+x+' '+y+'h'+n+'v1h-'+n+'z'}
     x+=n;
   }
   return marcas[chave]=Object.entries(cores).map(([c,d])=>'<path fill="'+c+'" d="'+d+'"/>').join('');
 }
 // Quadrado: serve nos mesmos lugares dos ícones de item. Larga: usa a proporção do peixe.
 function html(id,{largura=LARG,quadrado=false,sombra='',classe=''}={}){
   if(!PEIXES[id])return '';
   const alt=quadrado?largura:R(largura*ALT/LARG*100)/100,vb=quadrado?'0 '+(ALT-LARG)/2+' '+LARG+' '+LARG:'0 0 '+LARG+' '+ALT;
   return '<svg class="fish-art '+classe+'" aria-hidden="true" width="'+largura+'" height="'+alt+'" viewBox="'+vb+'"'+(largura>=LARG?' shape-rendering="crispEdges"':'')+'>'+marca(id,sombra)+'</svg>';
 }
 g.CampFishArt={LARG,ALT,QUADROS,IDS,grade,tela,desenhar,html,tem:id=>!!PEIXES[id]};
})(globalThis);
