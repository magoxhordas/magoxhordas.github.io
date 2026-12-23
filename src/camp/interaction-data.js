// Static interaction geometry/text for CampV2.
// The actual actions stay injected by CampV2 so this module does not own gameplay.
(function(global){
  'use strict';

  const MW=1447, MH=1087;
  const DEFINICOES = [
    {id:'fazenda', fx:.328, fy:.418, raio:74, rotulo:'Entrar na Fazenda',   cor:'#8fe07a'},
    {id:'cozinha', rotulo:'Cozinhar',            cor:'#ff9a5a'},
    {id:'merlin',  rotulo:'Falar com Merlin',    cor:'#c08cff'},
    {id:'oficina', rotulo:'Melhorar na Oficina', cor:'#f0d080'},
    {id:'santuario',rotulo:'Santuário dos Pets',  cor:'#7de89a'},
    {id:'fogueira',fx:.525, fy:.548, raio:70, rotulo:'Descansar (Códex)',   cor:'#ffb347',
      volta:{x:764,y:560,raio:84}},
    // O portal olha para o sul, mas quem chega pela estrada do norte tambem abre.
    {id:'portal',  fx:.517, fy:.980, raio:62, rotulo:'Iniciar Expedição',   cor:'#6ad8f0',
      frente:{x:749,y:1044,w:84,raio:62}, volta:{x:748,y:966,raio:88}},
    {id:'lago',    fx:.678, fy:.248, raio:62, rotulo:'Pescar',              cor:'#7ab8ff'},
    {id:'arqueiro',fx:.452, fy:.560, raio:58, rotulo:'Falar com o Arqueiro', cor:'#9fe08a'},
    {id:'contratos',fx:.480,fy:.253, raio:58, rotulo:'Quadro de Contratos', cor:'#e0b060'},
    /* Os circulos se cruzam; o CampV2 escolhe o ponto mais proximo. */
    {id:'guerreiro',fx:.487,fy:.283, raio:46, rotulo:'Falar com o Guerreiro', cor:'#d0d8e0'},
    {id:'treino',rotulo:'Entrar na Casa de Treino',cor:'#ffd486'},
  ];

  /* Casa com porta nao tem coordenada propria: o ponto sai da construcao em
     CampValley.homes. Escrito a mao, o do Santuario ficou 220 px longe da porta
     quando a casa mudou de lugar, e ninguem conseguia entrar pela frente. */
  function comPorta(def){
    if(def.fx!==undefined)return def;
    const casa=global.CampValley.homes.find(([id])=>id===def.id);
    if(!casa)throw new Error('Casa sem construcao no mapa: '+def.id);
    const [,x,y,meia]=casa;
    return {...def,fx:x/MW,fy:(y+22)/MH,raio:60,frente:{x,y,w:meia-26,raio:62}};
  }

  /* Distancia util do heroi ate' o ponto, ou Infinity fora do alcance.
     `frente` e' uma faixa ao longo da fachada: vale de qualquer lugar diante da
     casa, nao so' de cima do tapete. `volta` abraca a fogueira por todos os lados. */
  function alcance(p,x,y){
    let d=Math.hypot(x-p.fx*MW,y-p.fy*MH);
    if(d>=p.raio)d=Infinity;
    const f=p.frente,v=p.volta;
    if(f&&y>=f.y-12){
      const k=Math.hypot(Math.max(0,Math.abs(x-f.x)-f.w),y-f.y);
      if(k<f.raio)d=Math.min(d,k);
    }
    if(v){
      const k=Math.hypot(x-v.x,y-v.y);
      if(k<v.raio)d=Math.min(d,k);
    }
    return d;
  }

  // Onde o anel no chao aparece: do lado em que o heroi esta', no caso do portal.
  function marca(p,x,y){
    const f=p.frente;
    return f&&y>=f.y-12?{x:f.x,y:f.y+22}:{x:p.fx*MW,y:p.fy*MH};
  }

  function create(actions){
    if(!actions||typeof actions!=='object')
      throw new TypeError('CampInteractionData.create exige as acoes do CampV2.');
    return DEFINICOES.map(comPorta).map(def=>{
      const abrir=actions[def.id];
      if(typeof abrir!=='function')
        throw new TypeError(`Acao ausente para o ponto de interacao: ${def.id}`);
      return {...def,abrir};
    });
  }

  global.CampInteractionData=Object.freeze({create,alcance,marca});
})(window);
