// O mapa do Vale da Fogueira: o que existe, onde fica e a parte de cada coisa que é sólida.
// O desenho (assets/source/camp.js e src/camp/valley-scene.js), a colisão, as rotas e os testes
// leem daqui. Terreno, arte, navegação e seleção usam unidades de mundo; a horta e os serviços
// antigos continuam na escala da vila original (1.447 × 1.087).
(function(global){
 'use strict';
 const width=2080,height=1512,bridges=[616,1210];
 const river=y=>2*Math.round(752+16*Math.sin(y*.007)+7*Math.cos(y*.014));
 // Meio do tabuado: um pouco a leste, para o corrimão não encostar na torre do Merlin.
 const ponte=y=>river(y)+12;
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
   portal:[-116,-40,232,54],fogueira:{rx:62,ry:34,y:0},
   pinheiro:{rx:16,ry:9,y:-5},ambar:{rx:22,ry:10,y:-3},verde:{rx:22,ry:10,y:-3},
   rocha:{rx:1,ry:.42,y:-5},cristal:{rx:42,ry:13,y:-4},toco:{rx:30,ry:14,y:-7},
   banco:[-34,-10,70,14],poste:[-11,-9,22,12],varal:[-11,-9,22,12],mural:[-32,-8,58,12],
   caldeirao:{rx:32,ry:13,y:0},bigorna:[-26,-14,56,18],pedestal:[-20,-10,42,14],espantalho:[-6,-6,12,10],boneco:{rx:20,ry:9,y:0},alvo:[-28,-8,56,12]
 };
 /* Estradas do vale, na meia escala da pintura: [meia largura, pontos]. O chão é pintado por
    elas e as plantas ficam sempre do lado de fora. */
 const estradas=[
   [16,[380,0,373,116,391,199,381,266,374,315,386,357,356,442]],
   [15,[116,264,122,304,207,309,377,309,488,303,631,314,631,292]],
   [12,[114,456,130,480,213,478,353,439,451,447,515,461,560,496,590,500,590,480]],
   [10,[370,169,431,196,491,168]],[10,[240,202,231,219,272,241,358,270]],
   [13,[615,311,681,308,773,308,892,309,896,246]],
   [9,[817,318,804,221,852,146,920,149,975,225,959,305]],
   [12,[894,307,902,392,853,489,859,601,930,654]],
   [12,[207,478,242,535,177,585,235,615,314,607,395,577,483,564,555,536,588,498]],
   [10,[453,446,492,503,555,533,639,531,697,482,703,311]],
   [11,[480,565,519,619,591,644,692,606,860,605]],
   // A estrada abraça o portal e termina num terreiro diante da escadaria.
   [11,[356,440,312,470,300,520,330,548,374,552,420,548,450,520,440,470,356,440]],[14,[330,546,374,556,420,546]],[10,[330,546,300,590,296,606]]
 ];
 const varias=(nome,...l)=>l.map(([x,y,v])=>({nome,x,y,v:v||0}));
 const objetos=[
   ...homes.map(([id,x,y])=>({nome:id,casa:true,x,y,v:0})),
   ...varias('portal',[748,1040]),...varias('fogueira',[764,560]),
   ...varias('banco',[660,484],[868,484]),
   ...varias('mural',[695,266]),                  // Quadro de Contratos
   ...varias('pedestal',[1086,478]),
   ...varias('caldeirao',[436,556]),...varias('bigorna',[404,984]),...varias('espantalho',[246,238]),
   ...varias('boneco',[1856,650]),...varias('alvo',[1938,650]),
   // Um varal só, por cima dos bancos da praça.
   ...varias('varal',[650,442],[924,442]),
   // Lâmpadas na beira das estradas. v: 0 braço à direita, 1 à esquerda, 2 dos dois lados.
   ...varias('poste',[613,812,2],[883,812,2],[502,566],[1040,562,1],[972,852,1],[1700,676],[1862,800,1],[556,1190]),
   ...varias('ambar',[124,1150],[286,1262,1],[126,1368,2],[448,1392,1],[620,1380],[782,1368,2],[948,1238]),
   ...varias('verde',[1186,1424],[1344,1408,1],[1724,1412,2],[1948,1410,1]),
   ...varias('pinheiro',[1972,196,1],[1628,768,2],[1668,960],[1970,950,1],[1838,1112,2],[1340,1160,1]),
   ...varias('toco',[436,1158]),
   ...varias('cristal',[1652,143],[1766,112,1],[1880,140,2]),
   ...varias('rocha',[112,612,30],[1046,744,20],[1990,1096,26],[1898,860,20],[1078,1350,26])
 ];
 /* Troféus dos chefes vencidos em volta da fogueira, um para cada canto livre da praça: a
    Hidra no lugar de honra e a Medusa na entrada, encarando quem chega. Nenhum encosta em outra peça nem fica na estrada
    de quem passa. O pedestal só vira obstáculo depois da vitória (fogueira.js). */
 const trofeus=[['skeleton_king',590,682],['aracne',584,570],['ice_giant',953,570],['balrog',912,682],['worm',1012,674],['hydra',764,460],['medusa',712,776]];
 // Onde cada pet solto descansa, em volta do Santuário.
 const ninhos=[[1052,1030],[1290,1006],[1258,1052],[1008,952],[1312,960]];
 const nodes=[];
 const groups={
   madeira:[[484,674],[488,752],[300,1072],[260,1314],[328,1368],[544,1038],[924,1304],[1910,1180],[1790,1164]],
   pedra:[[1440,860],[1580,1340],[412,1064],[1104,1122],[1660,224],[1762,206],[1890,214],[1834,862],[1744,788]],
   erva:[[540,818],[1336,892],[1342,740],[672,1158],[1012,1316],[1174,1234],[1840,930],[1924,1118]],
   cogumelo_lua:[[946,1056],[244,1400],[904,1380],[1204,1108],[1414,316],[1948,1012]],
   raiz_sangue:[[504,1140],[1100,1220],[1812,1224],[1930,812]],
   trigo:[[200,646],[828,322],[300,1018],[1250,1222],[1836,1388],[1760,1074]],
   tomate:[[164,252],[1004,1382],[686,158],[1644,1040],[1414,1024]]
 };
 for(const [item,locations] of Object.entries(groups))
   for(const [x,y] of locations)nodes.push({x,y,item,id:x+'-'+y});
 /* Plantas de enfeite: poucas, inteiras e longe de tudo. scripts/verify-acampamento.mjs mede o
    desenho de cada peça e reprova a que encostar em lâmpada, recurso, estrada ou construção. */
 const flora=[
   ['moita1',144,186],['touceira0',698,436],['moita3',866,444],['touceira0',418,454],['touceira0',294,650],['touceira3',1024,798],
   ['moita0',1338,816],['moita2',506,878],['touceira0',1756,988],['touceira3',830,1182]
 ].map(([nome,x,y])=>({nome,x,y}));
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
     PASSAGENS.push(rect(ponte(y)-80,y-38,160,78));
     for(const s of [-50,42])BLOQUEIOS.push(rect(ponte(y)-92,y+s,184,10));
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
 global.CampValley={chegada,width,height,homes,portas,bridges,river,ponte,RIO,lago,pier,objetos,trofeus,BASES,nodes,ninhos,estradas,flora};
 global.CampCollisionMap=Object.freeze({create,index,FOOTPRINT});
})(window);
