// ── CORRUPT ENT palette + sprite ──
const PAL_ENT={
  'T':'#2a4a10','t':'#1a3008','Q':'#3a6018','q':'#507828',
  'G':'#4a8228','g':'#638a30','L':'#7aaa38','l':'#5a8a20',
  'M':'#604010','m':'#402808',
  'E':'#ff2200','e':'#cc1100','i':'#ff6644',
  'N':'#8acc40','n':'#5a9020','o':'#3a6010',
  'R':'#c84a10','r':'#883010',
  'W':'#6a3010','w':'#4a2008',
  'K':'#88aa30','k':'#5a7818',
  'V':'#a8e040','v':'#70a020',
  'X':'#1a2808','x':'#0e1804',
};
const ENT_SPR=[
  ['  XoooVVoX  ',' XVVonNnoVVX','XvVVNnNNVVVX','XvVnNiEiNnVX',' XVVNiEiNVVX','  XTTQQQTTX ','XwTTQQQQTTwX','XwWTQQmQTWwX',' XwWTQQTWwX ',' XwWWTTWWwX ','  XwGGGGwX  ','  XWGGGGWX  ','  XW    WX  ','  XW    WX  ',' XWW    WWX ','XWW      WWX'],
  [' XoVVVoooX  ','XVVonNnoVVVX','XvnNNnNNVVVX','XvnNiEiNnVVX',' XVViEiNVVX ','  XTTQQQTTX ','XwTTQQQQTTwX','XwWTQQmQTWwX',' XwWTQQTWwX ',' XwWWTTWWwX ','  XwGGGGwX  ','  XWGGGGWX  ',' XWW    WX  ','XWW      X  ',' X        X '],
  ['  XoooVVVX  ','XVVVonNnoVVX','XVVVNnNNnNVX','XVVnNiEiNnVX',' XVViEiNVVX ','  XTTQQQTTX ','XwTTQQQQTTwX','XwWTQQmQTWwX',' XwWTQQTWwX ',' XwWWTTWWwX ','  XwGGGGwX  ','  XWGGGGWX  ','  XW    WWX ','  X      WWX',' X        X '],
];

// ── HUNGRY WOLF palette + sprite ──
const PAL_WOLF={
  'W':'#888070','w':'#686050','D':'#484030','d':'#a09080',
  'L':'#c0b8a0','l':'#e0d8c0',
  'E':'#ffcc00','e':'#ff8800','i':'#ffee44',
  'N':'#d0a880','n':'#b08860',
  'T':'#303028','t':'#484038',
  'R':'#cc2200','r':'#ff4400',
  'C':'#585048','c':'#787060',
  'X':'#181810','x':'#282820',
};
const WOLF_SPR=[
  ['  XDDWWDDx  ',' XDWWllWWDx ','XxDWlnnnlDXx','XxWlNnRnNlWX','XxWlNEiElWWX','XxWWlTTlWWXX',' XxWWllWWXx ',' XxTTllTTXx ',' XxCCllCCXx ','XxCCCllCCCXx','XxCC    CCXx','Xx        Xx'],
  ['  XDDWWDDx  ',' XDWWllWWDx ','XxDWlnnnlDXx','XxWlNnRnNlWX','XxWlNEiElWWX','XxWWlTTlWWXX',' XxWWllWWXx ','XxTTTllTTXx ','XxCCCllCCXx ','XxCC    CCXx','XCC      CXx','X         Xx'],
  [' XDDWWDDx   ','XDWWllWWDx  ','XDWlnnnlDXx ','XWlNnRnNlWXx','XWlNEiElWWXx','XWWlTTlWWXX ',' XWWllWWXx  ',' XTTllTTXx  ','XCCCllCCCXx ','XCC    CCXx ','Xx      CCXx','         Xx '],
];

// ── WIND SPECTER palette + sprite ──
const PAL_SPECTER={
  'B':'#9898cc','b':'#7878aa','D':'#5858a0','d':'#b8b8e0',
  'L':'#d8d8ff','l':'#c0c0f0',
  'E':'#ffffff','e':'#eeeeff','i':'#aaccff',
  'T':'#4040a0','t':'#6060c0',
  'W':'#c8c8f8','w':'#e0e0ff',
  'G':'#3030a8','g':'#2020c0',
  'X':'#181830','x':'#282848',
  'A':'#8888cc','a':'#a8a8e0',
};
const SPECTER_SPR=[
  ['   XDDDDDx  ','  XDBBBBBDx ',' XDBbLlbBDXx',' XBbLiEilbBX',' XBbLiEilbBX',' XBBbLlbBBX ','  XBBBBBBx  ','  XBbBbBBx  ',' XAaBbBaBBXx','XAaaBBBBaBBX','XAaBBBBBBaXx',' XaBBBBBaXx ','  XaBBBaXx  ','   XBBBXx   ','    XBXx    ','    xxx     '],
  ['   XDDDDDx  ','  XDBBBBBDx ',' XDBbLlbBDXx',' XBbLiEilbBX',' XBbLiEilbBX',' XBBbLlbBBX ',' XBBBBBBBXx ','XAaBBBBBBBXx','XAaaBBBBaBBX','XAaBBBBBBaXx',' XaBBBBBaXx ','  XaaBBaXx  ','   XBBBXx   ','  xXBBBXxx  ',' xx XBX xx  ','     x      '],
  ['  XDDDDDDx  ',' XDBBBBBBDx ','XDBbLLlbBBDX','XBbLiEEilbBX','XBbLiEEilbBX','XBBbLLlbBBBX',' XBBBBBBBXx ',' XBBBbBBBXx ','XAaBBBBBBBXx','XAaaBBBBaBBX',' XaBBBBBaXx ','  XaaBBaXx  ','   XaBaXx   ','   xXBXxx   ','    xxx     '],
];

// ── SAND WORM palette + sprite ──
const PAL_WORM={
  'S':'#d4a830','s':'#b88820','D':'#8a6010','d':'#e8c050',
  'R':'#c07020','r':'#a85010',
  'E':'#ff2200','e':'#cc0000','i':'#ff6644',
  'M':'#f0d060','m':'#d0a840',
  'T':'#784808','t':'#503008',
  'G':'#b88020','g':'#907010',
  'X':'#402808','x':'#281808',
};
const WORM_SPR=[
  ['   XSSSSx   ','  XSmmmSx   ',' XSmSMSmSx  ',' XSMiEiMSx  ',' XSMiEiMSx  ',' XSmTtTmSx  ',' XSSSSSSSx  ',' XRrSSSrRx  ','XRRrRRRrRRx ','XRRrSSSrRRx ','XSSrDDDrSSx ','XSSrDDDrSSx ',' XSSrDrSSx  ','  xXXXXXx   '],
  ['   XSSSSx   ','  XSmmmSx   ',' XSmSdSmSx  ',' XSdiEiDSx  ',' XSdiEiDSx  ',' XSmT TmSx  ',' XSS   SSx  ',' XRrSSSrRx  ','XRRrRRRrRRx ','XRRrSSSrRRx ','XSSrDDDrSSx ','XSSrDDDrSSx ',' XSSrDrSSx  ','  xXXXXXx   '],
  ['            ','   XSSSSx   ','  XSmmmSx   ',' XSmSMSmSx  ',' XSMiEiMSx  ',' XSMiEiMSx  ',' XSmTtTmSx  ',' XSSSSSSSx  ',' XRrSSSrRx  ','XRRrRRRrRRx ','XRRrSSSrRRx ','XSSrDDDrSSx ',' XSSrDrSSx  ','  xXXXXXx   '],
];

// ── CULTIST palette + sprite ──
const PAL_CULTIST={
  'R':'#440000','r':'#660000','D':'#220000','d':'#880000',
  'P':'#cc3300','p':'#aa2200',
  'S':'#c8a068','s':'#a88050','F':'#e0b880',
  'E':'#ff8800','e':'#ffcc00','i':'#ffff88',
  'H':'#1a0000','h':'#2a0808',
  'G':'#880000','g':'#660000',
  'O':'#ff6600','o':'#ff9900','Q':'#ffbb44','q':'#dd8833',
  'B':'#222200','b':'#444400',
  'X':'#110000','x':'#001100',
};
const CULTIST_SPR=[
  ['  XHHHHHHx  ',' XHHDRRDHHx ','XHHDRSSSRDHx','XHDRSFEEFSRx','XHDRSFEEFSRx',' XHDRSFSRDHx',' XHDRRRRDHx ',' XrRRRRRRrx ','XrRpRRRRpRrx','XrRpRRRRpRrx','XrRpRRRRpRrx','XrRRRRRRRRrx',' XOooRrooOx ',' XOQqRrqQOx ','  XRRRRRRx  ','  xXXXXXXx  '],
  ['  XHHHHHHx  ',' XHHDRRDHHx ','XHHDRSSSRDHx','XHDRSFiiFSRx','XHDRSFiiFSRx',' XHDRSFSRDHx','XrRRRRRRRRrx','XOoRpRRRpROx','XQqRpRRRpRQx','XOoRpRRRpROx',' XrRRRRRRrx ',' XrRRRRRRrx ',' XOooRrooOx ','  XOQqrqQOx ','  XRRRRRRx  ','  xXXXXXXx  '],
  ['  XHHHHHHx  ',' XHHDRRDHHx ','XHHDRSSSRDHx','XHDRSFEEFSRx','XHDRSFEEFSRx',' XHDRSFSRDHx',' XHDRRRRDHx ',' XrRRRRRRrx ','XrRpRRRRpRrx','XrRpRRRRpRrx','XrRRRRRRRRrx',' XrRRRRRRrx ','XOooRRRooOXx','XQqrRRRrqQXx',' XRR   RRXx ','  xX   XXx  '],
];

// ── OBSIDIAN SCORPION palette + sprite ──
const PAL_SCORPION={
  'X':'#1a0c04','O':'#c8742c','o':'#9a5420','Q':'#e8a050','q':'#f8c878',
  'R':'#8a3a14','S':'#f0d080','s':'#c8a04b','T':'#a86428','t':'#7a4818',
  'E':'#2a1206',
};
const SCORPION_SPR=[
  ['     XSsX    ','    XTtTX    ','   XTtTX     ','XQX XTtX XQX ','XQQXXOOXXQQX ','XQRQXOoOXQRQX',' XXXOOoOOXXX ','XoXOEOOEOXoX ','XoXOOoOOOXoX ',' XXOoOoOoXX  ',' XoX XoX XoX ','  X   X   X  '],
  ['    XSsX     ','   XTtTX     ','    XTtTX    ','XQX  XTtXXQX ','XQQXXOOXXQQX ','XQRQXOoOXQRQX',' XXXOOoOOXXX ','XoXOEOOEOXoX ','XoXOOoOOOXoX ',' XXOoOoOoXX  ',' XoXXoX XoX  ','   X  X  X   '],
];

// ── FIRE IMP palette + sprite ──
const PAL_IMP={
  'R':'#cc2200','r':'#aa1800','D':'#880c00','d':'#ee3800',
  'O':'#ff6600','o':'#ff4400',
  'F':'#ff8800','f':'#ffaa00','Q':'#ffcc44',
  'E':'#ffff00','e':'#ffee44','i':'#ffffff',
  'H':'#661100','h':'#441000',
  'T':'#ff2200','t':'#dd1100',
  'B':'#330800','b':'#220400',
  'X':'#1a0400','x':'#0c0200',
};
const IMP_SPR=[
  ['  XhHHhX  ',' XhHXXHhX ','XxRRRRRRxX','XxRiEEiRxX','XxRRRRRRxX','XxRtTTtRxX','XxRRRRRRxX','XFfRRRRfFX','XFfRRRRfFX',' XFfRRfFX ','  XRRRRx  ','  xXXXXx  ','  xX  Xx  ','  x    x  '],
  ['  XhHHhX  ',' XhHXXHhX ','XxRRRRRRxX','XxRiEEiRxX','XxRRRRRRxX','XxRtTTtRxX','XxRRRRRRxX','XQFfRRfFQX','XQFfRRfFQX',' XFfRRfFX ','  XRRRRx  ','  xXXXXx  ','  xX  Xx  ','  x    x  '],
  ['  XhHHhX  ',' XhHXXHhX ','XxRRRRRRxX','XxRiEEiRxX','XxRRRRRRxX','XxRtTTtRxX','XFxRRRRxFX','XFfRRRRfFX',' XFfRRfFX ','  XRRRRx  ','  xRRRRx  ',' xXR  RXx ','xX X  X Xx','x         x'],
];

// ── DEMON KNIGHT palette + sprite ──
const PAL_DKNIGHT={
  'A':'#380010','a':'#540020','D':'#1c0008','d':'#6a0030',
  'P':'#880030','p':'#aa0040','Q':'#cc0060',
  'S':'#d0c8b0','s':'#b0a890','M':'#808090',
  'E':'#ff0030','e':'#ff4466','i':'#ff0000',
  'H':'#2a0010','h':'#180008',
  'C':'#cc3000','c':'#aa2000',
  'G':'#606870','g':'#404858',
  'T':'#1a0c04','t':'#100804',
  'X':'#0e0004','x':'#060002',
};
const DKNIGHT_SPR=[
  ['  XHHHHHHx  ',' XHHaAAAAHHx ','XHHaDAAAAaDHx','XHaDPAAAAPaDx','XHaDPHHHHPaDx','XHaDPiEEiPaDx','XHaDPHHHHPaDx','XHaDAAAAAAAAx','XHaGGGGGGGGAx','XaGGGGGGGGGGx','XaGGSSGGSSGGx','XaGGSSGGSSGGx',' XaAAAAAAAAAx',' XaTTTTTTTAx ','  XTTTTTTTx  ','  xXTT TTXx  ','  x X   X x  '],
  ['  XHHHHHHx  ',' XHHaAAAAHHx ','XHHaDAAAAaDHx','XHaDPAAAAPaDx','XHaDPHHHHPaDx','XHaDPiEEiPaDx','XHaDPHHHHPaDx','XHaDAAAAAAAAx','XHaGGGGGGGGAx','XaGGGGGGGGGGx','XaGGSSGGSSGGx',' XaAAAAAAAAAx',' XaTTTTTTTAx ','  XaTTTATTax ',' xXTT   TTXx ','xX X     X Xx'],
  ['  XHHHHHHx  ',' XHHaAAAAHHx ','XHHaDAAAAaDHx','XHaDPAAAAPaDx','XHaDPHHHHPaDx','XHaDPiEEiPaDx','XHaDPHHHHPaDx','XHaDAAAAAAAAx','XaGGGGGGGGGGx','XaGGSSGGSSGGx','XaGGSSGGSSGGx',' XaAAAAAAAAAx','  XaTTATTaTx ','  xXTTATTXx  ',' xX X   X Xx ','xX   X X  Xx '],
];

// ── LAVA BAT palette + sprite ──
const PAL_LAVABAT={
  'B':'#220800','b':'#381000','D':'#100400','d':'#4a1800',
  'R':'#cc3800','r':'#aa2800','O':'#ff6600','o':'#ff4400',
  'F':'#ff8800','f':'#ffaa00','Q':'#ffcc44',
  'E':'#ff6600','e':'#ff9900','i':'#ffcc00',
  'W':'#ff4400','w':'#dd3300',
  'C':'#551800','c':'#441000',
  'X':'#0c0200','x':'#060100',
};
const LAVABAT_SPR=[
  ['XoOwWBbWwOoX  ','XoOWWBbBWWOoX ','XOWWWCcCWWWOX ','XOWWCiEiCWWOX ','XOWWCiEiCWWOX ','XOWWCcCcCWWOX ','XoOwWBbWwOoX  ','XoOwWBBWwOoX  ',' XoOwWWwOoX   ','  XxXWXxX     '],
  ['  XBbBBBbBX   ',' XoBBCcCBBoX  ','XoOBBCiEiCBBoX','XoOBBCiEiCBBoX','XoOBBCcCcCBBoX','XOWWBBBBBBWWoX','XOwWWBBBWWwOX ','XoOwWBBBwOoX  ',' XoOwBBwOoX   ','  XxXBBXxX    '],
];
