/* ══════════════════════════════════════════════════════
   QUADRO DE CONTRATOS — DESENHO NO ACAMPAMENTO

   Fabrica create(deps) que devolve as funcoes de desenho, sem mexer em
   gameplay. O CampV2 decide QUANDO chamar (antes ou depois do heroi, pela
   profundidade em Y).

   O mural e' pintado em pixels de 2, com as cores do resto da vila
   (village-art.js), e conta o estado do quadro: um papel para cada contrato
   a' disposicao, com o selo na cor da categoria; a marca clara de cada papel
   que o jogador levou; e uma moeda quicando quando ha' pagamento parado.
   ══════════════════════════════════════════════════════ */
(function(global){
  'use strict';

  const TINTA='#100e21',MADEIRA='#693936',CASCA='#3b2532',MEL='#ce8042',OURO='#ffc862',MARFIM='#fff4bb';
  const PAPEL='#ecd9a8',PAPEL_LUZ='#fff6d8',PAPEL_SOMBRA='#b08d57',LETRA='#7a5634';

  function create(deps){
    const {S,QUADRO,GUERREIRO,getWorldSize,getHeroImageSets,getHeroImage}=deps||{};
    if(!S||!QUADRO||!GUERREIRO||typeof getWorldSize!=='function'||
       typeof getHeroImageSets!=='function'||typeof getHeroImage!=='function')
      throw new TypeError('CampContractBoard.create recebeu dependencias invalidas.');

    // O estado do quadro muda so' quando o jogador mexe nele: basta olhar duas vezes por segundo.
    let visto=-1e9,quadro={selos:['#ff7a5c','#7cc4ff'],levados:0,premio:false,procurado:false};
    function estado(t){
      if(t-visto<500&&t>=visto) return quadro;
      visto=t;
      const C=global.ContractsSystem,D=global.ContractsData;
      if(C&&D) try{
        const e=C.estado(),cor=id=>D.CATEGORIAS[D.CONTRATOS.find(c=>c.id===id)?.categoria]?.cor||MEL;
        quadro={selos:e.oferta.map(cor),levados:e.ativos.length,premio:e.concluidos.length>0,procurado:!!e.vinganca};
      }catch(_){}
      return quadro;
    }

    function desenharQuadro(c,t){
      const world=getWorldSize(), MW=world.width, MH=world.height;
      const bx=QUADRO.fx*MW, by=QUADRO.fy*MH;
      const x=Math.round(bx-S.camX), y=Math.round(by-S.camY);
      if(x<-80||x>c.canvas.width+80||y<-90||y>c.canvas.height+80) return;
      const e=estado(t);
      // u,v em pixels de 2 a partir do pe' do mural
      const p=(u,v,w,h,cor)=>{ c.fillStyle=cor; c.fillRect(x+u*2,y+v*2,w*2,h*2); };

      c.save();
      c.imageSmoothingEnabled=false;

      // luz da lanterna: numa cena escura, sem ela o mural some no mato
      const luz=c.createRadialGradient(x,y-40,2,x,y-40,52);
      luz.addColorStop(0,e.premio?'rgba(255,200,98,.34)':'rgba(255,176,96,.2)');
      luz.addColorStop(1,'rgba(255,176,96,0)');
      c.fillStyle=luz; c.fillRect(x-52,y-92,104,104);

      c.fillStyle='rgba(9,7,30,.56)';
      c.beginPath(); c.ellipse(x,y+1,34,6,0,0,Math.PI*2); c.fill();

      // dois postes com pedra no pe'
      for(const u of [-14,11]){
        p(u-1,-31,5,31,TINTA); p(u,-31,3,30,MADEIRA); p(u,-31,1,30,MEL); p(u+2,-31,1,30,CASCA);
        p(u-2,-3,7,4,TINTA); p(u-1,-3,5,3,'#55516d'); p(u-1,-3,4,1,'#8d8aa6');
      }

      // tabua emoldurada: aro claro em cima, ripas escuras no fundo
      p(-18,-28,36,21,TINTA);
      p(-17,-27,34,19,MADEIRA); p(-17,-27,34,1,MEL); p(-17,-9,34,1,CASCA);
      p(-15,-25,30,15,'#2d1a24');
      for(const v of [-24,-19,-14]) p(-15,v,30,3,'#4a2931');
      for(const [u,v] of [[-17,-27],[15,-27],[-17,-10],[15,-10]]){ p(u,v,2,2,'#93a6bd'); p(u,v,1,1,'#e6f0fa'); }

      // telhado de ardosia em tres fiadas, com cumeeira de madeira
      for(let i=0;i<3;i++){
        const w=42-i*6, v=-31-i*3;
        p(-w/2-1,v-1,w+2,4,TINTA); p(-w/2,v,w,2,'#34507e'); p(-w/2,v,w,1,'#5c86bd');
        for(let u=-w/2+2+i%2*2;u<w/2-1;u+=4) p(u,v,1,2,'#22345a');
      }
      p(-13,-41,26,2,TINTA); p(-12,-41,24,1,MEL);

      // lanterna pendurada na ponta do beiral
      p(18,-28,1,3,TINTA); p(16,-25,5,7,TINTA); p(17,-24,3,5,OURO);
      p(18,-23-(Math.floor(t/180)%2),1,2,MARFIM);

      /* Os papeis. Os dois primeiros lugares sao os contratos a' disposicao;
         os dois ultimos, os que o jogador levou: fica a marca clara e o prego. */
      const vento=Math.floor(t/420)%5;
      const folha=(u,v,w,h,selo,solto)=>{
        p(u,v+1,w+1,h,'#1b0e15');
        p(u,v,w,h,PAPEL); p(u,v,w,1,PAPEL_LUZ); p(u+w-1,v+1,1,h-1,PAPEL_SOMBRA);
        for(let i=3;i<h-2;i+=2) p(u+1,v+i,w-(i%4===1?4:3),1,LETRA);
        if(solto) p(u+w-2,v+h-1,2,1,'#2d1a24');          // a ponta de baixo levanta com o vento
        p(u+(w>>1),v,1,1,'#93a6bd');
        if(selo){ p(u+w-4,v+h-4,3,3,TINTA); p(u+w-4,v+h-4,2,2,selo); }
      };
      const marca=(u,v,w,h)=>{ p(u,v,w,h,'#6d4640'); p(u,v,w,1,'#86594c'); p(u+(w>>1),v,1,1,'#e6f0fa'); };
      const lugares=[[-14,-24,8,12],[-5,-25,8,12]], vagas=[[5,-24,5,7],[5,-16,5,6]];
      lugares.forEach(([u,v,w,h],i)=>e.selos[i]?folha(u,v,w,h,e.selos[i],vento===i*2):marca(u,v,w,h));
      vagas.forEach(([u,v,w,h],i)=>{ if(i<e.levados) marca(u,v,w,h); else folha(u,v,w,h,'',vento===3+i); });
      if(e.procurado){                                     // cartaz de procurado: faixa vermelha e a foto
        p(10,-24,6,10,'#1b0e15'); p(10,-25,5,10,PAPEL); p(10,-25,5,2,'#b23a34'); p(11,-22,3,4,TINTA); p(11,-21,1,1,'#ff7a6a'); p(13,-21,1,1,'#ff7a6a'); p(11,-17,3,1,LETRA);
      }else{ p(11,-23,3,4,PAPEL_SOMBRA); p(11,-23,3,1,PAPEL); p(12,-22,1,1,LETRA); }      // um bilhete velho

      // pagamento parado: a moeda quica em cima do telhado e solta faiscas
      if(e.premio){
        const q=t*.004, v=-51-Math.round(Math.abs(Math.sin(q))*4), w=[5,3,1,3][Math.floor(t/140)%4];
        const m=w>>1, r=w>3?1:0;                          // moeda de cantos cortados, girando
        p(-m-1+r,v-1,w+2-2*r,8,TINTA); p(-m-1,v-1+r,w+2,8-2*r,TINTA);
        p(-m+r,v,w-2*r,6,OURO); p(-m,v+r,w,6-2*r,OURO); p(-m,v+1,1,4,MARFIM); p(-m+r,v,w-2*r,1,MARFIM);
        if(w>3) p(0,v+2,1,2,'#b06a24');
        for(let i=0;i<4;i++){ const f=(t*.0012+i*.25)%1; if(f<.8) p(Math.round(Math.sin(i*2.4)*13),Math.round(-42-f*14),1,1,f<.4?MARFIM:OURO); }
      }
      c.restore();
    }

    function desenharGuerreiro(c,t){
      const world=getWorldSize(), MW=world.width, MH=world.height;
      const gx=GUERREIRO.fx*MW, gy=GUERREIRO.fy*MH;
      const x=Math.round(gx-S.camX), y=Math.round(gy-S.camY);
      if(x<-70||x>c.canvas.width+70||y<-70||y>c.canvas.height+70) return;

      c.fillStyle='rgba(0,0,0,.34)';
      c.beginPath(); c.ellipse(x,y,11,4,0,0,Math.PI*2); c.fill();

      const sets=getHeroImageSets();
      const set=sets?sets.warrior:null;
      const heroImage=getHeroImage();
      if(!set||typeof heroImage!=='function') return;

      // olha para o jogador quando ele chega perto — mesma regra do Arqueiro
      const dx=S.x-gx, dy=S.y-gy;
      let dir='down', flip=false;
      if(Math.hypot(dx,dy)<150){
        if(Math.abs(dx)>Math.abs(dy)*1.2){ dir='side'; flip=dx>0; }
        else dir = dy<0?'up':'down';
      }
      if(globalThis.MXAnimation?.camp(c,'warrior',dir,flip,x,y,false,t))return;
      const im=heroImage('warrior',dir,0,'idle'); if(!im) return;
      const w=set.frame, respiro=Math.sin(t*.0016)*1.1;
      const px=Math.round(x-w/2), py=Math.round(y-set.feet+respiro);
      c.save(); c.imageSmoothingEnabled=false;
      if(flip){ c.translate(px+w,py); c.scale(-1,1); c.drawImage(im,0,0,w,w); }
      else c.drawImage(im,px,py,w,w);
      c.restore();
    }

    return {desenharQuadro,desenharGuerreiro};
  }

  global.CampContractBoard=Object.freeze({create});
})(typeof window!=='undefined'?window:globalThis);

