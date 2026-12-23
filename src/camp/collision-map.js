// O mapa do Vale da Fogueira: o que existe, onde fica e a parte de cada coisa que é sólida.
// O desenho (assets/source/camp.js e src/camp/valley-scene.js), a colisão, as rotas e os testes
// leem daqui. Terreno, arte, navegação e seleção usam unidades de mundo; a horta e os serviços
// antigos continuam na escala da vila original (1.447 × 1.087).
(function(global){
 'use strict';
 const width=2080,height=1512,bridges=[616,1210];
 const river=y=>2*Math.round(752+16*Math.sin(y*.007)+7*Math.cos(y*.014));
 const RIO=60;                                  // meia largura, com as pedras da margem
 const lago={x:1118,y:212,rx:284,ry:150},pier={x:948,y:226,w:76,h:134};
 // Centro da fachada, linha da soleira, meia largura e altura do prédio.
 const homes=[
   ['cozinha',232,540,136,276],['oficina',286,918,150,262],
   ['merlin',1262,592,104,316],['santuario',1180,972,112,322],
   ['treino',1788,536,156,290]
 ];
 // A porta da oficina fica fora do meio: metade da fachada é o galpão da forja.
 const portas={oficina:-58};
 /* Pé sólido de cada peça, contado do ponto em que ela toca o chão:
    [x, y, largura, altura] para um bloco, ou {rx, ry, y} para um pé redondo.
    O que passa disso para cima (copa, telhado, torre) é só desenho: dá para andar por trás. */
 const BASES={
   cozinha:[-124,-88,248,88],oficina:[-140,-84,280,84],merlin:[-70,-70,170,70],santuario:[-100,-66,200,66],treino:[-146,-92,292,92],
   portal:[-108,-44,216,48],fogueira:{rx:56,ry:33,y:0},
   pinheiro:{rx:15,ry:9,y:-6},ambar:{rx:15,ry:9,y:-6},verde:{rx:15,ry:9,y:-6},
   rocha:{rx:1,ry:.42,y:-5},cristal:{rx:30,ry:13,y:-7},toco:{rx:28,ry:14,y:-10},
   banco:[-27,-10,54,14],poste:[-6,-6,12,10],estandarte:[-6,-6,12,10],mural:[-32,-8,58,12],
   caldeirao:{rx:22,ry:11,y:-5},bigorna:[-26,-14,56,18],pedestal:[-14,-10,30,14],espantalho:[-6,-6,12,10],boneco:{rx:12,ry:7,y:-3},alvo:[-20,-8,40,12]
 };
 const varias=(nome,...l)=>l.map(([x,y,v])=>({nome,x,y,v:v||0}));
 const objetos=[
   ...homes.map(([id,x,y])=>({nome:id,casa:true,x,y,v:0})),
   ...varias('portal',[748,1040]),...varias('fogueira',[764,560]),
   ...varias('toco',[876,424]),...varias('banco',[676,484],[852,484]),
   ...varias('mural',[695,266]),                  // Quadro de Contratos
   ...varias('pedestal',[1050,462]),
   ...varias('caldeirao',[436,560]),...varias('bigorna',[404,978]),...varias('espantalho',[256,238]),
   ...varias('boneco',[1856,628]),...varias('alvo',[1938,628]),
   // Varais de bandeirinhas só na praça: dois postes cada um.
   ...varias('poste',[488,600],[611,600],[928,592],[1061,592]),
   ...varias('poste',[648,340,1],[928,470,1],[150,604,1],[664,752,1],[840,752,1],[520,884,1],[1010,836,1],[1600,560,1]),
   ...varias('estandarte',[588,846],[908,846],[924,363]),
   ...varias('ambar',[105,1128],[222,1206,1],[352,1296,2],[482,1196],[590,1350,1],[782,1372],[216,1400,1],[892,1226,2]),
   ...varias('verde',[1024,1262],[1312,1390,1],[1640,1408],[1948,1410,1]),
   ...varias('pinheiro',[1972,196,1],[1628,768,2],[1756,900],[1970,950,1],[1838,1112,2],[1680,1032],[1380,1096,1]),
   ...varias('cristal',[1668,143],[1766,106,1],[1868,134,2]),
   ...varias('rocha',[118,664,30],[1072,744,22],[1990,1096,28],[1898,833,20],[1216,1290,28],[1136,1412,19],[684,1400,30],[1140,1160,20],[554,1116,25],[1976,300,30])
 ];
 // Onde cada pet solto descansa, em volta do Santuário.
 const ninhos=[[1052,1030],[1290,1006],[1258,1052],[1008,952],[1312,960]];
 const nodes=[];
 const groups={
   madeira:[[340,660],[500,790],[300,1096],[272,1268],[448,1352],[694,1256],[892,1310],[1910,1180],[1764,1080]],
   pedra:[[560,470],[1000,559],[412,1064],[1096,1120],[1604,330],[1762,205],[1890,214],[1984,420],[1992,800]],
   erva:[[547,650],[790,390],[1398,740],[630,1140],[966,1300],[1174,1234],[1640,848],[1854,1342]],
   cogumelo_lua:[[800,700],[154,1290],[692,1316],[1204,1108],[1590,480],[1952,1020]],
   raiz_sangue:[[470,900],[1100,1330],[1606,1130],[1990,560]],
   trigo:[[200,646],[654,410],[362,1078],[1250,1222],[1758,1264],[1822,756]],
   tomate:[[420,470],[960,1056],[916,1416],[1204,1366],[1740,1384]]
 };
 for(const [item,locations] of Object.entries(groups))
   for(const [x,y] of locations)nodes.push({x,y,item,id:x+'-'+y});
 function create(F,E){
   if(typeof F!=='function'||typeof E!=='function')throw new TypeError('Fabricantes de colisão ausentes');
   const rect=(x,y,w,h)=>F(x/1447,y/1087,w/1447,h/1087);
   const oval=(x,y,w,h)=>E(x/1447,y/1087,w/1447,h/1087);
   // A mata fecha os quatro lados do vale; embaixo, a cerca.
   const BLOQUEIOS=[rect(0,0,width,84),rect(0,1442,width,70),rect(0,0,60,height),rect(2020,0,60,height)];
   const BLOQUEIOS_CIRCULARES = [oval(lago.x,lago.y,lago.rx,lago.ry)];
   for(const o of objetos){
     const b=BASES[o.nome],k=o.nome==='rocha'?o.v:1;
     if(Array.isArray(b))BLOQUEIOS.push(rect(o.x+b[0],o.y+b[1],b[2],b[3]));
     else BLOQUEIOS_CIRCULARES.push(oval(o.x,o.y+b.y,b.rx*k,b.ry*k));
   }
   for(let y=0;y<height;y+=8)BLOQUEIOS.push(rect(river(y)-RIO,y,2*RIO,8));
   for(const n of nodes)if(n.item==='madeira'||n.item==='pedra')BLOQUEIOS_CIRCULARES.push(oval(n.x,n.y-4,14,8));
   // Só o tabuado é passagem: os corrimãos das pontes e as beiras do píer continuam fechados.
   const PASSAGENS=[rect(pier.x+4,pier.y+4,pier.w-8,pier.h)];
   for(const y of bridges){
     PASSAGENS.push(rect(river(y)-80,y-38,160,78));
     for(const s of [-50,42])BLOQUEIOS.push(rect(river(y)-92,y+s,184,10));
   }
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
 // Quem chega ao vale aparece na estrada entre a fogueira e o portal.
 const chegada={x:752,y:812};
 global.CampValley={chegada,width,height,homes,portas,bridges,river,RIO,lago,pier,objetos,BASES,nodes,ninhos};
 global.CampCollisionMap=Object.freeze({create,index,FOOTPRINT});
})(window);
