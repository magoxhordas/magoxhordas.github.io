// As coordenadas dos módulos da horta e dos postos usam a escala da vila
// original. Terreno, arte, navegação e seleção usam unidades de mundo.
(function(global){
 'use strict';
 const width=2080,height=1512,bridges=[616,1210];
 const river=y=>2*Math.round(752+16*Math.sin(y*.007)+7*Math.cos(y*.014));
 const homes=[
   // Centro, soleira, meia largura e altura em pixels de mundo
   ['cozinha',232,540,138,284],['oficina',286,918,152,250],
   ['merlin',1240,588,136,248],['santuario',1216,912,146,242],
   ['treino',1788,536,156,290]
 ];
 const pines=[[105,1128],[215,1180],[350,1246],[466,1170],[571,1326],[674,1186],[803,1360],
   [1024,1250],[1360,1140],[1312,1378],[1655,255],[1960,200],[1628,758],[1756,892],
   [1970,950],[1838,1112],[1640,1408],[1948,1410],[880,1184],[254,1384],[1680,1024]];
 const rocks=[[118,630,30],[594,742,22],[944,690,24],[976,918,24],[1668,143,41],
   [1760,148,22],[1852,106,27],[1938,320,34],[1952,750,31],[1898,803,20],
   [1338,1284,28],[1136,1406,19],[712,1372,30],[1140,1156,20],[554,1110,25]];
 const nodes=[];
 const groups={
   madeira:[[346,624],[500,852],[272,1024],[272,1208],[448,1344],[668,1196],[885,1270],[1910,1180],[1764,1080]],
   pedra:[[520,490],[1000,559],[450,986],[1116,1076],[1620,308],[1762,205],[1876,190],[1956,413],[1902,700]],
   erva:[[547,586],[815,390],[1398,718],[594,1136],[942,1268],[1174,1234],[1640,848],[1854,1342]],
   cogumelo_lua:[[800,726],[154,1280],[692,1304],[1204,1108],[1605,525],[1952,1020]],
   raiz_sangue:[[458,924],[1100,1320],[1626,1130],[1960,592]],
   trigo:[[180,622],[654,410],[362,1078],[1250,1222],[1758,1264],[1850,802]],
   tomate:[[398,552],[960,1056],[916,1406],[1204,1366],[1740,1384]]
 };
 for(const [item,locations] of Object.entries(groups))
   for(const [x,y] of locations)nodes.push({x,y,item,id:x+'-'+y});
 const posts=[[499,547],[622,547],[871,539],[1004,539],[196,617],[324,617],[1107,639],[1258,639],
   [594,830],[883,830],[445,644],[1042,620],[924,363],[398,494],[334,298],[677,752],[823,751],[515,870],
   [964,700],[928,470],[648,340],[178,600],[626,939],[874,938]];
 function create(F,E){
   if(typeof F!=='function'||typeof E!=='function')throw new TypeError('Fabricantes de colisão ausentes');
   const rect=(x,y,w,h)=>F(x/1447,y/1087,w/1447,h/1087);
   const oval=(x,y,w,h)=>E(x/1447,y/1087,w/1447,h/1087);
   const BLOQUEIOS = [
     rect(0,0,width,84),rect(0,1442,width,70),rect(0,0,64,height),rect(2016,0,64,height),
     rect(640,599,26,19),
     rect(677,244,38,26), // Quadro de Contratos
     rect(694,294,22,12),
     rect(1034,434,30,40),rect(270,970,30,20),rect(1250,640,26,18),
     rect(640,892,216,154),rect(674,856,148,36),rect(570,977,64,65),rect(865,977,64,65)
   ];
   const BLOQUEIOS_CIRCULARES = [
     oval(764,556,64,40),oval(464,509,29,16),oval(876,418,29,16),
     oval(1118,212,275,142),oval(178,573,18,12)
   ];
   const PASSAGENS = [rect(948,226,76,134)];
   for(const [id,x,y,w,h] of homes){
     BLOQUEIOS.push(rect(x-w+9,y-h+118,2*w-18,h-116));
     for(let j=0;j<12;j++){
       const r=Math.round((w-9)*(.22+.78*(j+1)/12));
       BLOQUEIOS.push(rect(x-r,y-h+j*10,r*2,10));
     }
     if(id==='cozinha'||id==='oficina')BLOQUEIOS.push(rect(x-w+34,y-h+14,36,116));
   }
   for(let y=0;y<height;y+=8)BLOQUEIOS.push(rect(river(y)-55,y,110,8));
   for(const y of bridges)PASSAGENS.push(rect(1380,y-42,252,84));
   for(const [x,y] of posts)BLOQUEIOS.push(rect(x-6,y-6,12,10));
   for(const [x,y] of pines){
     const tall=x>980&&y<1150;
     BLOQUEIOS_CIRCULARES.push(oval(x,y-10,17,20),oval(x,y-(tall?55:82),tall?31:54,tall?44:62));
   }
   for(const [x,y,r] of rocks)BLOQUEIOS_CIRCULARES.push(oval(x,y-7,r,r*.56));
   for(const n of nodes)if(n.item==='madeira'||n.item==='pedra')BLOQUEIOS_CIRCULARES.push(oval(n.x,n.y-4,15,10));
   return {BLOQUEIOS,BLOQUEIOS_CIRCULARES,PASSAGENS};
 }
 // Índice estático. O caminho, a sola e o pet consultam exatamente as mesmas formas.
 function index(rects,ovals,passes){
   const grid=new Map(),key=(x,y)=>(x>>6)+(y>>6)*64;
   function add(x,y,w,h,test){
     for(let i=x>>6;i<=((x+w)>>6);i++)for(let j=y>>6;j<=((y+h)>>6);j++){
       const id=i+64*j;
       if(!grid.has(id))grid.set(id,[]);
       grid.get(id).push(test);
     }
   }
   for(const r of rects){
     const a=r.fx*1447,b=r.fy*1087,w=r.fw*1447,h=r.fh*1087;
     add(a,b,w,h,(x,y)=>x>=a&&x<=a+w&&y>=b&&y<=b+h);
   }
   for(const r of ovals){
     const a=r.fx*1447,b=r.fy*1087,w=r.frx*1447,h=r.fry*1087;
     add(a-w,b-h,2*w,2*h,(x,y)=>((x-a)/w)**2+((y-b)/h)**2<=1);
   }
   return (x,y)=>{
     const tests=grid.get(key(x,y));if(!tests)return false;
     for(const p of passes)if(x>=p.fx*1447&&x<=(p.fx+p.fw)*1447&&y>=p.fy*1087&&y<=(p.fy+p.fh)*1087)return false;
     for(const t of tests)if(t(x,y))return true;
     return false;
   };
 }
 const FOOTPRINT=Object.freeze([
   Object.freeze([-8,-3]), Object.freeze([0,-3]), Object.freeze([8,-3]),
   Object.freeze([-8,4]), Object.freeze([0,5]), Object.freeze([8,4])
 ]);
 global.CampValley={width,height,homes,bridges,river,pines,rocks,nodes};
 global.CampCollisionMap=Object.freeze({create,index,FOOTPRINT});
})(window);
