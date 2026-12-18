// ══════════════════════════════════════════════════════════════════
// [COOK-MINI] Minigame da cozinha: barra de timing + qualidade.
// As receitas, os custos e a aplicacao dos buffs continuam os mesmos;
// a qualidade so multiplica o efeito declarado pela receita.
// ══════════════════════════════════════════════════════════════════
window.CookMinigame = (function(){
  const T = {recipe:null,replaceId:null,cost:null,raf:null,pos:0,dir:1,rodando:false,vel:1.55};
  function faixas(){ return CampProgressionSystem.qualityBands(); }
  function efeitoDaQualidade(r,faixa){ return CampProgressionSystem.buildMealEffect(r,faixa); }
  function textoEfeito(ef){
    const L={hp_restore:v=>'+'+v+' de vida na largada',
             dmg_mult:v=>'+'+Math.round((v-1)*100)+'% de dano',
             speed_mult:v=>'+'+Math.round((v-1)*100)+'% de velocidade',
             dodge_bonus:v=>'+'+Math.round(v*100)+'% de esquiva',
             damage_reduction:v=>Math.round(v*100)+'% de redução de dano',
             xp_mult:v=>'+'+Math.round((v-1)*100)+'% de XP',
             max_hp_flat:v=>'+'+v+' de vida máxima',
             max_hp_mult:v=>'+'+Math.round((v-1)*100)+'% de vida máxima',
             kill_heal_flat:v=>'cura '+v+' HP por abate',
             kill_heal_cd:v=>'recarga de '+(v/1000).toFixed(1)+'s',
             elite_kill_heal_ratio:v=>'cura '+Math.round(v*100)+'% por Elite',
             elite_kill_heal_cd:v=>'recarga de '+(v/1000).toFixed(1)+'s',
             lifesteal:v=>'cura '+v+' HP por abate',
             regen_per_wave:v=>'+'+Math.round(v*100)+'% de regeneração por onda'};
    return Object.entries(ef).map(([k,v])=>L[k]?L[k](v):k+': '+v).join(' · ');
  }

  function desenhar(){
    const cv=document.getElementById('cm-canvas'); if(!cv) return;
    const c=cv.getContext('2d'), W=cv.width, H=cv.height;
    c.clearRect(0,0,W,H);
    const bx=10, bw=W-20, by=18, bh=26, cx=bx+bw/2;
    c.fillStyle='#08120a'; c.fillRect(bx,by,bw,bh);
    // faixas, da mais larga para a mais estreita
    const bands=faixas();
    for(let i=bands.length-1;i>=0;i--){
      const f=bands[i], w=bw*f.ate;
      c.fillStyle=f.cor+(i===0?'55':i===1?'33':'1c');
      c.fillRect(cx-w/2,by,w,bh);
      c.strokeStyle=f.cor+'88'; c.lineWidth=1;
      c.strokeRect(cx-w/2+.5,by+.5,w-1,bh-1);
    }
    c.strokeStyle='#1e3a24'; c.lineWidth=2; c.strokeRect(bx,by,bw,bh);
    // marcador
    const mx=cx+T.pos*(bw/2);
    c.fillStyle='#ffffff'; c.fillRect(mx-2,by-7,4,bh+14);
    c.fillStyle='#ffd23a'; c.fillRect(mx-1,by-7,2,bh+14);
    // rotulos
    c.font='bold 9px Courier New'; c.textAlign='center';
    c.fillStyle='#ffd23a'; c.fillText('PERFEITO',cx,by+bh+15);
    c.fillStyle='#7de89a';
    c.fillText('BOM',cx-bw*.20,by+bh+15); c.fillText('BOM',cx+bw*.20,by+bh+15);
    c.textAlign='left';
  }

  function passo(){
    if(!T.rodando) return;
    T.raf=requestAnimationFrame(passo);
    T.pos+=T.dir*T.vel*(1/60);
    if(T.pos>=1){T.pos=1;T.dir=-1;} else if(T.pos<=-1){T.pos=-1;T.dir=1;}
    desenhar();
  }

  function abrir(id,replaceId=null){
    const r=(typeof COOKING_RECIPES!=='undefined')?COOKING_RECIPES.find(x=>x.id===id):null;
    if(!r||!CampProgressionSystem.recipeUnlocked(r)) return false;
    const cost=CampProgressionSystem.recipeCost(r);
    if(!CampProgressionSystem.canAfford(cost)) return false;
    T.recipe=r;T.replaceId=replaceId;T.cost=cost;T.pos=-1;T.dir=1;T.rodando=true;
    // receita mais rara, barra mais rapida
    T.vel = r.rarity==='mistica'?2.15 : r.rarity==='rara'?1.85 : 1.55;
    document.getElementById('cm-nome').textContent=r.name;
    document.getElementById('cm-sub').textContent='Pare no centro para o ponto perfeito';
    document.getElementById('cm-hint').style.display='';
    document.getElementById('cm-hint').textContent='[ESPAÇO] para acertar';
    document.getElementById('cm-resultado').style.display='none';
    document.getElementById('cookmini').classList.add('open');
    desenhar();T.raf=requestAnimationFrame(passo);return true;
  }

  function bater(){
    if(!T.rodando) return;
    T.rodando=false; if(T.raf){cancelAnimationFrame(T.raf);T.raf=null;}
    const r=T.recipe,desvio=Math.abs(T.pos),bands=faixas();
    const faixa=bands.find(f=>desvio<=f.ate)||bands[bands.length-1];
    const ef=efeitoDaQualidade(r,faixa);
    // O custo só é pago depois do acerto. Fechar/cancelar nunca consome ingredientes.
    if(!CampProgressionSystem.consume(T.cost)){
      showInvNotif('Ingredientes insuficientes. Nada foi consumido.');fechar();return;
    }
    if(T.replaceId) activeCookingBuffs=activeCookingBuffs.filter(b=>b.id!==T.replaceId);
    activeCookingBuffs=activeCookingBuffs.filter(b=>b.id!==r.id);
    activeCookingBuffs.push({id:r.id, name:r.name+' ('+faixa.q.toLowerCase()+')',
                             icon:r.icon,pixelIcon:r.pixelIcon,effect:ef,qualidade:faixa.q});
    if(typeof AchievementSystem!=='undefined')AchievementSystem.notify('cookingResult',{quality:faixa.q,recipeId:r.id});
    CampProgressionSystem.setPreparedMeals(activeCookingBuffs);
    if(typeof savePersistentData==='function')savePersistentData(true);
    const qEl=document.getElementById('cm-qualidade');
    qEl.textContent=faixa.q; qEl.style.color=faixa.cor;
    document.getElementById('cm-efeito').innerHTML=
      textoEfeito(ef)+(faixa.bonus?'<br><span style="color:#ffd23a">+ efeito extra do prato perfeito</span>':'');
    document.getElementById('cm-hint').style.display='none';
    document.getElementById('cm-resultado').style.display='';
    desenhar();
  }

  function fechar(){
    T.rodando=false; if(T.raf){cancelAnimationFrame(T.raf);T.raf=null;}
    document.getElementById('cookmini').classList.remove('open');
    T.recipe=null;T.replaceId=null;T.cost=null;
    if(typeof renderCookingPanel==='function') renderCookingPanel();
  }

  document.addEventListener('keydown',e=>{
    const aberto=document.getElementById('cookmini');
    if(!aberto||!aberto.classList.contains('open')) return;
    if(e.code==='Space'||e.key===' '){ e.preventDefault(); e.stopPropagation();
      if(T.rodando) bater(); else fechar(); }
    else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fechar();}
  },true);

  return {abrir,fechar,bater,faixas,efeitoDaQualidade};
})();

// A cozinha agora passa pelo minigame em vez de preparar na hora.
(function(){
  const antigo=window.cookRecipe;
  function fecharSubstituicao(){document.getElementById('meal-replace-overlay')?.remove();}
  function escolherSubstituicao(id){
    const recipe=COOKING_RECIPES.find(item=>item.id===id);if(!recipe)return;
    fecharSubstituicao();
    const overlay=document.createElement('div');overlay.id='meal-replace-overlay';
    overlay.innerHTML=`<div class="meal-replace-box"><h3>SUBSTITUIR COMIDA</h3><p>A mesa está cheia. Escolha uma comida para substituir por <b>${recipe.name}</b>.</p><div class="meal-replace-list"></div><button class="cm-btn" type="button">CANCELAR</button></div>`;
    overlay.querySelector('.cm-btn').onclick=fecharSubstituicao;
    overlay.onclick=e=>{if(e.target===overlay)fecharSubstituicao();};
    const list=overlay.querySelector('.meal-replace-list');
    activeCookingBuffs.forEach(meal=>{
      const button=document.createElement('button');button.type='button';button.className='meal-replace-option';
      button.textContent=meal.name;button.onclick=()=>{fecharSubstituicao();CookMinigame.abrir(id,meal.id);};list.appendChild(button);
    });
    document.body.appendChild(overlay);
  }
  window.cookRecipe=function(id){
    if(activeCookingBuffs.some(meal=>meal.id===id))return;
    if(activeCookingBuffs.length>=CampProgressionSystem.mealLimit())escolherSubstituicao(id);
    else if(window.CookMinigame)CookMinigame.abrir(id);
    else if(typeof antigo==='function') antigo(id);
  };
  window.closeMealReplacement=fecharSubstituicao;
})();
// [/COOK-MINI]
