// Grade de circulação derivada da sola do herói. Portais, muros e o píer
// usam a mesma geometria para caminhada manual e para trajetos automáticos.
(function(g){
 'use strict';
 function create(free,size){
   const step=12;
   let grid,links,cols,rows,tag;
   function prepare(){
     const [w,h]=size();
     if(tag===w+'x'+h)return;
     tag=w+'x'+h;cols=Math.ceil(w/step);rows=Math.ceil(h/step);
     grid=new Uint8Array(cols*rows);
     for(let i=0;i<grid.length;i++)grid[i]=+free(i%cols*step,Math.floor(i/cols)*step);
     links=new Uint8Array(grid.length);
     for(let i=0;i<grid.length;i++)if(grid[i]){
       if(i%cols&&grid[i-1]&&clear(point(i),point(i-1))){links[i]|=1;links[i-1]|=2}
       if(grid[i-cols]&&clear(point(i),point(i-cols))){links[i]|=4;links[i-cols]|=8}
     }
   }
   // Um troféu novo muda o chão: a grade é refeita no próximo trajeto.
   const refaz=()=>{tag=null};
   const point=i=>({x:i%cols*step,y:Math.floor(i/cols)*step});
   const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
   function clear(a,b){
     const n=Math.max(1,Math.ceil(distance(a,b)/3));
     for(let i=1;i<=n;i++)if(!free(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
     return true;
   }
   // Ao suavizar uma esquina, exija folga dos dois lados da diagonal.
   // Assim passos variáveis entre quadros não cortam o canto de um poste.
   function safe(a,b){
     const d=distance(a,b);
     if(d<3)return clear(a,b);
     const dx=(b.x-a.x)/d,dy=(b.y-a.y)/d;
     const n=Math.ceil(d/2);
     for(let i=1;i<=n;i++){
       const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
       if(!free(x,y))return false;
       if(i<n&&(!free(x-dy*1.6,y+dx*1.6)||!free(x+dy*1.6,y-dx*1.6)))return false;
     }
     return true;
   }
   function snap(p,from=false){
     let score=Infinity,result=-1;
     for(let i=0;i<grid.length;i++){
       if(!grid[i])continue;
       const dx=i%cols*step-p.x,dy=Math.floor(i/cols)*step-p.y,d=dx*dx+dy*dy;
       if(d>=score||from&&(d>36*36||!clear(p,point(i))))continue;
       score=d;result=i;
     }
     return result;
   }
   function path(from,to){
     if(safe(from,to))return [{x:to.x,y:to.y}];
     prepare();
     const start=snap(from,true),end=snap(to,free(to.x,to.y));
     if(start<0||end<0)return [];
     const prev=new Int32Array(grid.length).fill(-1),queue=new Int32Array(grid.length);
     let head=0,tail=0;
     queue[tail++]=start;prev[start]=start;
     while(head<tail&&prev[end]===-1){
       const i=queue[head++];
       const flags=links[i];
       for(let k=0;k<4;k++){
         if(!(flags&(1<<k)))continue;
         const j=k===0?i-1:k===1?i+1:k===2?i-cols:i+cols;
         if(prev[j]===-1){
           prev[j]=i;queue[tail++]=j;
         }
       }
     }
     if(prev[end]<0)return [];
     const route=[];
     for(let i=end;i!==start;i=prev[i])route.push(point(i));
     route.push(point(start));route.reverse();
     if(free(to.x,to.y)&&clear(point(end),to))route.push({x:to.x,y:to.y});
     const result=[];
     for(let i=0,origin=from;i<route.length;){
       let k=i;
       while(k+1<route.length&&safe(origin,route[k+1]))k++;
       if(!clear(origin,route[k]))return [];
       origin=route[k];result.push(origin);i=k+1;
     }
     return result;
   }
   function follow(who,route,amount){
     const target=route[0];
     if(!target)return;
     const d=distance(who,target);
     if(d<.2){route.shift();return}
     const dx=(target.x-who.x)/d,dy=(target.y-who.y)/d,len=Math.min(amount,d);
     const x=len>=d?target.x:who.x+dx*len,y=len>=d?target.y:who.y+dy*len;
     if(!clear(who,{x,y})){route.length=0;return}
     if(len>=d)route.shift();
     return {dx,dy,x,y,len};
   }
   return {path,follow,clear,distance,refaz};
 }
 g.CampPaths={create};
})(globalThis);
