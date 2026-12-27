/* Golpes dos inimigos da campanha, do castelo ao vulcão. Os piratas têm módulo
   próprio (pirates.js) e a aranha e o cogumelo continuam em enemy.js.
   Todo golpe segue o mesmo compasso: arma (dá para ver e fugir), acerta e volta.
   Na volta o inimigo não machuca de encostar: é a hora de revidar.
   Enemy.update chama MXBestiario.step; o que brota do chão vive em `coisas`. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,PI}=Math;
 const CFG=Object.freeze({
  runner_goblin:Object.freeze({alcance:82,arma:250,bote:200,volta:360,recarga:1300,impulso:330,faca:20,juntos:3}),
  archer_skeleton:Object.freeze({longe:290,mira:620,trava:190,volta:300,recarga:2300,cadaLeque:3,abre:.2,acuado:112,salto:230,impulso:260,descansa:2600}),
  skeleton:Object.freeze({alcance:46,arma:270,golpe:110,volta:280,recarga:1100}),
  shield_orc:Object.freeze({alcance:94,arma:540,golpe:150,volta:480,recarga:2200,lanca:98,largura:17,avanco:150,escudo:.65,arco:.95}),
  corrupt_ent:Object.freeze({alcance:215,perto:76,arma:860,golpe:460,volta:460,recarga:3400,trava:430,raizes:4,passo:46,raio:22}),
  hungry_wolf:Object.freeze({ronda:150,rosna:420,trava:180,bote:350,volta:330,recarga:1500,impulso:470,juntos:2}),
  ice_zombie:Object.freeze({alcance:56,arma:460,golpe:120,volta:480,recarga:1800,garra:60,cone:.95,gelo:1200}),
  crystal_golem:Object.freeze({alcance:112,arma:800,golpe:460,volta:460,recarga:3200,trava:380,passo:38,raio:19}),
  wind_specter:Object.freeze({visivel:3000,fase:1000,perto:120,longe:215,arma:560,volta:420,recarga:2100,sopro:62}),
  sand_worm_small:Object.freeze({fora:2500,alcance:66,arma:420,bote:150,volta:420,afunda:560,vel:165,viaja:2300,marca:580,emerge:640,boca:42,couro:.4}),
  cultist:Object.freeze({perto:120,longe:235,arma:600,volta:480,recarga:3100,cadaRuna:3,ritual:1050,raio:42}),
  obsidian_scorpion:Object.freeze({alcance:62,arma:430,trava:170,golpe:130,volta:480,recarga:1900,ferrao:52,raio:21,veneno:3000}),
  fire_imp:Object.freeze({alcance:96,salto:230,pavio:600,raio:60,dano:1.6}),
  demon_knight:Object.freeze({alcance:88,arma:470,varre:150,ergue:350,desce:150,volta:460,recarga:2400,avanco:190,lamina:70,cone:1.15,brasas:3,passo:36}),
  lava_bat:Object.freeze({ronda:150,arma:420,cospe:170,volta:260,recarga:1900,cadaRasante:3,sobe:360,rasante:500,impulso:390}),
 });
 /* Mesma ordem de LINHAS em scripts/lib/golpes.cjs: 56x64 por quadro, chão em y=52. */
 const LINHAS=Object.freeze({raiz:0,espinho:1,labareda:2,seiva:3,gelo:4,areia:5,brasa:6,runa:7});
 const GOLPE=Object.freeze({raiz:'seiva',espinho:'gelo',labareda:'brasa'}),VIVE=620;
 const arte=typeof Image==='undefined'?null:new Image();if(arte)arte.src='assets/enemies/golpes.png';
 const coisas=[],estouros=[],ventos=[];
 const herois=()=>typeof campaignSharedPlayers==='function'?campaignSharedPlayers():[];
 const vivos=()=>typeof enemies!=='undefined'?enemies:[];
 const {virar,olhar,andar}=g.MXPirates.util;
 const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),rumo=(a,b)=>atan2(b.y-a.y,b.x-a.x);
 const perto=e=>herois().reduce((m,p)=>!m||dist(p,e)<dist(m,e)?p:m,null);
 const naTela=e=>!g.MXCamera||MXCamera.visible(e,-8);

 function fase(e,nome,ms){e._gol=nome;e._golT=ms;e._golM=ms}
 function solta(e){e._gol=null;e._pose=null;e.golpeAnim=0;e._aro=null}
 // golpeAnim segura a direção enquanto a pose estiver no comando.
 function pose(e,estado,q){e._pose=estado;e._poseQ=q;e.golpeAnim=60}
 const parte=e=>1-max(0,e._golT)/e._golM;
 const entre=(e,estado,de,ate,k=parte(e))=>pose(e,estado,de+min(ate-de,F(max(0,k)*(ate-de+1))));
 const quantos=(tipo,...nomes)=>vivos().reduce((n,e)=>n+(!e.dead&&e.type===tipo&&nomes.includes(e._gol)?1:0),0);
 const deslize=(e,vel,dt)=>{e.x+=cos(e._ang)*vel*dt;e.y+=sin(e._ang)*vel*dt};
 const recarrega=(e,ms)=>{e._cd=ms*(.85+.4*e._sorte)};
 /* Um golpe acerta cada herói uma vez só. */
 function bater(e,dentro,dano,efeito){
  for(const p of herois())if(!e._pegou.has(p)&&dentro(p)){e._pegou.add(p);p.takeDmg(dano);efeito?.(p)}
 }
 const noArco=(e,p,al,cone)=>dist(e,p)<al+p.radius*.6&&A(virar(rumo(e,p)-e._ang))<cone;
 const naLinha=(e,p,al,larg)=>{const x=p.x-e.x,y=p.y-e.y,f=x*cos(e._ang)+y*sin(e._ang),l=A(y*cos(e._ang)-x*sin(e._ang));return f>-6&&f<al+p.radius*.5&&l<larg+p.radius*.7};
 const frear=(p,ms)=>{p.slowed=true;p.slowTimer=max(p.slowTimer||0,ms)};
 const envenena=(p,ms)=>{p.venenoT=max(p.venenoT||0,ms);marcarElemento(p,'poison',ms)};
 /* Algo que brota do chão: primeiro a rachadura avisa, depois sobe e fere. */
 function brota(e,tipo,x,y,atraso,dano,raio,efeito,esc=1){
  const b=g.MXWorld.bounds;x=max(b.l,min(b.r,x));y=max(b.t,min(b.b,y));
  coisas.push({tipo,x,y,ms:-atraso,aviso:atraso,dano,raio,efeito,esc,dono:e,pegou:e._pegou,vira:Math.random()<.5});
 }
 /* Diante de aliado ou invocação, os corpulentos chegam junto e batem de encostar. */
 function encostar(e,px,py,alvo,dt,mult){
  if(e._gol==='gesto'){entre(e,'hit',0,g.InimigosNormais.DEFS[e.type].nHit-1);if(e._golT<=0)solta(e)}
  else if(dist(e,alvo)<e.radius+26){olhar(e,rumo(e,alvo));fase(e,'gesto',720);e._gol='gesto'}
  andar(e,px,py,e.speed,dt,mult);
 }

 /* ═══ Castelo ═══ */
 function runner_goblin(e,dt,px,py,alvo,mult){
  const c=CFG.runner_goblin,d=dist(e,alvo);
  if(e._gol==='arma'){entre(e,'hit',0,3);if(e._golT<=0){fase(e,'bote',c.bote);e._pegou=new Set()}return}
  if(e._gol==='bote'){
   entre(e,'hit',4,6);deslize(e,c.impulso*(1.1-.7*parte(e))*mult,dt);
   bater(e,p=>noArco(e,p,e.radius+p.radius*.4+c.faca,1),e.damage);
   if(e._golT<=0)fase(e,'volta',c.volta);return;
  }
  // Fincou ou errou, pula para trás antes de tentar de novo.
  if(e._gol==='volta'){const k=parte(e);entre(e,'hit',7,11);if(k>.16&&k<.7)deslize(e,-215*mult,dt);if(e._golT<=0)solta(e);return}
  if(d<c.alcance&&e._cd<=0&&quantos(e.type,'arma','bote')<c.juntos){e._ang=rumo(e,alvo);olhar(e,e._ang);fase(e,'arma',c.arma);recarrega(e,c.recarga);return}
  if(e._cd>0&&d<e.radius+alvo.radius+26){const a=rumo(e,alvo)+PI/2*e._lado;andar(e,e.x+cos(a)*30,e.y+sin(a)*30,e.speed*.55,dt,mult);return}
  // O bando abre em leque e vem ziguezagueando.
  let a=atan2(py-e.y,px-e.x);if(d>96)a+=((e._sorte-.5)*1.1+sin(e._ms*.004+e._sorte*9)*.35)*min(1,(d-96)/130);
  andar(e,e.x+cos(a)*60,e.y+sin(a)*60,e.speed,dt,mult);
 }
 /* Golpe curto com a flecha na mão: o do esqueleto do altar e o do arqueiro acuado. */
 function estocada(e,alvo){
  const c=CFG.skeleton;
  if(e._gol==='ergue'){entre(e,'surge',0,3);if(e._golT<=0){fase(e,'crava',c.golpe);e._pegou=new Set();e._ang=rumo(e,alvo)}return true}
  if(e._gol==='crava'){entre(e,'surge',4,5);bater(e,p=>noArco(e,p,c.alcance,.9),e.damage);if(e._golT<=0)fase(e,'volta',c.volta);return true}
  if(e._gol==='volta'&&e._pose==='surge'){entre(e,'surge',6,7);if(e._golT<=0)solta(e);return true}
  return false;
 }
 const ergue=(e,alvo)=>{e._ang=rumo(e,alvo);olhar(e,e._ang);fase(e,'ergue',CFG.skeleton.arma);recarrega(e,CFG.skeleton.recarga)};
 function skeleton(e,dt,px,py,alvo,mult){
  if(estocada(e,alvo))return;
  if(dist(e,alvo)<CFG.skeleton.alcance&&e._cd<=0)return ergue(e,alvo);
  andar(e,px,py,e.speed,dt,mult);
 }
 function archer_skeleton(e,dt,px,py,alvo,mult){
  const c=CFG.archer_skeleton,d=dist(e,alvo);e._pula=(e._pula||0)-dt*1000;
  if(estocada(e,alvo))return;
  if(e._gol==='salto'){deslize(e,-c.impulso*mult*(1.2-.6*parte(e)),dt);if(e._golT<=0)solta(e);return}
  if(e._gol==='mira'){
   if(e._golT>c.trava)e._ang=rumo(e,alvo);olhar(e,e._ang);
   if(e._golT>c.trava)entre(e,'hit',0,5,(e._golM-e._golT)/(e._golM-c.trava));else entre(e,'hit',6,7,1-e._golT/c.trava);
   if(e._golT<=0){
    const n=e._leque?3:1,x=e.x+cos(e._ang)*12,y=e.y-6+sin(e._ang)*9;
    for(let i=0;i<n;i++)projs.push(new EnemyProj(x,y,e._ang+(i-(n-1)/2)*c.abre,e.damage*(n>1?.5:.7),'#d4d0a0','flecha'));
    spawnParts(x,y,'#e8e2c0',4,30);fase(e,'volta',c.volta);
   }
   return;
  }
  if(e._gol==='volta'){entre(e,'hit',8,11);if(e._golT<=0)solta(e);return}
  // Encurralado, salta para trás; se já saltou há pouco, crava a flecha com a mão.
  if(d<c.acuado&&e._pula<=0){e._ang=rumo(e,alvo);e._pula=c.descansa;fase(e,'salto',c.salto);spawnParts(e.x,e.y+e.radius,'#b9b2a0',4,26);return}
  if(d<CFG.skeleton.alcance&&e._cd<900)return ergue(e,alvo);
  if(e._cd<=0&&naTela(e)){
   e._tiros=(e._tiros||0)+1;e._leque=e._tiros%c.cadaLeque===0;e._ang=rumo(e,alvo);
   fase(e,'mira',c.mira*(e._leque?1.4:1));recarrega(e,c.recarga);return;
  }
  if(d>c.longe)andar(e,px,py,e.speed,dt,mult);else if(d<175)andar(e,2*e.x-alvo.x,2*e.y-alvo.y,30,dt,mult);
 }
 function shield_orc(e,dt,px,py,alvo,mult,heroi){
  const c=CFG.shield_orc;if(!heroi)return encostar(e,px,py,alvo,dt,mult);
  if(e._gol==='arma'){if(e._golT>200)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,4);if(e._golT<=0){fase(e,'golpe',c.golpe);e._pegou=new Set();spawnParts(e.x+cos(e._ang)*40,e.y+sin(e._ang)*30,'#e8eef6',5,54)}return}
  if(e._gol==='golpe'){entre(e,'hit',5,6);deslize(e,c.avanco*mult,dt);bater(e,p=>naLinha(e,p,c.lanca,c.largura),e.damage*1.15);if(e._golT<=0)fase(e,'volta',c.volta);return}
  if(e._gol==='volta'){entre(e,'hit',7,11);if(e._golT<=0)solta(e);return}
  if(dist(e,alvo)<c.alcance&&e._cd<=0){e._ang=rumo(e,alvo);fase(e,'arma',c.arma);recarrega(e,c.recarga);return}
  andar(e,px,py,e.speed,dt,mult);
 }

 /* ═══ Floresta ═══ */
 function corrupt_ent(e,dt,px,py,alvo,mult,heroi){
  const c=CFG.corrupt_ent,d=dist(e,alvo);if(!heroi)return encostar(e,px,py,alvo,dt,mult);
  if(e._gol==='arma'){
   entre(e,'hit',0,5);
   if(e._golT<=c.trava&&!e._marcou){
    e._marcou=true;e._pegou=new Set();const prende=p=>frear(p,700);
    // Colado nele, as raízes fecham um anel; de longe, correm em linha até o herói.
    if(d<c.perto)for(let i=0;i<6;i++){const a=e._ang+i*PI/3;brota(e,'raiz',e.x+cos(a)*52,e.y+8+sin(a)*40,e._golT+20,e.damage*.9,c.raio,prende)}
    else{e._ang=rumo(e,alvo);for(let i=0;i<c.raizes;i++)brota(e,'raiz',e.x+cos(e._ang)*(46+i*c.passo),e.y+8+sin(e._ang)*(46+i*c.passo),e._golT+i*110,e.damage*.9,c.raio,prende)}
   }
   if(e._golT<=0){fase(e,'golpe',c.golpe);triggerScreenShake(3,140);spawnParts(e.x,e.y+e.radius,'#6b4a2c',8,46)}
   return;
  }
  if(e._gol==='golpe'){entre(e,'hit',6,9);if(e._golT<=0)fase(e,'volta',c.volta);return}
  if(e._gol==='volta'){entre(e,'hit',10,13);if(e._golT<=0)solta(e);return}
  if(d<c.alcance&&e._cd<=0&&naTela(e)){e._ang=rumo(e,alvo);olhar(e,e._ang);e._marcou=false;fase(e,'arma',c.arma);recarrega(e,c.recarga);return}
  andar(e,px,py,e.speed,dt,mult);
 }
 function hungry_wolf(e,dt,px,py,alvo,mult){
  const c=CFG.hungry_wolf,d=dist(e,alvo);
  if(e._gol==='rosna'){if(e._golT>c.trava)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,3);if(e._golT<=0){fase(e,'bote',c.bote);spawnParts(e.x,e.y+e.radius,'#aa7a4a',6,44)}return}
  if(e._gol==='bote'){entre(e,'hit',4,7);deslize(e,c.impulso*(1.05-.35*parte(e))*mult,dt);if(e._golT<=0)fase(e,'volta',c.volta);return}
  if(e._gol==='volta'){entre(e,'hit',8,11);deslize(e,150*(1-parte(e))*mult,dt);if(e._golT<=0)solta(e);return}
  // A alcateia ronda em círculo e só dois pulam por vez.
  if(e._cd<=0&&d<c.ronda+45&&quantos(e.type,'rosna','bote')<c.juntos){e._ang=rumo(e,alvo);fase(e,'rosna',c.rosna);recarrega(e,c.recarga);return}
  const vel=e.speed*2.5;
  if(d>c.ronda+60)andar(e,px,py,vel,dt,mult);
  else{const a=rumo(alvo,e)+e._lado*.5,r=c.ronda+sin(e._ms*.002+e._sorte*7)*16;andar(e,alvo.x+cos(a)*r,alvo.y+sin(a)*r*.86,vel*.85,dt,mult)}
 }

 /* ═══ Neve ═══ */
 function ice_zombie(e,dt,px,py,alvo,mult,heroi){
  const c=CFG.ice_zombie,k=e.scale;if(!heroi)return encostar(e,px,py,alvo,dt,mult);
  if(e._gol==='arma'){if(e._golT>170)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,4);if(e._golT<=0){fase(e,'golpe',c.golpe);e._pegou=new Set();spawnParts(e.x+cos(e._ang)*26,e.y+sin(e._ang)*20,'#bfe9ff',7,48)}return}
  if(e._gol==='golpe'){entre(e,'hit',5,6);deslize(e,120*mult,dt);bater(e,p=>noArco(e,p,c.garra*k,c.cone),e.damage*1.1,p=>{frear(p,c.gelo);marcarElemento(p,'ice',700)});if(e._golT<=0)fase(e,'volta',c.volta);return}
  if(e._gol==='volta'){entre(e,'hit',7,11);if(e._golT<=0)solta(e);return}
  if(dist(e,alvo)<c.alcance*k&&e._cd<=0){e._ang=rumo(e,alvo);fase(e,'arma',c.arma);recarrega(e,c.recarga);return}
  andar(e,px,py,e.speed,dt,mult);
 }
 function crystal_golem(e,dt,px,py,alvo,mult,heroi){
  const c=CFG.crystal_golem;if(!heroi)return encostar(e,px,py,alvo,dt,mult);
  if(e._gol==='arma'){
   if(e._golT>c.trava)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,5);
   if(e._golT<=c.trava&&!e._marcou){
    // Três fileiras de cristal que abrem como um leque.
    e._marcou=true;e._pegou=new Set();
    for(let f=1;f<=3;f++)for(let j=0;j<f;j++){const a=e._ang+(j-(f-1)/2)*(f===3?.42:.5),r=8+f*c.passo;brota(e,'espinho',e.x+cos(a)*r,e.y+10+sin(a)*r*.92,e._golT+(f-1)*90,e.damage*1.05,c.raio,p=>marcarElemento(p,'ice',500),.9)}
   }
   if(e._golT<=0){fase(e,'golpe',c.golpe);triggerScreenShake(4,170);g.Audio?.reforged?.('rupture')}
   return;
  }
  if(e._gol==='golpe'){entre(e,'hit',6,9);if(e._golT<=0)fase(e,'volta',c.volta);return}
  if(e._gol==='volta'){entre(e,'hit',10,13);if(e._golT<=0)solta(e);return}
  if(dist(e,alvo)<c.alcance&&e._cd<=0){e._ang=rumo(e,alvo);e._marcou=false;fase(e,'arma',c.arma);recarrega(e,c.recarga);return}
  andar(e,px,py,e.speed,dt,mult);
 }
 function wind_specter(e,dt,px,py,alvo,mult,heroi){
  const c=CFG.wind_specter,d=dist(e,alvo);e._giro=(e._giro??c.visivel*(.5+.5*e._sorte))-dt*1000;
  if(e._gol==='arma'){
   e._ang=e._golT>150?rumo(e,alvo):e._ang;olhar(e,e._ang);entre(e,'hit',0,5);
   if(e._golT<=0){projs.push(new EnemyProj(e.x+cos(e._ang)*16,e.y-10+sin(e._ang)*12,e._ang,e.damage,'#c2f2ff','vento'));fase(e,'volta',c.volta);spawnParts(e.x,e.y-8,'#d8f4ff',5,40)}
   return;
  }
  if(e._gol==='volta'){entre(e,'hit',6,11);if(e._golT<=0)solta(e);return}
  if(e._giro<=0){
   e.phased=!e.phased;e._giro=e.phased?c.fase:c.visivel;spawnParts(e.x,e.y-8,'#aaddff',6,34);
   // Some e reaparece do outro lado do herói.
   if(e.phased){const a=rumo(alvo,e)+e._lado*(1.5+e._sorte*1.4);e._vai=[cos(a)*165,sin(a)*130];e._lado*=-1}
  }
  if(e.phased){andar(e,alvo.x+e._vai[0],alvo.y+e._vai[1],300,dt,mult);return}
  if(e._cd<=0&&d<c.longe+50&&naTela(e)){e._ang=rumo(e,alvo);fase(e,'arma',c.arma);recarrega(e,c.recarga);return}
  if(!heroi||d>c.longe)andar(e,px,py,e.speed,dt,mult);
  else if(d<c.perto)andar(e,2*e.x-alvo.x,2*e.y-alvo.y,e.speed*.8,dt,mult);
  else{const a=rumo(alvo,e)+e._lado*.4;andar(e,alvo.x+cos(a)*d,alvo.y+sin(a)*d,e.speed*.55,dt,mult)}
 }

 /* ═══ Deserto ═══ */
 function sand_worm_small(e,dt,px,py,alvo,mult){
  const c=CFG.sand_worm_small,d=dist(e,alvo);e._fora??=900+e._sorte*1400;
  if(e._gol==='arma'){if(e._golT>150)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,4);if(e._golT<=0){fase(e,'bote',c.bote);e._pegou=new Set()}return}
  if(e._gol==='bote'){entre(e,'hit',5,6);bater(e,p=>noArco(e,p,c.alcance+8,.85),e.damage);if(e._golT<=0)fase(e,'volta',c.volta);return}
  if(e._gol==='volta'){entre(e,'hit',7,11);if(e._golT<=0)solta(e);return}
  if(e._gol==='afunda'){entre(e,'afunda',0,7);if(e._golT<=0){fase(e,'viaja',c.viaja);e.burrowState='burrowing';e._viajou=0}return}
  if(e._gol==='viaja'){
   // Anda por baixo da areia, mas a corcova entrega onde ele está.
   const x=e.x,y=e.y;andar(e,px,py,c.vel+wave*2,dt,mult);e._viajou+=hypot(e.x-x,e.y-y);olhar(e,atan2(py-y,px-x));pose(e,'walk',F(e._viajou/7));
   if(Math.random()<dt*14)spawnParts(e.x,e.y+e.radius,'#d9b070',2,24);
   if(hypot(px-e.x,py-e.y)<26||e._golT<=0)fase(e,'marca',c.marca);
   return;
  }
  if(e._gol==='marca'){
   pose(e,'walk',F(e._ms/70));
   if(e._golT<=0){
    e.burrowState='surface';fase(e,'emerge',c.emerge);e._pegou=new Set();spawnParts(e.x,e.y+6,'#e0b878',14,72);triggerScreenShake(3,130);
    bater(e,p=>dist(e,p)<c.boca+p.radius*.5,e.damage*1.1);
   }
   return;
  }
  if(e._gol==='emerge'){entre(e,'surge',0,8);if(e._golT<=0){solta(e);e._fora=c.fora*(.8+.4*e._sorte);e._cd=250}return}
  e._fora-=dt*1000;
  if(d<c.alcance&&e._cd<=0){e._ang=rumo(e,alvo);fase(e,'arma',c.arma);recarrega(e,1500);return}
  if(e._fora<=0){fase(e,'afunda',c.afunda);spawnParts(e.x,e.y+6,'#c8a860',8,40)}
 }
 function cultist(e,dt,px,py,alvo,mult){
  const c=CFG.cultist,d=dist(e,alvo);
  if(e._gol==='arma'){
   e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,5);
   if(e._golT<=0){const x=e.x+cos(e._ang)*14,y=e.y-8+sin(e._ang)*10;projs.push(new HomingFireball(x,y,alvo,e.damage*.7));spawnParts(x,y,'#ff8a2c',6,38);fase(e,'volta',c.volta)}
   return;
  }
  if(e._gol==='volta'){entre(e,'hit',6,11);if(e._golT<=0)solta(e);return}
  if(e._gol==='ritual'){entre(e,'surge',0,6);if(e._golT<=0)fase(e,'fecha',420);return}
  if(e._gol==='fecha'){entre(e,'surge',7,9);if(e._golT<=0)solta(e);return}
  if(e._cd<=0&&d<c.longe+70&&naTela(e)){
   e._magias=(e._magias||0)+1;e._ang=rumo(e,alvo);olhar(e,e._ang);recarrega(e,c.recarga);
   if(e._magias%c.cadaRuna===0){
    // A runa nasce onde o herói está e não anda mais: sair de cima basta.
    e._pegou=new Set();fase(e,'ritual',c.ritual);
    brota(e,'labareda',alvo.x,alvo.y+6,c.ritual,e.damage*.85,c.raio,p=>marcarElemento(p,'fire',900),1.35);coisas.at(-1).runa=true;
   }else fase(e,'arma',c.arma);
   return;
  }
  if(d>c.longe)andar(e,px,py,e.speed,dt,mult);else if(d<c.perto)andar(e,2*e.x-alvo.x,2*e.y-alvo.y,e.speed*.7,dt,mult);
 }
 function obsidian_scorpion(e,dt,px,py,alvo,mult,heroi){
  const c=CFG.obsidian_scorpion;if(!heroi)return encostar(e,px,py,alvo,dt,mult);
  if(e._gol==='arma'){
   if(e._golT>c.trava)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,4);
   if(e._golT<=0){fase(e,'golpe',c.golpe);e._pegou=new Set();spawnParts(e.x+cos(e._ang)*c.ferrao,e.y+sin(e._ang)*c.ferrao,'#9fe04a',6,38)}
   return;
  }
  if(e._gol==='golpe'){entre(e,'hit',5,6);const m={x:e.x+cos(e._ang)*c.ferrao,y:e.y+sin(e._ang)*c.ferrao};bater(e,p=>dist(m,p)<c.raio+p.radius*.6,e.damage*1.15,p=>envenena(p,c.veneno));if(e._golT<=0)fase(e,'volta',c.volta);return}
  if(e._gol==='volta'){entre(e,'hit',7,11);if(e._golT<=0)solta(e);return}
  if(dist(e,alvo)<c.alcance&&e._cd<=0){e._ang=rumo(e,alvo);fase(e,'arma',c.arma);recarrega(e,c.recarga);return}
  // Escorpião anda de banda, fechando em espiral.
  const d=dist(e,alvo);let a=atan2(py-e.y,px-e.x);if(d>80)a+=e._lado*.55*min(1,(d-80)/90);
  andar(e,e.x+cos(a)*60,e.y+sin(a)*60,e.speed,dt,mult);
 }

 /* ═══ Vulcão ═══ */
 function fire_imp(e,dt,px,py,alvo,mult){
  const c=CFG.fire_imp,d=dist(e,alvo);
  if(e._gol==='salto'){
   entre(e,'hit',0,1);const k=parte(e);andar(e,e._vai[0],e._vai[1],320*(1.2-.6*k),dt,mult);
   if(e._golT<=0){fase(e,'pavio',c.pavio);spawnParts(e.x,e.y-10,'#ffcf5a',5,34)}
   return;
  }
  if(e._gol==='pavio'){entre(e,'hit',1,9);e._aro='#ffffff';if(e._golT<=0)explode(e);return}
  if(d<c.alcance){const a=rumo(e,alvo),r=max(0,d-16);e._vai=[e.x+cos(a)*r,e.y+sin(a)*r];olhar(e,a);fase(e,'salto',c.salto);return}
  let a=atan2(py-e.y,px-e.x)+sin(e._ms*.005+e._sorte*9)*.5;andar(e,e.x+cos(a)*60,e.y+sin(a)*60,e.speed,dt,mult);
 }
 function explode(e){
  const c=CFG.fire_imp;
  for(const p of herois())if(dist(e,p)<c.raio+p.radius*.3)p.takeDmg(e.damage*c.dano);
  estouros.push({x:e.x,y:e.y,ms:0});spawnParts(e.x,e.y,'#ff4400',16,80);spawnParts(e.x,e.y,'#ffcc00',8,55);
  triggerScreenShake(4,170);g.Audio?.reforged?.('rupture');
  e._aro=null;e._explodiu=true;e.dead=true;kills++;if(!e._seco){spawnCoin(e.x,e.y,e.xpVal);rollLootDrop(e.x,e.y)}
 }
 function demon_knight(e,dt,px,py,alvo,mult,heroi){
  const c=CFG.demon_knight;if(!heroi)return encostar(e,px,py,alvo,dt,mult);
  if(e._gol==='arma'){if(e._golT>150)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,3);if(e._golT<=0){fase(e,'varre',c.varre);e._pegou=new Set()}return}
  if(e._gol==='varre'){entre(e,'hit',4,5);deslize(e,c.avanco*mult,dt);bater(e,p=>noArco(e,p,c.lamina,c.cone),e.damage*.8);if(e._golT<=0){fase(e,'ergue',c.ergue);e._marcou=false}return}
  if(e._gol==='ergue'){
   if(!e._marcou&&e._golT<=230){
    // O segundo golpe mira de novo e abre uma trilha de brasa no chão.
    e._marcou=true;e._ang=rumo(e,alvo);olhar(e,e._ang);e._pegou=new Set();
    for(let i=0;i<c.brasas;i++)brota(e,'labareda',e.x+cos(e._ang)*(44+i*c.passo),e.y+8+sin(e._ang)*(44+i*c.passo),e._golT+60+i*90,e.damage*.9,19,p=>marcarElemento(p,'fire',700),.85);
   }
   entre(e,'hit',6,8);if(e._golT<=0)fase(e,'desce',c.desce);return;
  }
  if(e._gol==='desce'){entre(e,'hit',9,10);deslize(e,c.avanco*.7*mult,dt);bater(e,p=>naLinha(e,p,c.lamina,16),e.damage*1.15);if(e._golT<=0){fase(e,'volta',c.volta);triggerScreenShake(3,140)}return}
  if(e._gol==='volta'){entre(e,'hit',11,13);if(e._golT<=0)solta(e);return}
  if(dist(e,alvo)<c.alcance&&e._cd<=0){e._ang=rumo(e,alvo);fase(e,'arma',c.arma);recarrega(e,c.recarga);return}
  andar(e,px,py,e.speed,dt,mult);
 }
 function lava_bat(e,dt,px,py,alvo,mult){
  const c=CFG.lava_bat,d=dist(e,alvo);
  if(e._gol==='arma'){
   if(e._golT>120)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'hit',0,4);
   if(e._golT<=0){const x=e.x+cos(e._ang)*14,y=e.y-14+sin(e._ang)*8;for(const s of [-.4,0,.4])projs.push(new EnemyProj(x,y,e._ang+s,e.damage*.5,'#ff6600','lava'));spawnParts(x,y,'#ff8a35',5,34);fase(e,'cospe',c.cospe)}
   return;
  }
  if(e._gol==='cospe'){entre(e,'hit',5,6);deslize(e,-60*mult,dt);if(e._golT<=0)fase(e,'volta',c.volta);return}
  if(e._gol==='volta'){if(e._pose==='surge')pose(e,'surge',7);else entre(e,'hit',7,9);if(e._golT<=0)solta(e);return}
  if(e._gol==='sobe'){if(e._golT>140)e._ang=rumo(e,alvo);olhar(e,e._ang);entre(e,'surge',0,1);if(e._golT<=0)fase(e,'rasante',c.rasante);return}
  if(e._gol==='rasante'){entre(e,'surge',2,6);deslize(e,c.impulso*mult,dt);if(e._golT<=0)fase(e,'volta',c.volta);return}
  if(e._cd<=0&&d<c.ronda+90&&naTela(e)){
   e._voos=(e._voos||0)+1;e._ang=rumo(e,alvo);recarrega(e,c.recarga);
   if(e._voos%c.cadaRasante===0)fase(e,'sobe',c.sobe);else fase(e,'arma',c.arma);return;
  }
  if(d>c.ronda+80)return andar(e,px,py,e.speed*1.25,dt,mult);
  const a=rumo(alvo,e)+e._lado*.45,r=c.ronda+sin(e._ms*.0024+e._sorte*8)*24;andar(e,alvo.x+cos(a)*r,alvo.y+sin(a)*r*.8,e.speed*1.1,dt,mult);
 }
 const PASSOS={runner_goblin,skeleton,archer_skeleton,shield_orc,corrupt_ent,hungry_wolf,ice_zombie,crystal_golem,wind_specter,sand_worm_small,cultist,obsidian_scorpion,fire_imp,demon_knight,lava_bat};

 /* Devolve true quando o módulo cuidou do movimento neste quadro. */
 function step(e,dt,px,py){
  const f=PASSOS[e.type];if(!f)return false;
  if(e._sorte===undefined){e._sorte=Math.random();e._lado=Math.random()<.5?-1:1;e._cd=500+Math.random()*1300;e._gol=null;e._golT=0;e._ms=Math.random()*4000}
  const outro=e._alvo&&!e._alvo.dead&&!herois().includes(e._alvo)?e._alvo:null,alvo=outro||perto(e);if(!alvo)return true;
  const mult=campaignStatusEffects.updateEnemy(e,dt),ms=dt*1000;if(e.dead)return true;
  e._ms+=ms;e._cd-=ms;if(e._gol)e._golT-=ms;if(e._aviso>0)e._aviso-=ms;
  f(e,dt,px,py,alvo,mult,!outro);
  const w=g.MXWorld;e.x=max(14,min(w.w-14,e.x));e.y=max(205,min(w.h-16,e.y));
  return true;
 }
 /* O escudo do orc segura parte do dano de frente enquanto ele não ataca, e a
    areia abafa quase tudo enquanto o verme viaja por baixo dela. */
 function bloqueia(e,dano){
  if(e.type==='sand_worm_small')return e.burrowState==='burrowing'?dano*CFG.sand_worm_small.couro:dano;
  if(e.type!=='shield_orc'||e._gol||e.frozen||e._lastDamageSource==='summon'||e._lastDamageSource==='pet')return dano;
  const dono=e._lastDamageOwner,frente={right:0,down:PI/2,left:PI,up:-PI/2}[e.dir];
  if(!dono||!Number.isFinite(dono.x)||A(virar(rumo(e,dono)-frente))>CFG.shield_orc.arco)return dano;
  if(!(e._aviso>0)){e._aviso=1100;spawnLevelUpNotice(e.x,e.y-38,'ESCUDO!',0);spawnParts(e.x+cos(frente)*18,e.y+sin(frente)*12,'#dfe8f4',5,44)}
  return dano*CFG.shield_orc.escudo;
 }
 const semToque=e=>e._gol==='volta'||e._gol==='afunda'||e.burrowState==='burrowing';
 /* A lâmina de vento arrasta quem ela acerta; botas pesadas seguram parte. */
 function sopra(p,ang){const k=typeof getCampaignShopKnockbackMultiplier==='function'?getCampaignShopKnockbackMultiplier(p):1;ventos.push({p,x:cos(ang),y:sin(ang),ms:180,vel:CFG.wind_specter.sopro/.18*k})}

 function tick(dt){
  const ms=dt*1000;
  for(const o of coisas){
   const antes=o.ms;o.ms+=ms;
   // Se o dono cai antes, o golpe morre com ele.
   if(antes<0&&o.dono.dead){o.fim=true;continue}
   if(antes<0&&o.ms>=0){spawnParts(o.x,o.y,o.tipo==='espinho'?'#bfeaff':o.tipo==='raiz'?'#7a5a38':'#ffae4a',5,40);if(o.runa)g.Audio?.reforged?.('rupture')}
   if(o.ms>=0&&o.ms<260)for(const p of herois())if(!o.pegou.has(p)&&hypot(p.x-o.x,(p.y+6-o.y)*1.25)<o.raio+p.radius*.5){o.pegou.add(p);p.takeDmg(o.dano);o.efeito?.(p)}
   if(o.ms>VIVE)o.fim=true;
  }
  for(let i=coisas.length-1;i>=0;i--)if(coisas[i].fim)coisas.splice(i,1);
  for(const o of estouros)o.ms+=ms;while(estouros.length&&estouros[0].ms>560)estouros.shift();
  for(const v of ventos){v.ms-=ms;v.p.x+=v.x*v.vel*dt;v.p.y+=v.y*v.vel*dt;clampCampaignEntity(v.p,v.p.radius)}
  while(ventos.length&&ventos[0].ms<=0)ventos.shift();
 }

 /* ── Desenho ── */
 function selo(c,linha,q,x,y,esc=1,vira=false,alfa=1){
  if(!arte?.naturalWidth)return;const w=R(56*esc),h=R(64*esc);
  c.save();c.globalAlpha*=alfa;c.imageSmoothingEnabled=false;c.translate(R(x),R(y));if(vira)c.scale(-1,1);
  c.drawImage(arte,max(0,min(6,q))*56,LINHAS[linha]*64,56,64,-(w>>1),-R(52*esc),w,h);c.restore();
 }
 const caixa=(c,x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),w,h)};
 /* Faixa no chão: duas bordas pontilhadas e um miolo que enche até o golpe. */
 function faixa(c,e,de,al,larg,k,cor,luz){
  const x=cos(e._ang),y=sin(e._ang),cheio=de+(al-de)*k;
  for(let d=de;d<=al;d+=8){for(const s of [-1,1])caixa(c,e.x+x*d-y*larg*s-2,e.y+8+y*d+x*larg*s*.8-1,4,2,cor);if(d<cheio)caixa(c,e.x+x*d-3,e.y+7+y*d,6,3,luz)}
 }
 function leque(c,e,al,cone,k,cor,luz){for(let q=0;q<2;q++){const r=q?al:max(12,al*k),n=8;for(let i=-n;i<=n;i++){const a=e._ang+i/n*cone;caixa(c,e.x+cos(a)*r-2,e.y+8+sin(a)*r*.82-1,q?4:5,2,q?cor:luz)}}}
 const AVISO={
  runner_goblin(c,e,k){if(e._gol==='arma')faixa(c,e,16,66,5,k,'#d9f28a','#f6ffd0')},
  archer_skeleton(c,e){if(e._gol==='mira'&&e._leque)for(const s of [-1,0,1])for(let d=26;d<150;d+=12){const a=e._ang+s*CFG.archer_skeleton.abre;caixa(c,e.x+cos(a)*d-2,e.y+4+sin(a)*d,4,2,'#efe2b4')}},
  shield_orc(c,e,k){if(e._gol==='arma')faixa(c,e,20,CFG.shield_orc.lanca,CFG.shield_orc.largura,k,'#ffb27a','#ffe0b0')},
  hungry_wolf(c,e,k){if(e._gol==='rosna')faixa(c,e,20,124,9,k,'#ffb27a','#ffd9a0')},
  ice_zombie(c,e,k){if(e._gol==='arma')leque(c,e,CFG.ice_zombie.garra*e.scale,CFG.ice_zombie.cone,k,'#8fdcff','#e2fbff')},
  sand_worm_small(c,e,k){
   if(e._gol==='marca'){selo(c,'areia',2+F(k*4.9),e.x,e.y+18,1.5);g.MXPixelFx?.ring(c,e.x,e.y+10,CFG.sand_worm_small.boca,CFG.sand_worm_small.boca*.72,'#ffcf7a',2,.42,k*2)}
   if(e._gol==='arma')leque(c,e,CFG.sand_worm_small.alcance+6,.7,k,'#ffc27a','#ffeab8');
  },
  obsidian_scorpion(c,e,k){if(e._gol==='arma'){const al=CFG.obsidian_scorpion;g.MXPixelFx?.ring(c,e.x+cos(e._ang)*al.ferrao,e.y+8+sin(e._ang)*al.ferrao,al.raio,al.raio*.7,k>.6?'#d8ff7a':'#9fe04a',2,.4,k*3)}},
  fire_imp(c,e,k){if(e._gol==='pavio'){const r=CFG.fire_imp.raio;g.MXPixelFx?.ring(c,e.x,e.y+8,r,r*.74,F(e._ms/70)%2?'#ffe08a':'#ff6a35',3,.3,k*2);g.MXPixelFx?.ring(c,e.x,e.y+8,max(10,r*k),max(7,r*.74*k),'#ffb04a',2,.5,-k*3)}},
  demon_knight(c,e,k){if(e._gol==='arma')leque(c,e,CFG.demon_knight.lamina+6,CFG.demon_knight.cone,k,'#ff8a5a','#ffd0a0')},
  lava_bat(c,e,k){if(e._gol==='sobe')faixa(c,e,20,190,8,k,'#ff8a4a','#ffd27a')},
 };
 function under(c,t){
  for(const e of vivos())if(!e.dead&&e._gol&&AVISO[e.type]&&!e.frozen){c.save();const k=parte(e);c.globalAlpha=.42+.4*k;AVISO[e.type](c,e,k,t);c.restore()}
  for(const o of coisas){
   if(o.runa&&o.ms<260){selo(c,'runa',o.ms<0?F((1+o.ms/o.aviso)*8):6,o.x,o.y+10,1.72);continue}
   if(o.ms<0)selo(c,GOLPE[o.tipo],1+F((1+o.ms/o.aviso)*5.9),o.x,o.y+6,o.esc*1.05,o.vira);
   else selo(c,GOLPE[o.tipo],3,o.x,o.y+6,o.esc*1.05,o.vira,1-o.ms/VIVE);
  }
 }
 /* O que sobe do chão entra na mesma ordem de profundidade dos corpos. */
 function ents(c){
  const l=[];
  for(const o of coisas)if(o.ms>=0)l.push({y:o.y+2,fn(){selo(c,o.tipo,F(o.ms/VIVE*7),o.x,o.y+4,o.esc,o.vira)}});
  for(const o of estouros)l.push({y:o.y+4,fn(){
   const k=o.ms/560,im=g.MXShipGround?.imagem('estouro_'+min(6,F(k*7))),r=CFG.fire_imp.raio;
   if(k<.5){c.save();c.globalAlpha=1-k*2;g.MXPixelFx?.ring(c,o.x,o.y+8,r*(.5+k),r*(.5+k)*.7,'#ffd08a',3,.45,.9);c.restore()}
   if(im?.naturalWidth){c.save();c.imageSmoothingEnabled=false;c.drawImage(im,R(o.x-54),R(o.y-72),108,108);c.restore()}
  }});
  return l;
 }
 g.MXBestiario={CFG,LINHAS,TIPOS:Object.freeze(Object.keys(PASSOS)),step,bloqueia,semToque,sopra,tick,under,ents,coisas,reset(){coisas.length=0;estouros.length=0;ventos.length=0}};
})(globalThis);
