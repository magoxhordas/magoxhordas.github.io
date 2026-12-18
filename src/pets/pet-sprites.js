// ════════════════════════════════════════════
// PET SPRITES — pixel-art companions (estilo das referências)
// Grade variável por pet; desenhados a PX=2, ancorados pelo pé (x,y).
// 'pal' mapeia 1 caractere → cor. Espaço = transparente.
// ════════════════════════════════════════════

// Atlas compartilhado com o acampamento e a coleção.
const PET_FLIES = {zefiro:true}, PET_FLY_LIFT = 11;
const PET_IMG_SETS = Object.fromEntries(Object.keys(PET_DEFS).map(id=>[id,{frame:56,feet:47,walk:8}]));
function drawPetImg(c,id,x,y,flip,moving,t,dir){
  return MXFamiliars.camp(c,id,x,y,flip,moving,t,dir);
}
function drawPetSprite(c,id,x,y,flip,t){
  return drawPetImg(c,id,x,y,flip,false,t,'south');
}
