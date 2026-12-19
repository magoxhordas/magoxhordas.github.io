// Canvas de mentira para os verificadores: guarda o que foi desenhado, sem pintar nada.
export function telaFalsa(width=0,height=0){
  const tela={width,height,chamadas:[]};
  const anota=tipo=>(...args)=>{tela.chamadas.push([tipo,...args]);};
  const ctx={canvas:tela,save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},
    bezierCurveTo(){},arc(){},ellipse(){},createRadialGradient:()=>({addColorStop(){}}),stroke(){},fill(){},translate(){},scale(){},
    fillRect(...args){tela.chamadas.push(['fillRect',...args,ctx.fillStyle]);},
    strokeRect:anota('strokeRect'),drawImage:anota('drawImage')};
  tela.getContext=()=>ctx;
  return tela;
}
export const documentoFalso=()=>({createElement:()=>telaFalsa()});
