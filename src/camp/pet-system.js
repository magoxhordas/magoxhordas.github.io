// CampV2 companion behavior extracted without changing movement or rendering.
// The CampV2 closure keeps S.pet (and S.pet2, o par da dupla) and injects accessors for the
// existing global pet selection/assets instead of duplicating them here.
(function(global){
  'use strict';

  function create(deps){
    const {
      S,livre,getImageSets,getCapturedPets,getActivePetId,getFlyingPets,
      getFlyLift,getDrawPetImage,getActivePet2Id=()=>null,
    }=deps||{};
    if(!S||typeof livre!=='function'||typeof getImageSets!=='function'||
       typeof getCapturedPets!=='function'||typeof getActivePetId!=='function'||
       typeof getFlyingPets!=='function'||typeof getFlyLift!=='function'||
       typeof getDrawPetImage!=='function')
      throw new TypeError('CampPetSystem.create recebeu dependencias invalidas.');

    const PET_OFFSET_X=-38, PET_OFFSET_Y=8;
    const PET_SEGUE=46, PET_PARA=25, PET_LONGE=150, PET_PRESO_MS=420;

    function petAtivo(){
      const imageSets=getImageSets();
      if(!imageSets) return null;
      const tem=getCapturedPets();
      const activeId=getActivePetId();
      if(activeId && imageSets[activeId] && (!tem || tem[activeId])) return activeId;
      if(tem) for(const id in tem) if(imageSets[id]) return id;
      return null;
    }

    // lado 1: o lugar de sempre, à esquerda. lado -1: o par da dupla, à direita.
    function pontosLaterais(lado){
      // Prioriza o lado tradicional, mas oferece alternativas ao redor do
      // jogador. Assim casas, tendas, fogueira e portal nao fazem o pet sumir
      // quando exatamente aquele primeiro ponto esta bloqueado.
      return [
        {x:S.x+PET_OFFSET_X*lado,y:S.y+PET_OFFSET_Y},
        {x:S.x-PET_OFFSET_X*lado,y:S.y+PET_OFFSET_Y},
        {x:S.x-28*lado,y:S.y+28},
        {x:S.x+28*lado,y:S.y+28},
        {x:S.x,y:S.y-34*lado},
        {x:S.x,y:S.y+34*lado},
      ];
    }

    // O par não escolhe o lugar onde o primeiro já está.
    const vago=(pos,lado)=>lado>0||!S.pet||Math.hypot(pos.x-S.pet.x,pos.y-S.pet.y)>22;
    function pontoLateral(lado){ return pontosLaterais(lado).find(pos=>livre(pos.x,pos.y)&&vago(pos,lado))||null; }
    function pontoPadrao(){ return {x:S.x,y:S.y}; }

    function reposicionarAoLado(p,lado){
      const alvo=pontoLateral(lado);
      if(!alvo) return false;
      p.x=alvo.x; p.y=alvo.y;
      p.seguindo=false; p.andando=false; p.presoMs=0;
      return true;
    }

    function atualizarPet(dt){
      S.pet=seguir(S.pet,petAtivo(),1,dt);
      const par=S.pet&&getActivePet2Id();
      S.pet2=seguir(S.pet2,par&&par!==S.pet.id?par:null,-1,dt);
    }
    function seguir(p,id,lado,dt){
      if(!id)return null;
      if(!p || p.id!==id){
        const alvo=pontoLateral(lado)||pontoPadrao();
        p={id,x:alvo.x,y:alvo.y,dir:'south',flip:false,andando:false,seguindo:false,presoMs:0};
      }
      andar(p,lado,dt);
      return p;
    }
    function andar(p,lado,dt){
      const alvo=pontoLateral(lado)||pontoPadrao();
      const dx=alvo.x-p.x, dy=alvo.y-p.y, d=Math.hypot(dx,dy);

      // Se o jogador disparou para longe, nao deixa o companheiro atravessar o
      // mapa tentando alcancar a posicao antiga: recupera-o no ponto lateral.
      if(d>PET_LONGE&&reposicionarAoLado(p,lado)) return;
      if(d>PET_SEGUE) p.seguindo=true;
      else if(d<PET_PARA) p.seguindo=false;
      if(!p.seguindo){ p.andando=false; p.presoMs=0; return; }

      const maxPasso=(S.correndo?310:215)*Math.max(0,Number(dt)||0);
      const vel=Math.min(Math.max(0,d-PET_PARA*.55),maxPasso);
      if(d<=.001||vel<=0){ p.andando=false; return; }

      const ax=p.x, ay=p.y;
      const passos=Math.max(1,Math.ceil(vel/3));
      for(let i=0;i<passos;i++){
        const nx=p.x+dx/d*vel/passos,ny=p.y+dy/d*vel/passos;
        if(livre(nx,p.y)) p.x=nx;
        if(livre(p.x,ny)) p.y=ny;
      }
      p.andando=(p.x!==ax||p.y!==ay);

      if(p.andando) p.presoMs=0;
      else {
        p.presoMs=(p.presoMs||0)+Math.max(0,Number(dt)||0)*1000;
        if(p.presoMs>=PET_PRESO_MS){
          // Objetos estreitos podem bloquear os dois eixos do passo incremental.
          // O ponto lateral e validado por `livre`, portanto o recovery nao
          // atravessa paredes: apenas recoloca o pet num destino navegavel.
          reposicionarAoLado(p,lado);
        }
      }

      if(Math.abs(dx)>Math.abs(dy)*1.2){ p.dir='side'; p.flip=dx<0; }
      else if(Math.abs(dy)>.5) p.dir=dy<0?'north':'south';
    }

    function desenharPet(c,t,p=S.pet){
      if(!p) return;
      const flyingPets=getFlyingPets();
      const voa=!!(flyingPets&&flyingPets[p.id]);
      const sobe=voa?getFlyLift():0;
      const x=Math.round(p.x-S.camX), y=Math.round(p.y-S.camY);
      const bal=voa?Math.sin(t*.004)*2:0;
      c.fillStyle=voa?'rgba(0,0,0,.20)':'rgba(0,0,0,.30)';
      c.beginPath(); c.ellipse(x,y,9,3.5,0,0,Math.PI*2); c.fill();
      globalThis.MXActors?.companion(c,x,y-sobe+bal,t,false);
      const drawPetImage=getDrawPetImage();
      if(typeof drawPetImage==='function')
        drawPetImage(c,p.id,x,y-sobe+bal,p.flip,p.andando,t,p.dir);
    }

    return {atualizarPet,desenharPet};
  }

  global.CampPetSystem=Object.freeze({create});
})(window);
