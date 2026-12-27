(function(global){
'use strict';
const CAMPAIGN_CHAPTER_DURATION=6000;
// A onda do último senhor: vencer nela encerra a campanha.
const CAMPAIGN_LAST_WAVE=35;
const CAMPAIGN_CHAPTERS={
  1:{number:1,arena:'crypt',roman:'I',glyph:'crown',patron:'nival',tint:'#77f3d8',
     title:['O Castelo','dos Mortos'],line:'Já levei esse rei pelo rio. Quem o trouxe de volta?'},
  6:{number:2,arena:'forest',roman:'II',glyph:'eye',patron:'velis',tint:'#8ef4be',
     title:['A Teia','Ancestral'],line:'Conte os olhos nos troncos. Se faltar um par, olhe para trás.'},
  11:{number:3,arena:'snow',roman:'III',glyph:'star',patron:'sira',tint:'#90dbff',
     title:['O Reino','Congelado'],line:'Se o seu reflexo der o primeiro passo, corra.'},
  16:{number:4,arena:'desert',roman:'IV',glyph:'bone',patron:'zhara',tint:'#ffbf67',
     title:['O Cemitério','dos Dragões'],line:'Os ossos estão quietos. É a areia que respira.'},
  21:{number:5,arena:'volcano',roman:'V',glyph:'chama',patron:'kavra',tint:'#ff855b',
     title:['O Coração','da Montanha'],line:'Encoste a mão na pedra. Reconhece o pulso da nossa fogueira?'},
  26:{number:6,arena:'ship',roman:'VI',glyph:'ancora',patron:'mirea',tint:'#78e4dc',
     title:['O Navio','dos Afogados'],line:'Conte as ondas. A cada três, uma delas tem dentes.'},
  31:{number:7,arena:'greece',roman:'VII',glyph:'gorgona',patron:'sovel',tint:'#d79bff',
     title:['A Arena','das Górgonas'],line:'A plateia aplaude de pé. Alguns estão de pé há trezentos anos.'}
};
global.MagoCampaignChapterData=Object.freeze({CAMPAIGN_CHAPTER_DURATION,CAMPAIGN_CHAPTERS,CAMPAIGN_LAST_WAVE});
})(window);
