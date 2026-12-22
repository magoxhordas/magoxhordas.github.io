// Cultista: a bola de fogo acerta quem fica parado, erra quem anda de lado e voa igual em 60 e 120 Hz.
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const ARQUIVO=process.argv[2]||'src/enemies/enemy-projectiles.js';
let checagens=0;
const ok=(c,m)=>{assert.ok(c,m);checagens++;};
let agora=0;
const ctx=vm.createContext({Math,Date:{now:()=>agora},ctx:{},spawnParts(){},marcarElemento(){},MXWorld:{w:4000,h:4000}});
vm.runInContext(fs.readFileSync(ARQUIVO,'utf8')+'\nglobalThis.Bola=HomingFireball;',ctx);

// O herói anda a 118 (o mais lento do elenco). Devolve se a bola acertou e por onde ela passou.
function voo({hz,dist,angulo=null,vel=118}){
  agora=0;
  const heroi={x:2000,y:2000,radius:16,dead:false,dano:0,takeDmg(d){this.dano+=d;}};
  const bola=new ctx.Bola(2000+dist,2000,heroi,10),dt=1/hz,pontos=[];
  for(let i=0;i<hz*4&&!bola.dead;i++){
    agora+=dt*1000;
    if(angulo!==null){heroi.x+=Math.cos(angulo)*vel*dt;heroi.y+=Math.sin(angulo)*vel*dt;}
    bola.update(dt);if(bola.dead)break;
    if((i+1)%(hz/10)===0)pontos.push([bola.x,bola.y]);
    bola.hitPlayer(heroi);
  }
  return {acertou:heroi.dano>0,pontos,ms:agora};
}

const resumo={};
for(const hz of [60,120]){
  for(const dist of [120,200,280])ok(voo({hz,dist}).acertou,`${hz} Hz: parado a ${dist} precisa ser acertado`);
  let escapou=0,total=0;
  for(const dist of [160,200,240,280])for(const a of [Math.PI/2,-Math.PI/2,Math.PI/2+.3,-Math.PI/2-.3]){total++;if(!voo({hz,dist,angulo:a}).acertou)escapou++;}
  resumo[hz]=`${escapou}/${total}`;
  if(!process.argv[2])ok(escapou===total,`${hz} Hz: quem anda de lado precisa escapar (${escapou}/${total})`);
  ok(voo({hz,dist:200}).ms<=3000,`${hz} Hz: a bola ficou tempo demais no ar`);
}
if(process.argv[2])console.log('Escapes andando de lado:',resumo);
else{
  const a=voo({hz:60,dist:280,angulo:Math.PI/2}).pontos,b=voo({hz:120,dist:280,angulo:Math.PI/2}).pontos;
  for(let i=0;i<Math.min(a.length,b.length);i++)ok(Math.hypot(a[i][0]-b[i][0],a[i][1]-b[i][1])<3,`o voo muda com a taxa de quadros no ponto ${i}`);
  const golpes=fs.readFileSync('src/enemies/bestiario.js','utf8');
  // A recarga sorteada vai de 85% a 125% do valor da tabela.
  const recarga=Number(golpes.match(/cultist:Object\.freeze\(\{[^}]*recarga:(\d+)/)?.[1])*.85;
  ok(recarga>=2600,`o Cultista voltou a atirar rápido demais: ${recarga}`);
  console.log(`OK: bola do Cultista acerta parado, erra quem desvia e voa igual em 60 e 120 Hz (${checagens} verificações).`);
}
