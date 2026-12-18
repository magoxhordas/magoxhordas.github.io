// ── Herói do menu: reflete a última classe escolhida pelo jogador ──
// Ritmo da vitrine do menu: caminhada continua e lenta (sem pausa).
const MENU_HERO_STEP=300;
window.drawMenuHero=function(classId){
  try{
    const cv=document.getElementById('hd-hero');
    if(!cv||typeof getHeroVisual!=='function') return;
    const cid=classId||(typeof selectedClass!=='undefined'&&selectedClass.p1)||'mage';
    const set=(typeof HERO_IMG_SETS!=='undefined')?HERO_IMG_SETS[cid]:null;
    if(set&&set.crop&&typeof drawHeroPortrait==='function'){
      // canvas dimensionado pelo recorte (sem moldura vazia) => personagem maior
      const K=8;
      if(cv.width!==set.crop.w*K||cv.height!==set.crop.h*K){
        cv.width=set.crop.w*K; cv.height=set.crop.h*K;
      }
      drawHeroPortrait(cv,cid,'walkFrame',Math.floor(Date.now()/MENU_HERO_STEP)%6);
      return;
    }
    const visual=getHeroVisual(cid,'down',0);
    const spr=visual.sprite;
    const PXH=12;
    const Wd=spr[0].length, Hd=spr.length;
    cv.width=Wd*PXH; cv.height=Hd*PXH;
    drawHeroOnCanvas(cv,{classId:cid,direction:'down',frameIndex:0,pixelSize:PXH});
  }catch(e){}
};
/* A vitrine do heroi saiu do menu: na arte nova o mago ja' esta' na cena,
   e um sprite flutuando por cima brigaria com ela. A funcao continua —
   settings-system.js a chama ao trocar de classe e ela e' inofensiva sem
   o canvas — mas o timer de 120ms que so' redesenhava #hd-hero nao tem
   mais o que redesenhar. */
