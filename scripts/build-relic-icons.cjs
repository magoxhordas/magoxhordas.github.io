// Gera assets/icons/relics/*.svg a partir de src/ui/vigil-icons.js.
// Cada relíquia ganha o desenho do que ela é. Quando duas usam o mesmo objeto,
// o material muda (coração de sangue, de ouro ou de aço) para que nenhuma se repita.
// Uso: node scripts/build-relic-icons.cjs
const fs=require('node:fs'),path=require('node:path');
const Icons=require('../src/ui/vigil-icons.js');
const RELICS={
 archer_eagle_eye:['eye',{soul:'gold'}],archer_hunter_sight:['target'],archer_hunter_steps:['boot',{wood:'leaf'}],
 archer_precision_medallion:['medal'],archer_reinforced_quiver:['quiver'],archer_serrated_tip:['tip'],
 archer_shooter_glove:['glove'],archer_wind_feather:['feather'],
 mage_arcane_core:['star',{gold:'violet'}],mage_arcane_eye:['eye',{soul:'violet'}],mage_arcane_hourglass:['time'],mage_astral_cloak:['cloak'],
 mage_elemental_orb:['orb'],mage_mana_fragment:['gem'],mage_rune_circle:['rune',{soul:'violet'}],mage_spellbook:['livro'],
 necromancer_blood_pact:['drop',{soul:'blood'}],necromancer_command_dead:['cranio',{soul:'leaf'}],necromancer_corpse_master:['coffin'],
 necromancer_last_breath:['ghost'],necromancer_profane_army:['skulls'],necromancer_reinforced_bones:['bone'],
 necromancer_soul_harvest:['scythe'],necromancer_soul_reservoir:['potion'],
 universal_agile_gloves:['glove',{wood:'leaf'}],universal_combat_ration:['stew'],universal_golden_clover:['clover'],
 universal_light_boots:['boot',{wood:'bone'}],universal_luck_amulet:['amulet'],universal_merchant_bag:['pouch'],
 universal_red_heart:['heart'],universal_runic_magnet:['magnet'],
 viking_berserker_fury:['axe'],viking_blood_rune:['rune',{soul:'blood'}],viking_frozen_beard:['snow'],viking_mead_mug:['mug'],
 viking_odin_eye:['eye',{soul:'blood'}],viking_thor_totem:['hammer'],viking_valhalla_heart:['heart',{blood:'gold'}],viking_war_horn:['horn'],
 warrior_broken_shield:['shield'],warrior_gauntlet:['fist'],warrior_guardian_medallion:['medal',{gold:'steel'}],
 warrior_heavy_boots:['boot',{wood:'steel'}],warrior_iron_emblem:['emblem'],warrior_reinforced_plate:['armor'],
 warrior_titan_heart:['heart',{blood:'steel'}],warrior_whetstone:['whetstone']
};
if(require.main===module){
 const out=path.join(__dirname,'..','assets','icons','relics');
 fs.mkdirSync(out,{recursive:true});
 const seen=new Map();
 for(const [id,[glyph,swap]] of Object.entries(RELICS)){
  if(!Icons.has(glyph))throw new Error('sem desenho: '+glyph);
  const svg=Icons.file(glyph,96,swap);
  if(seen.has(svg))throw new Error(id+' repete o desenho de '+seen.get(svg));
  seen.set(svg,id);
  fs.writeFileSync(path.join(out,id+'.svg'),svg);
 }
 console.log('OK: '+Object.keys(RELICS).length+' relíquias em assets/icons/relics, todas diferentes');
}
module.exports=RELICS;
