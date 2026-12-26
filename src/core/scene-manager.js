// SceneManager: lista das telas do jogo e troca entre elas.
(function(global){
  'use strict';

  const DEFAULT_SCREENS=[
    // 'mode-menu' e' a entrada da campanha: escolher solo ou cooperativo
    // antes da dificuldade. Sem estar nesta lista a tela nunca aparece.
    'main-menu','mode-menu','play-menu','pause-menu','shop','gameover','char-select',
    'temple-screen','ruinas-screen','hub-screen','collection-screen','bossrush-screen',
    'dungeon-screen','settings-screen'
  ];
  let current=null;

  function setVisible(id,visible){
    const element=document.getElementById(id);
    if(element) element.style.display=visible?'flex':'none';
  }

  const SceneManager={
    screens:DEFAULT_SCREENS.slice(),
    register(id){ if(id&&!this.screens.includes(id))this.screens.push(id); },
    show(id){
      for(let i=0;i<this.screens.length;i++)setVisible(this.screens[i],this.screens[i]===id);
      const necroHud=document.getElementById('necromancer-resource-hud');
      if(necroHud)necroHud.style.display='none';
      const previous=current;
      current=id;
      if(global.GameEvents)GameEvents.emit('scene:changed',{previous,current:id});
    },
    hideAll(){
      for(let i=0;i<this.screens.length;i++)setVisible(this.screens[i],false);
      const previous=current;
      current=null;
      if(global.GameEvents)GameEvents.emit('scene:changed',{previous,current:null});
    },
    getCurrent(){ return current; }
  };

  global.SceneManager=SceneManager;
})(window);
