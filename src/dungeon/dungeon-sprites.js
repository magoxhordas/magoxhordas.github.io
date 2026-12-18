// ═══ Cogumelo Esporo (inimigo — floresta) ═══
const PAL_SHROOM={'X':'#140c08','C':'#cc2a24','c':'#8a1a16','W':'#f0ece0','S':'#e0c8a8','s':'#b09878','K':'#221408','x':'#8a1a16'};
const SHROOM_SPR=[['   XCCCX    ','  XCWCCCX   ',' XCCCCWCCX  ',' XCWCCCCCX  ','XCcCCWCCcCX ','Xcccccccccx ',' XKKKKKKKX  ','  XSSSSSX   ',' XSXSSSXSX  ',' XsXSSSXsX  ','   XSXSX    ','  XsX XsX   '],['   XCCCX    ','  XCWCCCX   ',' XCCCCWCCX  ',' XCWCCCCCX  ','XCcCCWCCcCX ','Xcccccccccx ',' XKKKKKKKX  ','  XSSSSSX   ',' XSXSSSXSX  ',' XsXSSSXsX  ','   XSXSX    ','   XsXsX    ']];

// ═══ Troll das Cavernas (boss — dungeon) — troll azul gordo com clava ═══
const PAL_CTROLL={'X':'#141a26','B':'#5f88c4','b':'#8fb4e0','d':'#3f6096','O':'#ff8820','W':'#f0ede0','L':'#6a4a20','l':'#9a7038','K':'#5a3a18','k':'#7a5228'};
const CTROLL_SPR=[
 ['     XXXX         ',
  '    XdBBdX        ',
  '   XBBBBBBX       ',
  ' XbXBOBBOBXbX     ',
  '  XBbBBBBbBX      ',
  '  XBWbbbbWBX      ',
  '   XBBBBBBX       ',
  ' XXBdBBBBBBdBXX   ',
  'XBXBBbbbbbbBBXBX  ',
  'XBXBbbbbbbbbBXBX  ',
  'XlXBbbbbbbbbBXbX  ',
  ' lXKkKkKkKkKX     ',
  'LLlXKkKkKkKX      ',
  'LLLLXBBXXBBX      ',
  'LlLL XbbX XbbX    ',
  ' LL  XXXX XXXX    '],
 ['     XXXX         ',
  '    XdBBdX        ',
  '   XBBBBBBX       ',
  ' XbXBdBBdBXbX     ',
  '  XBbBBBBbBX      ',
  '  XBWbbbbWBX      ',
  '   XBBBBBBX       ',
  ' XXBdBBBBBBdBXX   ',
  'XBXBBbbbbbbBBXBX  ',
  'XBXBbbbbbbbbBXBX  ',
  'XlXBbbbbbbbbBXbX  ',
  ' lXKkKkKkKkKX     ',
  'LLlXKkKkKkKX      ',
  'LLLLXBBXXBBX      ',
  'LlLLXbbX  XbbX    ',
  ' LL XXXX   XXXX   '],
];

// ═══ HORROR RÚNICO (HIPER BOSS — dungeon) — aranha-dragão rúnica com lanterna ═══
const PAL_HYPER={'X':'#181022','P':'#7a6a9a','p':'#584878','V':'#a494c4','W':'#e8e0f4','G':'#54e868','T':'#eae6dc','L':'#d89830','l':'#ffd870','C':'#8a7aa0'};
const HYPER_SPR=[
 ['          XXXXXXX       ',
  '        XXPPPPPPPXX     ',
  '       XPPVVPPPPPPPX    ',
  '      XPPVPPWWPPPPPPX   ',
  '      XPVPPWPPWPPPPPXX  ',
  '     XPPPPPWWWPPPPPPXpX ',
  '     XPPPPPPWPPPPPPPXXpX',
  '     XPPPPWPWPWPPPPPXXLX',
  '  X   XPPPPWWWPPPPPXXLlX',
  ' XVX  XpPPPPPPPPPPpXXLlX',
  ' XVVX  XpPPPPPPPpX   XX ',
  ' XVVXXXPPPPPPXXpppX     ',
  '  XVXPPPPPPPPPX  XppX   ',
  '   XPPGGPPPPPPX  XpX    ',
  '  XPPPGGPPPPPPPX XpX    ',
  ' XPTPPTPPPPPPPXXXpX     ',
  '  XPPPPPPPPPPX  XpX     ',
  ' XCX XCCX XCCX  XCX     ',
  'XCCX XCX   XCX  XCCX    ',
  'XCX  XX    XX    XCX    '],
 ['          XXXXXXX       ',
  '        XXPPPPPPPXX     ',
  '       XPPVVPPPPPPPX    ',
  '      XPPVPPWWPPPPPPX   ',
  '      XPVPPWPPWPPPPPXX  ',
  '     XPPPPPWWWPPPPPPXpX ',
  '     XPPPPPPWWPPPPPPXXpX',
  '     XPPPPWPWPWPPPPPXLX ',
  '  X   XPPPPWWWPPPPPXLlX ',
  ' XVX  XpPPPPPPPPPPpXLlX ',
  ' XVVX  XpPPPPPPPpX  XX  ',
  ' XVVXXXPPPPPPXXpppX     ',
  '  XVXPPPPPPPPPX  XppX   ',
  '   XPPGGPPPPPPX  XpX    ',
  '  XPPPGGPPPPPPPX XpX    ',
  ' XPTPPTPPPPPPPXXXpX     ',
  '  XPPPPPPPPPPX  XpX     ',
  ' XCX  XCCXXCCX  XCX     ',
  'XCCX  XCX  XCX  XCCX    ',
  ' XCX  XX    XX   XCX    '],
];

// ═══ Ogro Palido (boss — dungeon) ═══
const PAL_OGRE={'X':'#14161c','P':'#c8ccd0','p':'#9aa2ac','O':'#ff8820','B':'#5a88cc','b':'#7aa8e0','L':'#6a4a20','l':'#8a6430','K':'#5a2430','k':'#7a3440'};
const OGRE_SPR=[['   XXXX      L  ','  XPPPPX     L  ',' XPPPPPPX   XLX ',' XPOPPOPX   XLX ',' XPPppPPX   XLX ',' XXPPPPXX  XLLX ',' XPPPPPPPPXXLLX ','XPPBbBPPPPPXLX  ','XPpBBBpPPPPPX   ','XPpBbBpPPPPX    ','XPPpppPPPPX     ',' XKkKkKkPPX     ',' XPPXXXXPPX     ',' XppX  XppX     ',' XPPX  XPPX     ',' XXX    XXX     '],['   XXXX         ','  XPPPPX     L  ',' XPPPPPPX    L  ',' XPOPPOPX   XLX ',' XPPppPPX   XLX ',' XXPPPPXX  XLLX ',' XPPPPPPPPXXLLX ','XPPBbBPPPPPXLX  ','XPpBBBpPPPPPX   ','XPpBbBpPPPPX    ','XPPpppPPPPX     ',' XKkKkKkPPX     ',' XPPXXXXPPX     ',' XppX  XppX     ',' XPPX   XPPX    ',' XXX     XXX    ']];
