// As invocacoes do Necromante reutilizam os modelos detalhados dos inimigos,
// mas recebem paletas exclusivas e leitura visual profana. Assim continuam
// reconheciveis em combate sem parecerem inimigos comuns do mesmo bioma.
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
// Antes eram ~120 retangulos por aliado por quadro, e quatro dos seis tipos saiam na
// metade do tamanho porque a escala era arredondada de 1,4 para 1.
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
  const modelo=summon&&NECRO_CORPO[summon.type];
  if(!modelo)return false;
  const g=renderCtx,P=MXPixelFx,tipo=summon.type,parado=MXWorld.cfg.motion;
  const quadro=Math.floor((summon.visualTime||0)/(summon.moving?115:210))%3;
  const flip=summon.facing==='left',lado=flip?-1:1,attacking=(summon.attackAnim||0)>0;
  const longe=tipo==='spirit'||tipo==='skeleton_archer';
  const golpe=attacking?1-Math.min(1,summon.attackAnim/(longe?320:240)):0;
  const x=Math.round(summon.x),pe=Math.round(summon.y)+13;
  const bob=parado?0:Math.round(tipo==='spirit'?Math.sin(time*.005+summon.phase)*3-4:Math.sin(time*.004+summon.phase)*.7);
  const nasce=1-Math.max(0,Math.min(1,(summon.spawnAnim||0)/420));
  MXActors?.companion(g,summon.x,summon.y,time,attacking,summon.color);

  g.save();g.imageSmoothingEnabled=false;
  const alfa=g.globalAlpha;
  // Sombra e marca de aliado no chao.
  g.globalAlpha=alfa*.36;P.box(g,x-11,pe-2,22,3,'#05040b');P.box(g,x-8,pe-3,16,5,'#05040b');
  g.globalAlpha=alfa*.6;P.ring(g,x,pe-1,14,5,'#25b887',1,.5,parado?0:time*.0009+summon.phase,8);
  if(nasce<1){
    // Maos de terra: o aliado sai do chao em vez de aparecer pronto.
    g.globalAlpha=alfa*(1-nasce);P.ring(g,x,pe-1,6+16*nasce,3+5*nasce,'#7dffc4',2,.4,nasce*2,9);
    for(let i=0;i<6;i++){const d=P.sorte(summon.phase,i)*2-1;P.box(g,x+d*(7+9*nasce),pe-Math.sin(nasce*Math.PI)*(6+8*P.sorte(summon.phase,i+9)),2,2,i%2?'#465067':'#25b887');}
  }
  g.globalAlpha=alfa;

  const corpo=c=>{
    c.save();c.imageSmoothingEnabled=false;
    if(tipo==='spirit')c.globalAlpha*=.86;
    const im=necroQuadro(tipo+quadro,modelo.grade()[quadro],modelo.paleta),k=modelo.escala;
    const visto=nasce<1?Math.max(1,Math.round(im.height*nasce)):im.height;
    // Passo a frente no golpe, com os pes no mesmo lugar.
    const avanco=attacking&&!longe&&!parado?Math.round(Math.sin(golpe*Math.PI)*4)*lado:0;
    c.translate(x+avanco,pe+bob);if(flip)c.scale(-1,1);
    c.drawImage(im,0,0,im.width,visto,-im.width*k/2,-visto*k,im.width*k,visto*k);
    c.restore();
    if(nasce<1)return;
    const mx=x+avanco+lado*11,my=pe+bob-13;
    if(tipo==='skeleton_warrior'||tipo==='death_knight'){
      const cavaleiro=tipo==='death_knight',n=cavaleiro?19:15;
      const a=attacking?-2.2+golpe*2.5:-1.15,dx=Math.cos(a)*lado,dy=Math.sin(a);
      P.line(c,mx-dx*4,my-dy*4,mx+dx*n,my+dy*n,cavaleiro?5:4,'#100a18');
      P.line(c,mx,my,mx+dx*n,my+dy*n,cavaleiro?3:2,cavaleiro?'#975ad0':'#b9adc4');
      P.line(c,mx,my,mx+dx*(n-1),my+dy*(n-1),1,cavaleiro?'#f0dcff':'#ffffff');
      P.line(c,mx-dy*4,my+dx*4,mx+dy*4,my-dx*4,2,'#68408a');
    }else if(tipo==='skeleton_archer'){
      const puxa=attacking?Math.round(5*(1-golpe)):1;
      for(let i=-9;i<=9;i++){const u=Math.round(5*Math.sqrt(1-(i/9.5)**2));P.box(c,mx+lado*u-1,my+i,3,1,'#100a18');P.box(c,mx+lado*u,my+i,1,1,Math.abs(i)<3?'#e2b765':'#a774dc');}
      P.line(c,mx,my-9,mx-lado*puxa,my,1,'#eadfff');P.line(c,mx-lado*puxa,my,mx,my+9,1,'#eadfff');
    }
  };
  MXBodyFx.paint(summon,g,time,corpo,{lado:44,cima:50,baixo:26,pe:13});

  if(attacking&&nasce>=1){
    const alvo=summon.target,ang=alvo?Math.atan2(alvo.y-summon.y,alvo.x-summon.x):flip?Math.PI:0;
    if(longe&&alvo){
      // Flecha ou fio de alma voando ate o alvo.
      const k=Math.min(1,golpe*1.5),ox=x+lado*8,oy=pe-16,u=ox+(alvo.x-ox)*k,v=oy+(alvo.y-oy)*k;
      if(golpe<.67){
        const dx=Math.cos(ang),dy=Math.sin(ang);
        if(tipo==='spirit'){
          for(let i=0;i<5;i++){g.globalAlpha=alfa*(1-i*.18);P.box(g,u-dx*i*5-2+Math.sin(time*.02+i)*2,v-dy*i*5-2,5-i,5-i,i?'#25b887':'#f0fff8');}
        }else{P.line(g,u-dx*13,v-dy*13,u,v,3,'#100a18');P.line(g,u-dx*13,v-dy*13,u,v,1,'#d9c8a0');P.box(g,u-1,v-1,3,3,'#7dffc4');}
        g.globalAlpha=alfa;
      }
    }else if(!longe){
      const forte=tipo==='death_knight'||tipo==='abomination',r=forte?25:20;
      const cor=tipo==='death_knight'?'#975ad0':'#25b887',n=tipo==='reanimated'?3:1;
      for(let i=0;i<n;i++)P.slash(g,x+Math.cos(ang)*4,pe-13+Math.sin(ang)*4,r-i*5,ang,n>1?1.5:2.1,n>1?2:forte?6:4,golpe,cor,'#e6fff4');
    }
  }
  g.restore();return true;
}

NecromancerSystem.configure({
  getTargets:()=>allTargets(enemies),
  getPlayers:()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(Boolean),
  getGlobalAttackSpeedBonus:owner=>getCampaignShopAttackSpeedBonus(owner)+(typeof getBlessingAttackSpeedBonus==='function'?getBlessingAttackSpeedBonus(owner):0),
  getGlobalCritChance:owner=>(typeof getBlessingCritChance==='function'?getBlessingCritChance(owner):(owner?.cardEffects?.critChance||0))+getCampaignShopCritBonus(owner),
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
