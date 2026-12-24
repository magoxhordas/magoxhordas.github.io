// Liga o sistema do Necromante ao jogo. O exercito tem arte propria, em
// necromancer-army.js; as grades abaixo sao a reserva enquanto a folha baixa:
// modelos dos inimigos com paleta profana, para o aliado nunca ficar invisivel.
const PAL_NECRO_SKELETON={
  'X':'#100a18','W':'#d2c8d8','w':'#91849c','s':'#5c5068',
  'E':'#7dff8a','i':'#d7ffd8','A':'#443052','a':'#2b1d38',
  'C':'#68408a','c':'#352044','Y':'#b486f4','R':'#541c69','r':'#2d103a',
};
const PAL_NECRO_SPIRIT={
  'B':'#6e3aa3','b':'#4b247a','D':'#2b163f','d':'#9f75d7',
  'L':'#d9c7ff','l':'#b99ae8','E':'#8dffba','e':'#d7ffe5','i':'#ffffff',
  'T':'#3f1d65','t':'#67339a','W':'#cbb2ff','w':'#eadfff',
  'G':'#24103d','g':'#160929','X':'#0b0612','x':'#160b22','A':'#7e4eb4','a':'#a679d2',
};
const PAL_NECRO_REANIMATED={
  'F':'#9b92aa','f':'#6d637b','D':'#493b59','d':'#31263d','H':'#211429','h':'#170d1e',
  'E':'#7dff8a','e':'#45d965','i':'#ddffe2','B':'#4a2b65','b':'#342047',
  'R':'#5e1e66','r':'#391040','T':'#25172f','t':'#160d1d','W':'#c6bdd0','w':'#8c8196',
  'S':'#a774dc','s':'#72449e','N':'#d2b5ef','n':'#9c72c4','G':'#1b1025','g':'#110919','X':'#09050d','x':'#12091a',
};
const PAL_NECRO_ABOMINATION={
  'X':'#0b0710','Q':'#493456','q':'#30233b','D':'#1c1225','M':'#6b4c78','m':'#4a3458',
  'E':'#7dff8a','e':'#36d75f','i':'#e0ffe4','W':'#d1c5d7','w':'#90849a','B':'#321d3e','b':'#1e1128',
};
const PAL_NECRO_DKNIGHT={
  'A':'#2a1638','a':'#44245a','D':'#120a1b','d':'#60347b','P':'#7441a4','p':'#975ad0','Q':'#b47aef',
  'S':'#cfc6d8','s':'#8f8499','M':'#665d70','E':'#7dff8a','e':'#baffc2','i':'#ffffff',
  'H':'#170d20','h':'#0c0711','C':'#623374','c':'#3b1c49','G':'#464052','g':'#2b2635',
  'T':'#1a101f','t':'#0d0811','X':'#08050c','x':'#030205',
};

// Cada quadro vira uma imagem pequena na primeira vez que aparece; depois e so copiar.
const _necroQuadros=new Map();
function necroQuadro(nome,grade,paleta){
  let cv=_necroQuadros.get(nome);
  if(cv)return cv;
  cv=document.createElement('canvas');cv.width=grade[0].length;cv.height=grade.length;
  const c=cv.getContext('2d');
  grade.forEach((linha,y)=>{
    for(let x=0;x<linha.length;x++){const cor=paleta[linha[x]];if(cor){c.fillStyle=cor;c.fillRect(x,y,1,1);}}
  });
  _necroQuadros.set(nome,cv);return cv;
}
// Os sprites dos inimigos carregam depois deste arquivo: por isso sao funcoes.
const NECRO_CORPO={
  skeleton_warrior:{grade:()=>SKL_DOWN,paleta:PAL_NECRO_SKELETON,escala:2},
  skeleton_archer:{grade:()=>SKL_DOWN,paleta:PAL_NECRO_SKELETON,escala:2},
  spirit:{grade:()=>SPECTER_SPR,paleta:PAL_NECRO_SPIRIT,escala:2},
  abomination:{grade:()=>TRL_DOWN,paleta:PAL_NECRO_ABOMINATION,escala:2.5},
  death_knight:{grade:()=>DKNIGHT_SPR,paleta:PAL_NECRO_DKNIGHT,escala:2},
  reanimated:{grade:()=>SNOW_ZOMBIE,paleta:PAL_NECRO_REANIMATED,escala:2},
};

function drawNecromancerSummon(renderCtx,summon,time){
  if(globalThis.MXExercito?.desenha(renderCtx,summon,time))return true;
  // Reserva: a folha ainda esta' baixando. Quem caiu simplesmente some.
  const modelo=summon&&NECRO_CORPO[summon.type];
  if(!modelo||summon.queda>=0)return false;
  const g=renderCtx,quadro=Math.floor((summon.visualTime||0)/(summon.moving?115:210))%3;
  const im=necroQuadro(summon.type+quadro,modelo.grade()[quadro],modelo.paleta),k=modelo.escala;
  const x=Math.round(summon.x),pe=Math.round(summon.y)+13,nasce=1-Math.max(0,Math.min(1,(summon.spawnAnim||0)/420));
  const visto=Math.max(1,Math.round(im.height*nasce));
  g.save();g.imageSmoothingEnabled=false;
  MXBodyFx.paint(summon,g,time,c=>{
    c.save();c.imageSmoothingEnabled=false;c.translate(x,pe);if(summon.facing==='left')c.scale(-1,1);
    c.drawImage(im,0,0,im.width,visto,-im.width*k/2,-visto*k,im.width*k,visto*k);c.restore();
  },{lado:44,cima:50,baixo:26,pe:13});
  g.restore();return true;
}

NecromancerSystem.configure({
  getTargets:()=>allTargets(enemies),
  getPlayers:()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(Boolean),
  getGlobalAttackSpeedBonus:owner=>getCampaignShopAttackSpeedBonus(owner)+(typeof getBlessingAttackSpeedBonus==='function'?getBlessingAttackSpeedBonus(owner):0),
  getGlobalCritChance:owner=>(typeof getBlessingCritChance==='function'?getBlessingCritChance(owner):(owner?.cardEffects?.critChance||0))+getCampaignShopCritBonus(owner),
  servo:true,
  modifyDamage:(owner,target,damage,meta)=>{
    let result=typeof campaignModifyOutgoingDamage==='function'?campaignModifyOutgoingDamage(owner,target,damage):damage;
    if(meta?.summoned&&typeof applyBlessingSummonDamage==='function')result=applyBlessingSummonDamage(owner,target,result,meta);
    return result;
  },
  spawnParts:(...args)=>spawnParts(...args),
  notifyDamage:(owner,target,damage,meta)=>{
    if(meta?.summoned&&typeof notifyBlessingSummonDamageResolved==='function')notifyBlessingSummonDamageResolved(owner,target,damage,meta);
    if(meta?.summoned&&typeof RunStats!=='undefined'&&damage>0)RunStats.recordDamage({playerIndex:owner?.idx||0,hpBefore:damage,hpAfter:0,amount:damage,sourceType:'summon',sourceId:meta.weaponType||'necromancer_summon',sourceName:'Invocações',targetType:target?.type||'enemy',attackEventId:null});
  },
  notifyHit:(owner,target,damage,weapon)=>{if(typeof notifyBlessingHit==='function')notifyBlessingHit(owner,target,damage,weapon);},
  prepareArt:()=>globalThis.MXExercito?.preparar(),
  drawSummon:(renderCtx,summon,time)=>drawNecromancerSummon(renderCtx,summon,time),
  drawTotem:(renderCtx,totem,time,parte)=>{
    if(parte==='chao')return MXTotem.chao(renderCtx,totem,time);
    MXTotem.corpo(renderCtx,totem,time);MXTotem.lascas(renderCtx,totem);
  },
  onSummonHit:(summon,target)=>MXBodyFx.golpe(summon,{forca:1,el:'shadow',ang:Math.atan2(summon.y-target.y,summon.x-target.x)}),
  playSfx:name=>{
    const methods={soul:'sfxNecroSoul',summon:'sfxNecroSummon',curse:'sfxNecroCurse',scythe:'sfxNecroScythe',bell:'sfxNecroBell'};
    const method=methods[name];if(method&&typeof Audio?.[method]==='function')Audio[method]();
  },
});
