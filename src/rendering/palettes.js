// ═══════════════════════════════════════════════════════
// FIRE RED STYLE PALETTES
// ═══════════════════════════════════════════════════════
const PAL_WIZARD = {
  // Skin
  'S':'#f8c878','s':'#e8a840','k':'#c07830',
  // Robe — dark blue/purple (FR style)
  'R':'#303878','r':'#202860','L':'#4858a8','l':'#384898',
  // Hat
  'H':'#181828','h':'#242438','X':'#100818',
  // Hat band + belt
  'V':'#8833cc','v':'#6622aa',
  // Staff wood
  'W':'#986030','w':'#784820',
  // Orb glow
  'O':'#cc44ff','o':'#9922dd','0':'#eeaaff',
  // Beard/hair white
  'B':'#e8e8e8','b':'#c8c8c8',
  // Boot
  'T':'#3a2010','t':'#5a3820',
  // Eye
  'E':'#1a1a3a','e':'#4466ff',
  // Gold trim
  'G':'#d4a030','g':'#b08020',
  // Belt
  'C':'#8833cc',
};

// ── WARRIOR palette — dark armour, red cape, sword glow ──
const PAL_WARRIOR_P = {
  'S':'#f8c878','s':'#e8a840','k':'#c07830',
  'R':'#5a5a6a','r':'#3a3a50','L':'#888898','l':'#686878', // armour plates
  'H':'#2a2a3a','h':'#3a3a4a','X':'#181828',
  'V':'#cc2222','v':'#992200',  // red cape band
  'W':'#ccccdd','w':'#9999aa', // sword blade
  'O':'#ff4422','o':'#cc2200','0':'#ffaa88', // fire glow on sword
  'B':'#cc9922','b':'#aa7710', // gold hair
  'T':'#2a1808','t':'#4a2a14',
  'E':'#1a1a1a','e':'#cc2200',
  'G':'#ddaa00','g':'#bb8800',
  'C':'#cc2222',
};

// ── ARCHER palette — forest green hood, brown leathers ──
const PAL_ARCHER_P = {
  'S':'#f8c878','s':'#e8a840','k':'#c07830',
  'R':'#2a5a28','r':'#1a3a18','L':'#44882a','l':'#2a6620', // forest green
  'H':'#1a2a18','h':'#2a3a22','X':'#0a1408',
  'V':'#44aa22','v':'#228810',  // bright green accent
  'W':'#986030','w':'#784820', // bow wood
  'O':'#22ff88','o':'#00cc44','0':'#aaffcc', // plasma/arrow glow
  'B':'#cc8822','b':'#aa6610', // auburn hair
  'T':'#3a2010','t':'#5a3820',
  'E':'#1a1a1a','e':'#22cc44',
  'G':'#88aa22','g':'#668810',
  'C':'#44aa22',
};

// ── VIKING palette — brown furs, bone helmet, orange rage glow ──
const PAL_VIKING_P = {
  'S':'#d4a870','s':'#b88848','k':'#986828', // tanned skin
  'R':'#7a5530','r':'#5a3a1a','L':'#aa8840','l':'#886620', // fur/hide armour
  'H':'#c8b888','h':'#a89868','X':'#887848', // bone/horn helmet
  'V':'#cc6600','v':'#aa4400',  // orange accent
  'W':'#aaaacc','w':'#888899', // axe blade
  'O':'#ff7700','o':'#cc4400','0':'#ffcc66', // fire glow on axe
  'B':'#ddaa44','b':'#bb8822', // golden beard
  'T':'#4a2808','t':'#6a3a14',
  'E':'#1a1a1a','e':'#cc4400',
  'G':'#ddaa00','g':'#bb8800',
  'C':'#cc6600',
};

// ── NECROMANTE — ossos claros, tecido verde profundo e energia profana ──
const PAL_NECROMANCER = {
  'S':'#c7c3a7','s':'#9f9b82','k':'#746f5f',
  'R':'#174a36','r':'#0c2d22','L':'#3f8b58','l':'#27633f',
  'H':'#34343f','h':'#20202a','X':'#121219',
  'V':'#70d98b','v':'#429d63','W':'#c7d6cf','w':'#74877e',
  'O':'#6dffb0','o':'#37ba78','0':'#d7ffe7',
  'B':'#81715d','b':'#554737','T':'#251c21','t':'#3c2c33',
  'E':'#090b0c','e':'#70ff9d','G':'#8153b8','g':'#56327d','C':'#70d98b',
};

// ═══════════════════════════════════════════════════════
// PALETTES — Redesigned for richer pixel art
// ═══════════════════════════════════════════════════════

// GOBLIN — brighter green, leather gear, big ears, glowing red eyes
const PAL_GOBLIN = {
  'X':'#16200e',
  'G':'#4fc93c','g':'#359428','d':'#83e85e','D':'#205e14',
  'E':'#ff2a12','e':'#a8140a','i':'#ffa07a',
  'W':'#f5eedb','w':'#c9bd97',
  'B':'#7c4b1e','b':'#52300e','N':'#a5762f',
  'R':'#d63a1e','r':'#8f2008',
  'S':'#cfd8de','P':'#8a5a26',
};

// ORC — imposing, green warrior, scars, tribal armor
const PAL_ORC = {
  'X':'#101a0c',
  'G':'#57a33a','g':'#3d7d26','d':'#8cc86a','D':'#234a12',
  'E':'#ff2412','e':'#a01008','i':'#ff9d70',
  'W':'#f4ead0','w':'#c9bd97',
  'A':'#6e6a78','a':'#4a4754',
  'B':'#6d3f14','b':'#48280a','N':'#96631f',
  'R':'#b32914','r':'#7e1c0c',
  'S':'#cfd9df','P':'#8a5a26',
};

// SKELETON — detailed bone anatomy, rusted armor fragments, glow eyes
const PAL_SKELETON = {
  'X':'#191d22',
  'W':'#f2ede0','w':'#c9c2ae','s':'#97917e',
  'E':'#ff2418','i':'#ff8c66',
  'A':'#7d8894','a':'#545c66',
  'C':'#8a4a1e','c':'#5e3210','Y':'#d9b13c',
  'R':'#7e1a10','r':'#5a100a',
};

// TROLL — massive, mossy green, rock-like skin, tusks
const PAL_TROLL = {
  'X':'#0f1410',
  'Q':'#6b7d5e','q':'#4e5f45','D':'#2f3d2a',
  'M':'#8fb56a','m':'#6f9450',
  'E':'#ff3018','e':'#a81208','i':'#ffa070',
  'W':'#e8e0c8','w':'#c0b898',
  'B':'#4a3418','b':'#2f1f0c',
};

// SPIDER — black widow style, sleek body, red markings
const PAL_SPIDER = {
  'X':'#0d0a12',
  'K':'#26202e','k':'#171320','L':'#3a3346',
  'E':'#ff2020','e':'#a01010','i':'#ff7060',
  'R':'#cc1622','r':'#8a0e18',
  'W':'#d8d0e0',
};

// ── SNOW PALETTES (kept, slightly enhanced) ──
const PAL_SNOW_TIGER = {
  'W':'#eaf0f8','w':'#c8d4e4','s':'#a8b8cc',
  'S':'#d4dcea','d':'#8892aa',
  'B':'#182030','b':'#0c1020',
  'E':'#ff9900','e':'#cc6600','i':'#ffcc44',
  'N':'#f0c8a8','n':'#d09878',
  'T':'#848898','t':'#606478',
  'C':'#b8c8dc','c':'#98aec8',
  'X':'#3c3c50','x':'#282838',
};
const PAL_SNOW_ZOMBIE = {
  'F':'#b8d8d8','f':'#8ab8b8','D':'#6898a8','d':'#4a7888', // icy flesh
  'H':'#384858','h':'#283848',                              // dark hair
  'E':'#ee1111','e':'#cc0000','i':'#ff5555',                // red eyes
  'B':'#6880a8','b':'#5068a0',                              // torn rags
  'R':'#aa3333','r':'#883333',                              // blood
  'T':'#485868','t':'#384858',                              // boots
  'W':'#d8e4ec','w':'#b8c8d4',                              // bone
  'S':'#c8e0f0','s':'#a8c8e0',                              // ice crystals
  'N':'#e8f4f8','n':'#c0d8e8',                              // frost
  'G':'#2a3848','g':'#1a2838',                              // shadow
  'X':'#182028','x':'#101820',                              // outline
};
const PAL_ICE_GOLEM = {
  'I':'#b8e4ff','i':'#88c8f0',                              // ice blue body
  'L':'#e0f4ff','l':'#f8fbff',                              // light crystal
  'D':'#5098c8','d':'#3878a8',                              // dark ice
  'G':'#1c5888','g':'#0c3868',                              // deep shadow
  'E':'#44ffff','e':'#00eeff',                              // cyan glow eyes
  'C':'#e8f8ff','c':'#c0e8f8',                              // crystal highlight
  'K':'#88c8e8','k':'#60a8cc',                              // arm/body
  'X':'#1c3850','x':'#102030',                              // outline
  'A':'#aaddf8','a':'#78bcec',                              // accent
};
