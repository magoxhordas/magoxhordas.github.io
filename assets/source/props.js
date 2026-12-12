// Original 32-pixel architectural miniatures. Baseline 30, center 16.
(function(g){
const ink='#0d0e19',deep='#222131',shade='#39384c',stone='#58556b',rim='#958e98',gold='#c38a4e';
function atlas(){
 const a=document.createElement('canvas');a.width=32*12;a.height=32;
 const c=a.getContext('2d'),rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function brick(x,y,w,h){
   rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,shade);rect(x+1,y+1,w-3,h-3,stone);
   rect(x+2,y+1,w-4,1,rim);rect(x+w-5,y+2,4,h-3,deep);
 }
 function gem(x,y,r,base,light){
   for(let i=-r;i<=r;i++){const n=Math.floor((r-Math.abs(i))*.61);
     rect(x-n-1,y+i,n*2+3,1,ink);rect(x-n,y+i,n*2+1,1,base);rect(x-n,y+i,n+1,1,light)}
   rect(x-1,y-r+2,1,r-1,'#fff8dc')
 }
 function candles(x,y){
   for(let i=0;i<3;i++){const xx=x+i*3,yy=y-[4,7,3][i];rect(xx-1,yy-1,4,y-yy+2,ink);rect(xx,yy,2,y-yy,'#ab7046');rect(xx,yy,1,3,'#ffe0a3');rect(xx,yy-3,1,3,'#ff8135');rect(xx,yy-2,2,1,'#fff490')}
 }
 for(let n=0;n<12;n++){
   c.save();c.translate(n*32,0);
   if(n===0){
     brick(6,25,20,5);brick(8,20,16,6);brick(10,8,12,13);brick(8,6,16,5);brick(12,3,8,4);
     rect(11,11,9,9,deep);rect(12,12,7,6,ink);rect(15,10,1,10,gold);rect(13,14,5,1,gold);
     rect(9,22,11,1,ink);rect(17,23,5,1,shade);candles(19,29);candles(3,26);
   }else if(n===1){
     brick(7,25,18,5);brick(10,21,12,5);brick(12,13,8,9);
     rect(12,15,8,1,gold);rect(14,16,2,5,ink);
     for(let i=0;i<7;i++){rect(8+i,7+i,16-i*2,1,ink);rect(9+i,7+i,14-i*2,1,i%3?'#8d4d31':gold)}
     rect(7,6,18,2,ink);rect(8,6,16,1,'#ffe298');rect(9,7,14,1,'#ff7637');
   }else if(n===2){
     for(let i=0;i<8;i++){
       const x=[14,9,20,5,17,23,8,13][i],y=[4,9,6,14,13,18,19,16][i];
       gem(x,y+5,Math.floor((24-y)/2)+2,i%2?'#406991':'#24417b',i%2?'#a1e7eb':'#55a9d2');
     }
     brick(6,26,20,4);
   }else if(n===3){
     for(let i=0;i<7;i++){
       rect(10+i*2,11-i%3,2,17,ink);rect(10+i*2,14,1,12,i%2?'#763d30':'#4d2931');
       rect(10+i*2,22,2,1,'#f65a30');
     }
     gem(15,12,10,'#9f2517','#ff682c');gem(23,19,7,'#9d2932','#ff953d');gem(7,21,6,'#983338','#d85a32');
   }else if(n===4){
     for(let i=0;i<6;i++){
       const x=[9,15,21,25,4,12][i],y=[10,4,9,17,18,15][i];
       rect(x-1,y,4,28-y,ink);rect(x,y,2,26-y,'#6f5760');
       rect(x-4,y-1,10,4,ink);rect(x-3,y-2,8,4,'#304742');rect(x-2,y-3,6,4,'#407659');rect(x-1,y-3,3,1,'#88f4b4');rect(x+2,y-1,1,1,'#adffc1');
     }
     rect(6,26,18,2,'#19352d');rect(9,27,5,1,'#4a7756');
   }else if(n===5){
     brick(4,25,24,5);brick(7,22,18,4);brick(9,14,14,9);brick(7,12,18,4);
     gem(16,7,6,'#b56229','#ffdc6b');rect(12,18,8,1,gold);rect(15,17,2,4,gold);
   }else if(n===6){
     // Crypt. A cracked funerary stele.
     brick(4,25,24,5);brick(6,21,20,5);brick(8,8,16,14);brick(6,5,20,5);
     rect(10,10,12,10,deep);rect(12,11,8,6,rim);rect(14,17,4,2,rim);
     rect(13,13,2,2,ink);rect(17,13,2,2,ink);rect(15,16,2,1,shade);
     rect(9,23,13,1,gold);candles(2,29);
   }else if(n===7){
     // Grove. A hollow stump with shelf mushrooms.
     for(let i=0;i<5;i++){
       const x=6+i*4,y=[12,7,9,8,11][i];
       rect(x-1,y,6,29-y,ink);rect(x,y+1,4,27-y,'#433047');
       rect(x,y+1,3,2,'#946957');rect(x,y+5,1,11,'#755050');
     }
     for(const [x,y] of [[6,17],[10,13],[18,19],[23,14],[20,23]]){
       rect(x-4,y,9,3,ink);rect(x-3,y-1,7,3,'#387962');rect(x-1,y-2,4,1,'#88ebb1');
     }
     rect(5,27,20,2,'#19352d');rect(8,26,5,2,'#48794e');
   }else if(n===8){
     // Keep. A cornice overtaken by ice.
     brick(4,25,24,5);brick(7,22,18,4);brick(9,7,14,16);brick(6,5,20,6);
     rect(8,5,16,3,'#9bd6ec');rect(11,4,8,2,'#ddffff');rect(22,6,2,8,'#84c6de');
     gem(15,16,4,'#245691','#8eeaff');gem(7,23,4,'#346ba7','#c3ecf7');gem(24,24,3,'#277ca4','#b7fafa');
   }else if(n===9){
     // Desert. A sun-carved obelisk, distinct from the floating oath crystal.
     rect(4,25,24,5,ink);rect(5,26,22,3,'#8e4637');rect(6,26,16,1,'#ffb968');
     rect(9,9,14,17,ink);rect(10,9,12,16,'#7d3e36');rect(11,9,7,16,'#c57c48');
     for(let i=0;i<7;i++){rect(15-i,i+3,2*i+2,1,ink);rect(16-i,i+3,i*2,1,'#e5a45d')}
     rect(10,11,12,2,'#482538');rect(11,11,9,1,'#ffda81');rect(13,17,6,2,ink);rect(15,15,2,8,ink);
     rect(16,16,1,6,'#ed9c4c');rect(8,23,16,2,ink);
   }else if(n===10){
     // Desert. Curved fossil ribs emerging from sand.
     for(let i=0;i<4;i++){
       const x=4+i*6,y=[12,7,9,15][i];
       rect(x-1,y+6,5,22-y,ink);rect(x,y+5,3,21-y,'#b9754e');
       rect(x,y+6,1,20-y,'#ffe09b');
       for(let j=0;j<6;j++){
         const u=x+Math.floor(j*j*.14);
         rect(u-1,y+5-j,5,1,ink);rect(u,y+5-j,2,1,j>3?'#e3aa6e':'#ffdd95');
       }
     }
     rect(2,26,27,3,'#532c31');rect(4,26,13,1,'#ec9754');rect(21,25,6,2,'#af6343');
   }else{
     for(let i=0;i<4;i++){
       const y=[12,5,8,16][i],x=4+i*6;
       rect(x-1,y,8,29-y,ink);rect(x,y+1,6,26-y,'#401f32');rect(x,y+2,3,23-y,'#673140');
       rect(x,y+1,6,2,'#a84a39');rect(x+4,y+4,1,18-y/2,'#ff5d23');
     }
     gem(15,17,6,'#9f2517','#ff8232');rect(5,25,20,1,'#f85729');
   }
   c.restore();
 }
 return a;
}
g.MXProps=atlas;
})(globalThis);
