import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { readGameHtml } from './lib/game-html.cjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const html=readGameHtml().replace(/\r\n/g,'\n');
const weaponData=fs.readFileSync(path.join(root,'src','weapons','weapon-data.js'),'utf8').replace(/\r\n/g,'\n');
const necromancerData=fs.readFileSync(path.join(root,'src','classes','necromancer','necromancer-data.js'),'utf8').replace(/\r\n/g,'\n');
const shopSource=fs.readFileSync(path.join(root,'src','shop','shop-system.js'),'utf8').replace(/\r\n/g,'\n');
const uiSource=fs.readFileSync(path.join(root,'src','ui','menu-codex-system.js'),'utf8').replace(/\r\n/g,'\n');
const pageSource=`${html}\n${shopSource}\n${uiSource}`;
const weaponSource=`${pageSource}\n${weaponData}\n${necromancerData}`;
const statusSource=fs.readFileSync(path.join(root,'src','combat','status-effects.js'),'utf8').replace(/\r\n/g,'\n');
const combatSource=fs.readFileSync(path.join(root,'src','combat','combat-system.js'),'utf8').replace(/\r\n/g,'\n');
const weaponIds={
  mage:['mage_fire_staff','mage_lightning_staff','mage_ice_staff','mage_arcane_staff','mage_poison_staff','mage_shadow_staff','mage_solar_staff','mage_wind_staff'],
  warrior:['warrior_longsword','warrior_greatsword','warrior_spear','warrior_warhammer','warrior_warshield','warrior_twinblades','warrior_chainblade','warrior_spikedmace'],
  archer:['archer_shortbow','archer_longbow','archer_crossbow','archer_poisonbow','archer_explosivebow','archer_ricochetbow','archer_frostbow','archer_thunderbow'],
  viking:['viking_waraxe','viking_twinaxes','viking_throwingaxe','viking_stormhammer','viking_bloodaxe','viking_frostaxe','viking_nordicspear','viking_colossalaxe'],
  necromancer:['necromancer_dead_staff','necromancer_profane_grimoire','necromancer_soul_scythe','necromancer_cursed_skull','necromancer_spectral_lantern','necromancer_bone_totem','necromancer_corrupted_heart','necromancer_death_bell']
};

function assert(ok,message){if(!ok)throw new Error(message);}
function pngSize(file){
  const data=fs.readFileSync(file);
  assert(data.subarray(1,4).toString()==='PNG',`PNG inválido: ${path.basename(file)}`);
  return [data.readUInt32BE(16),data.readUInt32BE(20),data.length];
}
// Fração de pixels visíveis (alfa > 0) de um PNG RGBA 8 bits sem entrelaçamento.
// A pixel art comprime muito, então o tamanho do arquivo não diz se o ícone está vazio.
function pngCoverage(file){
  const data=fs.readFileSync(file),idat=[];
  const w=data.readUInt32BE(16),h=data.readUInt32BE(20),depth=data[24],type=data[25];
  if(depth!==8||type!==6)return 1;
  for(let o=8;o<data.length;){const len=data.readUInt32BE(o),t=data.toString('ascii',o+4,o+8);if(t==='IDAT')idat.push(data.subarray(o+8,o+8+len));o+=12+len;}
  const raw=zlib.inflateSync(Buffer.concat(idat)),row=w*4,prev=Buffer.alloc(row),cur=Buffer.alloc(row);
  let seen=0;
  for(let y=0;y<h;y++){
    const f=raw[y*(row+1)],line=raw.subarray(y*(row+1)+1,(y+1)*(row+1));
    for(let i=0;i<row;i++){
      const a=i>=4?cur[i-4]:0,b=prev[i],c=i>=4?prev[i-4]:0;
      const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);
      cur[i]=(line[i]+[0,a,b,(a+b)>>1,pa<=pb&&pa<=pc?a:pb<=pc?b:c][f])&255;
    }
    for(let i=3;i<row;i+=4)if(cur[i])seen++;
    cur.copy(prev);
  }
  return seen/(w*h);
}

const ids=Object.values(weaponIds).flat();
assert(ids.length===40&&new Set(ids).size===40,'A lista deve conter 40 armas únicas.');
for(const id of ids){
  assert(weaponSource.includes(`['${id}'`)||weaponSource.includes(`"${id}"`),`Arma ausente das definições: ${id}`);
  const file=path.join(root,'assets','weapons',`${id}.png`);
  assert(fs.existsSync(file),`Ícone ausente: ${id}.png`);
  const [width,height,bytes]=pngSize(file);
  assert(width===320&&height===320,`Dimensão incorreta em ${id}.png: ${width}x${height}`);
  assert(bytes>800&&pngCoverage(file)>0.08,`Ícone parece vazio: ${id}.png`);
}

const requiredSnippets=[
  'function campaignWeaponIconHtml(',
  'campaign-weapon-medallion',
  "const icon={weaponType:def.id};",
  "collIconHtml({weaponType:w.id},54)",
  "campaignWeaponIconHtml(def.id,52,'campaign-weapon-art-hud',RARITY_COLORS[w.rarity])",
  "campaignWeaponIconHtml(w.type,46,'campaign-weapon-art-inventory',rc)",
  "campaignWeaponIconHtml(item.wtype,104,'campaign-weapon-art-shop',rarCol)",
  "campaignWeaponIconHtml(w.type,22,'campaign-weapon-art-shop-label',RARITY_COLORS[w.rarity])",
  'shopPool[i]=null; shopLocked[i]=false;\n  renderShopInventory();',
  '<script src="src/combat/status-effects.js"></script>',
  '<script src="src/combat/combat-system.js"></script>',
  'function markEnemyWeaponStatus(',
  'return campaignStatusEffects.markEnemy(target,source,duration);',
  "markEnemyWeaponStatus(target,weapon);",
  'drawEnemyStatusFx(petBoss,t)'
];
for(const snippet of requiredSnippets)assert(pageSource.includes(snippet),`Integração ausente: ${snippet}`);

// Os quatro chefes principais passam por desenharChefe(), que silencia o
// rotulo flutuante quando o painel do topo cobre aquele chefe. O efeito
// elemental continua obrigatorio — o que se verifica e' que cada um chega
// la' e que o helper de fato aplica o efeito, e nao o texto da chamada.
assert(/function desenharChefe\(chefe,t\)\{[\s\S]*?drawEnemyStatusFx\(chefe,t\);/.test(pageSource),
  'desenharChefe() deve aplicar drawEnemyStatusFx no chefe');
for(const boss of ['bossOrc','bossSkel','bossSpider','bossMajor'])
  assert(pageSource.includes(`desenharChefe(${boss},t)`),`Integração ausente: ${boss} não passa por desenharChefe`);
for(const snippet of [
  "markEnemy(target,'ice',duration);",
  "markEnemy(target,'poison',duration);",
  "markEnemy(target,'fire',duration);",
  'updateFrozen,updateEnemy',
]) assert(statusSource.includes(snippet),`Contrato elemental ausente do módulo: ${snippet}`);
assert(combatSource.includes("markEnemyStatus(linkedEnemy,'electric');"),'Contrato elemental ausente: Elo de Plasma elétrico.');
// O desenho de cada elemento vive em body-fx.js: todos precisam de cor, e cada estado, de corpo e partícula.
const bodyFx=fs.readFileSync(path.join(root,'src','rendering','body-fx.js'),'utf8');
const tons=bodyFx.match(/const TOM=\{([\s\S]*?)\};/)[1];
for(const element of ['fire','ice','electric','poison','shadow','arcane','solar','wind','blood','physical']){
  assert(new RegExp(`\\b${element}:\\[`).test(tons),`Feedback visual ausente: ${element}`);
  if(element!=='physical')assert(bodyFx.split(`q==='${element}'`).length>=4,`Elemento sem contorno, cor ou partícula: ${element}`);
}

console.log(`OK: ${ids.length} ícones 320x320, círculos manuais no HUD/Códex/loja e feedback elemental em inimigos e chefes.`);
