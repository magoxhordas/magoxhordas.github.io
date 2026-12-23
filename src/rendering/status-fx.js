// Elemental damage feedback shared by normal enemies and every campaign boss.
function marcarElemento(alvo,elemento,dur=700){
  if(!alvo||alvo.dead)return;
  alvo.elementFx=alvo.elementFx||{};
  const agora=typeof performance!=='undefined'?performance.now():Date.now();
  alvo.elementFx[elemento]=Math.max(alvo.elementFx[elemento]||0,agora+dur);
}

// Usada pela Masmorra, que tem um desenho próprio.
let _auxHeroi=null,_auxHeroiCtx=null;
function tingirHeroi(ctx2,q,cor,forca){
  if(!q||!q.img||typeof document==='undefined')return false;
  const w=q.w,h=q.h;
  if(!(w>0&&h>0))return false;
  if(!_auxHeroi){_auxHeroi=document.createElement('canvas');_auxHeroiCtx=_auxHeroi.getContext('2d');}
  if(_auxHeroi.width!==w||_auxHeroi.height!==h){_auxHeroi.width=w;_auxHeroi.height=h;}
  _auxHeroiCtx.clearRect(0,0,w,h);
  _auxHeroiCtx.imageSmoothingEnabled=false;
  _auxHeroiCtx.globalCompositeOperation='source-over';
  _auxHeroiCtx.drawImage(q.img,0,0,w,h);
  _auxHeroiCtx.globalCompositeOperation='source-atop';
  _auxHeroiCtx.fillStyle=cor;_auxHeroiCtx.fillRect(0,0,w,h);
  _auxHeroiCtx.globalCompositeOperation='source-over';
  ctx2.save();ctx2.globalAlpha=forca;ctx2.imageSmoothingEnabled=false;
  if(Number.isFinite(q.cx)&&Number.isFinite(q.feetY)){
    ctx2.translate(q.cx,q.feetY);ctx2.scale(q.sclX||1,q.sclY||1);ctx2.translate(-q.cx,-q.feetY);
  }
  if(q.flip){ctx2.translate(q.dx+w,q.dy);ctx2.scale(-1,1);ctx2.drawImage(_auxHeroi,0,0);}
  else ctx2.drawImage(_auxHeroi,q.dx,q.dy);
  ctx2.restore();
  return true;
}

if(typeof CombatJuiceSystem!=='undefined'){
  CombatJuiceSystem.configurar({
    getPreferencias:()=>(typeof GameSettings!=='undefined'&&GameSettings.getCombatFx)
      ?GameSettings.getCombatFx()
      :{intensidade:'normal',shake:0.8,reduzirMovimento:false,reduzirFlashes:false},
    spawnParts:(x,y,cor,n,vel)=>{
      if(typeof parts==='undefined'||!Array.isArray(parts))return;
      spawnParts(x,y,cor,n,vel);
    },
    aplicarShake:(forca,dur)=>triggerScreenShake(forca,dur),
    getW:()=>W,
    getH:()=>H,
    visivel:(x,y)=>MXCamera.visible({x,y}),
    ehChefe:alvo=>Boolean(alvo)&&Boolean(alvo.isBoss||alvo.type?.startsWith?.('boss')||
      alvo===bossOrc||alvo===bossSkel||alvo===bossSpider||alvo===bossMajor||alvo===petBoss),
    reagir:(alvo,golpe)=>MXBodyFx.golpe(alvo,golpe),
    marcar:(alvo,acerto)=>MXBodyFx.marcar(alvo,acerto),
    desenharQuadro:(ctx2,quadro)=>{
      const sprites=window.InimigosNormais;
      if(!sprites?.desenhar||!quadro)return false;
      return sprites.desenhar(ctx2,quadro.tipo,quadro.x,quadro.pesY,quadro.dir,quadro.estado,quadro.idx,quadro.flip,quadro.escala);
    },
    tingirQuadro:(ctx2,quadro,cor,forca)=>{
      const sprites=window.InimigosNormais;
      return sprites?.tingir&&quadro?sprites.tingir(ctx2,quadro,cor,forca):false;
    },
    tocarImpacto:({perfil,critico})=>{
      if(typeof Audio==='undefined')return;
      try{
        if(perfil==='massive'&&Audio.sfxEnemyDeath)Audio.sfxEnemyDeath();
        else if(perfil==='heavy'&&Audio.sfxAxe)Audio.sfxAxe();
        else if(Audio.sfxHit)Audio.sfxHit();
        if(critico&&Audio.reforged)Audio.reforged('critical');
      }catch(_){ }
    },
  });
}

/* Partículas do elemento na frente do alvo. A cor, o contorno e as labaredas já
   saíram junto com o corpo, em body-fx.js. */
function drawEnemyStatusFx(e,t){
  if(!e||e.dead||e.tamed)return;
  MXBodyFx.front(e,ctx,t);
  if(e._rvBroken>MXWorld.elapsed)MXBodyFx.tonto(e,ctx,t);
}
