// ═══════════════════════════════════════════════════════
// GOBLIN SPRITES — 14×14px with armor and big ears
// ═══════════════════════════════════════════════════════
const GOB_DOWN = [
  ['   XXXXXX   ','  XGdGGGGX  ',' XGdGGGGGGX ','XGGGGGGGGGGX','XgGiEGGEiGgX','XgGEeGGeEGgX',' XGGwWWwGGX ',' XgGGGGGGgX ','  XNBBBBNX  ',' XBbRRRRbBX ',' XBbRrrRbBX ','  XgGXXGgX  ','  XbbXXbbX  ','   XX  XX   '],
  ['   XXXXXX   ','  XGdGGGGX  ',' XGdGGGGGGX ','XGGGGGGGGGGX','XgGiEGGEiGgX','XgGEeGGeEGgX',' XGGwWWwGGX ',' XgGGGGGGgX ','  XNBBBBNX  ',' XBbRRRRbBX ',' XBbRrrRbBX ',' XgGX  XGgX ',' XbbX  XbbX ',' XX      XX '],
  ['   XXXXXX   ','  XGdGGGGX  ',' XGdGGGGGGX ','XGGGGGGGGGGX','XgGiEGGEiGgX','XgGEeGGeEGgX',' XGGwWWwGGX ',' XgGGGGGGgX ','  XNBBBBNX  ',' XBbRRRRbBX ',' XBbRrrRbBX ','  XgGX XGgX ','  XbbX XbbX ','   XX   XX  '],
];
const GOB_UP = [
  ['   XXXXXX   ','  XGdGGGGX  ',' XGdGGGGGGX ','XGGGGGGGGGGX','XgGGGGGGGGgX','XgGGDDDDGGgX',' XGGGGGGGGX ',' XgGGGGGGgX ','  XNBBBBNX  ',' XBbBNNBbBX ',' XBbBNNBbBX ','  XgGXXGgX  ','  XbbXXbbX  ','   XX  XX   '],
  ['   XXXXXX   ','  XGdGGGGX  ',' XGdGGGGGGX ','XGGGGGGGGGGX','XgGGGGGGGGgX','XgGGDDDDGGgX',' XGGGGGGGGX ',' XgGGGGGGgX ','  XNBBBBNX  ',' XBbBNNBbBX ',' XBbBNNBbBX ',' XgGX  XGgX ',' XbbX  XbbX ',' XX      XX '],
  ['   XXXXXX   ','  XGdGGGGX  ',' XGdGGGGGGX ','XGGGGGGGGGGX','XgGGGGGGGGgX','XgGGDDDDGGgX',' XGGGGGGGGX ',' XgGGGGGGgX ','  XNBBBBNX  ',' XBbBNNBbBX ',' XBbBNNBbBX ','  XgGX XGgX ','  XbbX XbbX ','   XX   XX  '],
];
const GOB_SIDE = [
  [
    '   HDDDDg  ',
    '  HGGGGGGHg',
    ' HGGGmmGGGH',
    ' GGGLmmLGGG',
    ' GGGiEiGGGG',
    ' GGGwwTGGGG',
    ' HRRRRRRBHH',
    ' HRCccCRBH ',
    ' HRRRRRRBH ',
    '  BNbbNB   ',
    '  BAbbbB   ',
    ' BA   B    ',
    ' B     B   ',
  ],
  [
    '   HDDDDg  ',
    '  HGGGGGGHg',
    ' HGGGmmGGGH',
    ' GGGLmmLGGG',
    ' GGGiEiGGGG',
    ' GGGwwTGGGG',
    ' HRRRRRRBHH',
    ' HRCccCRBH ',
    ' HRRRRRRBH ',
    '  BNbbNB   ',
    ' BAAbbbB   ',
    ' BA    B   ',
    'aB          ',
  ],
  [
    '   HDDDDg  ',
    '  HGGGGGGHg',
    ' HGGGmmGGGH',
    ' GGGLmmLGGG',
    ' GGGiEiGGGG',
    ' GGGwwTGGGG',
    ' HRRRRRRBHH',
    ' HRCccCRBH ',
    ' HRRRRRRBH ',
    '  BNbbNB   ',
    '   bbbAAB  ',
    '    B  ABa ',
    '   B    Ba ',
  ],
];

// ═══════════════════════════════════════════════════════
// ORC — 14×16px, heavy armor, scars, war axe at side
// ═══════════════════════════════════════════════════════
const ORC_DOWN = [
  ['   XXXXX    S ','  XGGGGGX   S ',' XGdGGGGGX  P ','XGGdGGGGGGX P ','XgGiEGGEiGgXP ','XgGEeGGeEGgXP ','XGWgGGGGgWGXP ',' XGGwwwwGGX P ',' XAAaAAaAAX P ','XAgAaRRaAgAXP ','XAgAaRRaAgAXP ',' XbBbbbbBbX P ','  XgGXXGgX  P ','  XbbXXbbX  P ','   XX  XX   X '],
  ['   XXXXX    S ','  XGGGGGX   S ',' XGdGGGGGX  P ','XGGdGGGGGGX P ','XgGiEGGEiGgXP ','XgGEeGGeEGgXP ','XGWgGGGGgWGXP ',' XGGwwwwGGX P ',' XAAaAAaAAX P ','XAgAaRRaAgAXP ','XAgAaRRaAgAXP ',' XbBbbbbBbX P ',' XgGX  XGgX P ',' XbbX  XbbX P ',' XX      XX X '],
  ['   XXXXX    S ','  XGGGGGX   S ',' XGdGGGGGX  P ','XGGdGGGGGGX P ','XgGiEGGEiGgXP ','XgGEeGGeEGgXP ','XGWgGGGGgWGXP ',' XGGwwwwGGX P ',' XAAaAAaAAX P ','XAgAaRRaAgAXP ','XAgAaRRaAgAXP ',' XbBbbbbBbX P ','  XgGX XGgX P ','  XbbX XbbX P ','   XX   XX  X '],
];
const ORC_SIDE = [ORC_DOWN[1], ORC_DOWN[2]];

// ═══════════════════════════════════════════════════════
// SKELETON — 12×16px, full bone detail, helmet fragments, glowing eyes
// ═══════════════════════════════════════════════════════
const SKL_DOWN = [
  ['   XXXXXX   ','  XWWWWWWX  ',' XWwWWWWwWX ','XWWWWWWWWWWX','XWXXXWWXXXWX','XWXEiWWiEXWX','XWwWWWWWWwWX',' XWwwwwwwWX ','  XssWWssX  ',' XCAaAAaACX ',' XCAaRRaACX ',' XcAaRRaAcX ','  XwXXXXwX  ','  XsX  XsX  ','   XX  XX   '],
  ['   XXXXXX   ','  XWWWWWWX  ',' XWwWWWWwWX ','XWWWWWWWWWWX','XWXXXWWXXXWX','XWXEiWWiEXWX','XWwWWWWWWwWX',' XWwwwwwwWX ','  XssWWssX  ',' XCAaAAaACX ',' XCAaRRaACX ',' XcAaRRaAcX ',' XwX    XwX ',' XsX    XsX ',' XX      XX '],
  ['   XXXXXX   ','  XWWWWWWX  ',' XWwWWWWwWX ','XWWWWWWWWWWX','XWXXXWWXXXWX','XWXEiWWiEXWX','XWwWWWWWWwWX',' XWwwwwwwWX ','  XssWWssX  ',' XCAaAAaACX ',' XCAaRRaACX ',' XcAaRRaAcX ','  XwX  XwX  ','  XsX  XsX  ','   XX   XX  '],
];

// ═══════════════════════════════════════════════════════
// TROLL — 14×16px, giant mossy rock-creature with tusks
// ═══════════════════════════════════════════════════════
const TRL_DOWN = [
  ['    XXXXXX    ','   XQMQQMQX   ','  XQMQQQQMQX  ',' XQQQQQQQQQQX ',' XQQiEQQEiQQX ',' XQQEeQQeEQQX ',' XQQWqqqqWQQX ','  XQqqqqqqQX  ',' XMQQQQQQQQMX ','XMQQqQQQQqQQMX','XQQXqQQQQqXQQX','XqQXqqqqqqXQqX',' XX XqqqqX XX ','   XQqXXqQX   ','   XqqXXqqX   ','    XX  XX    '],
  ['    XXXXXX    ','   XQMQQMQX   ','  XQMQQQQMQX  ',' XQQQQQQQQQQX ',' XQQiEQQEiQQX ',' XQQEeQQeEQQX ',' XQQWqqqqWQQX ','  XQqqqqqqQX  ',' XMQQQQQQQQMX ','XMQQqQQQQqQQMX','XQQXqQQQQqXQQX','XqQXqqqqqqXQqX',' XX XqqqqX XX ','  XQqX  XqQX  ','  XqqX  XqqX  ','  XX      XX  '],
  ['    XXXXXX    ','   XQMQQMQX   ','  XQMQQQQMQX  ',' XQQQQQQQQQQX ',' XQQiEQQEiQQX ',' XQQEeQQeEQQX ',' XQQWqqqqWQQX ','  XQqqqqqqQX  ',' XMQQQQQQQQMX ','XMQQqQQQQqQQMX','XQQXqQQQQqXQQX','XqQXqqqqqqXQqX',' XX XqqqqX XX ','   XQqX XqQX  ','   XqqX XqqX  ','    XX   XX   '],
];

// ═══════════════════════════════════════════════════════
// SPIDER — 14×10px, black widow with 8 legs and red markings
// ═══════════════════════════════════════════════════════
const SPD = [
  ['  X X XX X X  ',' X XKKKKKKX X ','X XKkKRRKkKX X',' XKKKRrrRKKKX ','X XKKKRRKKKX X',' X XKKKKKKX X ','  XKiEKKEiKX  ',' X XEeKKeEX X ','X X XWKKWX X X','   X  XX  X   '],
  [' X X XX X X X ','  X KKKKKK X  ',' X XKkRRkKX X ','X XKKRrrRKKX X',' X XKKRRKKX X ','  X KKKKKK X  ',' X KiEKKEiK X ','X XXEeKKeEXX X','  X  WKKW  X  ','  X  X  X  X  '],
];

// ── Snow Tiger sprite (12×14) ──
const SNOW_TIGER = [
  [
    '  wwwwwwww  ',
    ' wWSSwwSSWw ',
    ' wBwwwwwBww ',
    ' wWEEWWEEWw ',
    ' wWNnNNNWww ',
    ' wWWWWWWWww ',
    ' CCCCCCCCcc ',
    ' cCCBCCBCcc ',
    ' TTTTTTTTTT ',
    ' tTBTttTBTt ',
    '  TT    TT  ',
    '  tt    tt  ',
  ],
  [
    '  wwwwwwww  ',
    ' wWSSwwSSWw ',
    ' wBwwwwwBww ',
    ' wWEEWWEEWw ',
    ' wWNnNNNWww ',
    ' wWWWWWWWww ',
    ' CCCCCCCCcc ',
    ' cCCBCCBCcc ',
    ' TTTTTTTTTT ',
    'tTBTttTBTt  ',
    ' TT    TTtt ',
    '  t      t  ',
  ],
  [
    '  wwwwwwww  ',
    ' wWSSwwSSWw ',
    ' wBwwwwwBww ',
    ' wWEEWWEEWw ',
    ' wWNnNNNWww ',
    ' wWWWWWWWww ',
    ' CCCCCCCCcc ',
    ' cCCBCCBCcc ',
    '  TTTTTTTT  ',
    ' tTBtttBTt  ',
    'TTt      tTT',
    '            ',
  ],
];

// ── Snow Zombie sprite (11×14) ──
const SNOW_ZOMBIE = [
  // idle — hunched undead
  [
    '  XGGGGGGX  ',
    ' XGHhHHhHGX ',
    'XGHhFfNfFhHX',
    'XGHFfNiEifFX',
    'XGHFfNiEifFX',
    'XGHHFfNfFHHX',
    ' XGHHFFFHGx ',
    ' XGBBBBBBGx ',
    'XGBbRBRbBBGx',
    'XGBBBBBBBGx ',
    'XGBBWwwWBGx ',
    ' XGBWwwWGx  ',
    '  XTTtTTXx  ',
    '   xtttxxx  ',
  ],
  // walk1 — shambling left
  [
    '  XGGGGGGX  ',
    ' XGHhHHhHGX ',
    'XGHhFfNfFhHX',
    'XGHFfNiEifFX',
    'XGHFfNiEifFX',
    'XGHHFfNfFHHX',
    ' XGHHFFFHGx ',
    ' XGBBBBBBGx ',
    'XGBbRBRbBBGx',
    'XGBBBBBBBGx ',
    'XGBBWwwWBGx ',
    'XGBWwwWGx   ',
    ' XTTtTXx    ',
    'xX t    Xxt ',
  ],
  // walk2 — shambling right
  [
    '  XGGGGGGX  ',
    ' XGHhHHhHGX ',
    'XGHhFfNfFhHX',
    'XGHFfNiEifFX',
    'XGHFfNiEifFX',
    'XGHHFfNfFHHX',
    ' XGHHFFFHGx ',
    ' XGBBBBBBGx ',
    'XGBbRBRbBBGx',
    'XGBBBBBBBGx ',
    'XGBBWwwWBGx ',
    '   XGBWwwWGx',
    '    XXTTtTXx',
    'xt      t Xx',
  ],
];

// ── Ice Golem sprite (12×15) ──
const ICE_GOLEM = [
  // idle — massive ice construct
  [
    '   XLLLLLLX  ',
    '  XLIIaIILlX ',
    ' XLIaIIIIaILX',
    ' XLIaEeEeaILX',
    ' XLIaEeEeaILX',
    ' XLIaIIIIaILX',
    '  XLIIIIILlX ',
    '  XKKKKKKKKX ',
    ' XKKIIIIIIKkX',
    'XKKKkkkkkKKKkX',
    'XKKKkDDDkKKKX ',
    'XKKKkDDDkKKKX ',
    ' XKKKkkkKKKX  ',
    '  XKK   KKX  ',
    '   Xkk  kkX  ',
  ],
  // walk1
  [
    '   XLLLLLLX  ',
    '  XLIIaIILlX ',
    ' XLIaIIIIaILX',
    ' XLIaEeEeaILX',
    ' XLIaEeEeaILX',
    ' XLIaIIIIaILX',
    '  XLIIIIILlX ',
    '  XKKKKKKKKX ',
    ' XKKIIIIIIKkX',
    'XKKKkkkkkKKKkX',
    'XKKKkDDDkKKKX ',
    'XKKKkDDDkKKKX ',
    ' XKKKkkkKKkX  ',
    '  XKK   kXKkX ',
    '   X     Xkk  ',
  ],
  // walk2
  [
    '   XLLLLLLX  ',
    '  XLIIaIILlX ',
    ' XLIaIIIIaILX',
    ' XLIaEeEeaILX',
    ' XLIaEeEeaILX',
    ' XLIaIIIIaILX',
    '  XLIIIIILlX ',
    '  XKKKKKKKKX ',
    ' XKKIIIIIIKkX',
    'XKKKkkkkkKKKkX',
    'XKKKkDDDkKKKX ',
    'XKKKkDDDkKKKX ',
    ' XKKkXkkKKKX  ',
    '  XkX   KKX  ',
    '   Xkk  kkX  ',
  ],
];

// ═══════════════════════════════════════════════════════
// WIZARD SPRITES — Fire Red style 16×20 logical px
// ═══════════════════════════════════════════════════════
// Directions: DOWN(front), UP(back), LEFT/RIGHT(side — flip for right)
// Frames per dir: [idle, walk1, walk2, cast1, cast2]
