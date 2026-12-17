(function(global){
'use strict';
const CAMPAIGN_CHAPTER_DURATION=6000;
const CAMPAIGN_CHAPTERS={
  1:{number:1,arena:'crypt',roman:'I',glyph:'crown',patron:'nival',tint:'#77f3d8',
     title:['O Castelo','dos Mortos'],line:'Já levei esse rei pelo rio. Quem o trouxe de volta?'},
  6:{number:2,arena:'forest',roman:'II',glyph:'eye',patron:'velis',tint:'#ff97bc',
     title:['A Teia','Ancestral'],line:'Pise onde a luz não alcança. Os fios mais finos também brilham.'},
  11:{number:3,arena:'snow',roman:'III',glyph:'star',patron:'sira',tint:'#90dbff',
     title:['O Reino','Congelado'],line:'Se o seu reflexo der o primeiro passo, corra.'},
  16:{number:4,arena:'desert',roman:'IV',glyph:'bone',patron:'zhara',tint:'#ffbf67',
     title:['O Cemitério','dos Dragões'],line:'Os ossos estão quietos. É a areia que respira.'},
  21:{number:5,arena:'volcano',roman:'V',glyph:'chama',patron:'kavra',tint:'#ff855b',
     title:['O Coração','da Montanha'],line:'Encoste a mão na pedra. Reconhece o pulso da nossa fogueira?'}
};
global.MagoCampaignChapterData=Object.freeze({CAMPAIGN_CHAPTER_DURATION,CAMPAIGN_CHAPTERS});
})(window);
