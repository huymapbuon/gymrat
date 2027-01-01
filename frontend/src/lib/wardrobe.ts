// Gym clothes from blind bags (components/MysteryBag.jsx, Wardrobe.jsx), drawn on the lifter by
// components/Garments.jsx. An item is a cut, a print and a pair of inks, so an id says all there is to draw:
// `tee.camo.mint`. That makes more than 5,000 in every slot for either body. The 40-odd pieces of HERITAGE have
// one look each and a plain id: what people trained in from Egypt to the circus, and in Vietnam. So do the
// pieces of ANIME, ten outfits out of its stock characters. Every outfit is one of SETS; the whole of it on
// gives the lifter an aura (Lifter.jsx).
// No brand names and no logos: a registered logo changed a little can still infringe (Law on IP, art. 129).
//
// A day earns one bag when every exercise planned for it is done. What was in it is kept in S.bags by
// day, so two devices that open different days both keep theirs (lib/sync-merge.ts, a stamped map).
import { effectiveRoutines } from './history.ts'
import { coveredOn } from './today-done.js'
import { isoOf } from './format.ts'
import { queueOf } from './queue.ts'
import { TIERS } from './gym-rank.ts'
import type { Rank, Tier } from './gym-rank.ts'
import type { State } from '../types/model.ts'

export const SLOTS = ['top', 'bottom', 'shoes', 'extra'] as const
export type Slot = typeof SLOTS[number]
export type Rarity = 'common' | 'rare' | 'epic' | 'legend' | 'pro' | 'secret'
export type Who = 'male' | 'female'
/** `who`: cut for one body only. `rare`: never common, whatever its print. `era` and `place` are where the cut comes from, left out when unsure. */
export interface Cut { slot: Slot, name: string, era?: string, place?: string, who?: Who, rare?: boolean }
/** `c` the cloth, `p` the print on it, `a` the trim; `to` makes the cloth a gradient. */
export interface Ink { name: string, c: string, p: string, a: string, to?: string[] }

const cut = (slot: Slot, name: string, era?: string, place?: string, who?: Who): Cut => ({ slot, name, ...(era ? { era } : {}), ...(place ? { place } : {}), ...(who ? { who } : {}) })
export const CUTS: Record<string, Cut> = {
  tank: cut('top', 'Tank top', '1970s'), ribtank: cut('top', 'Ribbed tank'), quarterzip: cut('top', 'Quarter-zip top', '2020s', undefined, 'male'), stringer: cut('top', 'Stringer', '1980s', undefined, 'male'), jersey: cut('top', 'Basketball jersey', '1990s', 'USA'),
  tee: cut('top', 'Gym tee', '1950s'), oversize: cut('top', 'Oversized tee', '2020s'), ringer: cut('top', 'Ringer tee', '1970s', 'USA'), raglan: cut('top', 'Raglan tee', '1970s', 'USA'),
  cutoff: cut('top', 'Cut-off tee', '1990s'), croptee: cut('top', 'Cropped tee', '1980s'), compression: cut('top', 'Compression top', '2000s'),
  sweat: cut('top', 'Crew sweatshirt', '1920s', 'USA'), hooded: cut('top', 'Pullover hoodie', '1930s', 'USA'), track: cut('top', 'Track jacket', '1960s'),
  gridiron: cut('top', 'Football jersey', '2020s', 'USA'), slogan: cut('top', 'Slogan tee', '2020s', 'Vietnam'), polo: cut('top', 'Gym polo', '2020s', 'Vietnam'), longtank: cut('top', 'Drop-hem tank', '2010s', undefined, 'male'),
  halfzip: cut('top', 'Cropped half-zip', '2020s', undefined, 'female'), wraptee: cut('top', 'Tie-front tee', '2020s', undefined, 'female'),
  mixcrop: cut('top', 'Colour-block crop tee', '2020s', undefined, 'female'), bra: cut('top', 'Sports bra', '1977', 'USA', 'female'), highneck: cut('top', 'High-neck bra', '2020s', undefined, 'female'), longline: cut('top', 'Longline bra', '2020s', undefined, 'female'), leotard: cut('top', 'Aerobics leotard', '1980s', undefined, 'female'),

  gymshorts: cut('bottom', 'Gym shorts', '2010s'), shortshorts: cut('bottom', 'Short shorts', '1970s'), basket: cut('bottom', 'Basketball shorts', '1990s', 'USA'), bike: cut('bottom', 'Bike shorts', '1980s'),
  twoinone: cut('bottom', 'Two-in-one shorts', '2020s'), layered: cut('bottom', 'Shorts over tights', '2010s'), capri: cut('bottom', '3/4 tights', '2000s'), tights: cut('bottom', 'Seamless leggings', '2020s'), cuffed: cut('bottom', 'Cuffed joggers', '2010s'),
  trackpants: cut('bottom', 'Track pants', '1960s'), baggy: cut('bottom', 'Lifter baggies', '1988', 'USA'), parachute: cut('bottom', 'Parachute pants', '2020s'), cargo: cut('bottom', 'Cargo pants', '2020s'),
  breeches: cut('bottom', 'Gymnast breeches', '1890s', 'Europe', 'male'), flare: cut('bottom', 'Flared yoga pants', '2000s', undefined, 'female'), skort: cut('bottom', 'Tennis skort', '2010s', undefined, 'female'), bloomers: cut('bottom', 'Gym bloomers', '1920s', undefined, 'female'),

  hightop: cut('shoes', 'Canvas high tops', '1917', 'USA'), lowtop: cut('shoes', 'Canvas low tops', '1950s', 'USA'), plimsoll: cut('shoes', 'Plimsolls', '1870s', 'England'), runner: cut('shoes', 'Retro runners', '1970s', 'USA'),
  court: cut('shoes', 'Basketball high tops', '1980s', 'USA'), aerobic: cut('shoes', 'Aerobics shoes', '1980s'), wrestler: cut('shoes', 'Wrestling boots'), boxer: cut('shoes', 'Boxing boots'),
  lifting: cut('shoes', 'Lifting shoes'), crossflat: cut('shoes', 'Flat training shoes', '2010s'), toes: cut('shoes', 'Toe shoes', '2000s'), slides: cut('shoes', 'Gym slides'),
  barefoot: cut('shoes', 'Barefoot squat shoes', '2020s'), gum: cut('shoes', 'Badminton shoes'), maryjane: cut('shoes', 'Ballet yoga shoes', '2020s', undefined, 'female'),
  skate: { ...cut('shoes', 'Skate shoes', '1970s', 'USA'), rare: true }, slipon: { ...cut('shoes', 'Skate slip-ons', '1970s', 'USA'), rare: true },   // a barbell down the side: a wave there is a registered trademark, and upside down it is still too close
  knit: cut('shoes', 'Knit sock shoes', '2010s'), chunky: cut('shoes', 'Chunky sneakers', '1990s'),

  sweatband: cut('extra', 'Sweatband', '1980s'), bandana: cut('extra', 'Bandana', '1990s'), bucket: cut('extra', 'Bucket hat', '1990s'), visor: cut('extra', 'Visor', '1980s'),
  gymtowel: cut('extra', 'Gym towel'), liftbelt: cut('extra', 'Lifting belt'), wraps: cut('extra', 'Wrist wraps'), gloves: cut('extra', 'Lifting gloves', '1980s'), knees: cut('extra', 'Knee sleeves', '2010s'),
  tubesocks: cut('extra', 'Tube socks', '1970s', 'USA'), crewsocks: cut('extra', 'Crew socks', '2020s'), legwarmers: cut('extra', 'Leg warmers', '1980s'), fanny: cut('extra', 'Waist pack', '1980s'), armsleeve: cut('extra', 'Arm sleeve', '2000s', 'USA'),
  straps: cut('extra', 'Lifting straps'), palms: cut('extra', 'Palm grips', '2020s'), elbows: cut('extra', 'Elbow sleeves'), anklecuff: cut('extra', 'Ankle cuffs', '2020s'), hipband: cut('extra', 'Hip band', '2010s'), neckerchief: cut('extra', 'Neckerchief'),
}

/** The prints; the second half is rarer. */
export const PRINTS: Record<string, string> = {
  plain: 'Plain', hoops: 'Hoops', pin: 'Pinstripe', sash: 'Sash', chevron: 'Chevron', dots: 'Dots', halves: 'Two-tone', check: 'Checkerboard', plaid: 'Plaid',
  zebra: 'Zebra', camo: 'Camo', bolts: 'Lightning', stars: 'Stars', comb: 'Honeycomb knit', splash: 'Nineties shapes', leopard: 'Leopard', flame: 'Flames', plates: 'Plates',
}
/** What a slogan tee says: gym jokes of our own. Which one is in the id, by its print. */
const SLOGANS = [['1 SET', 'NỮA'], ['MAI', 'TẬP BÙ'], ['ĐỪNG HỎI', 'MẤY KÝ'], ['ĂN 3', 'CHÉN'], ['NGÀY CHÂN', 'BỊ ĐAU'], ['ĐANG NGHỈ', 'GIỮA SET'], ['THỞ ĐI', 'ÔNG ƠI'], ['NGỦ CŨNG', 'LÀ TẬP'], ['LEO XONG', 'LẦU 2']] as const
export const sloganOf = (print: string): readonly string[] => SLOGANS[Math.max(0, PRINT_IDS.indexOf(print)) % SLOGANS.length]!

const PRINT_IDS = Object.keys(PRINTS), PLAIN = PRINT_IDS.slice(0, 9), FANCY = PRINT_IDS.slice(9)

const K = '#17131f', W = '#fff1dc'
export const INKS: Record<string, Ink> = {
  black: { name: 'Black', c: K, p: W, a: '#e5192f' }, cream: { name: 'Cream', c: W, p: K, a: '#e5192f' }, grey: { name: 'Heather grey', c: '#b9b4ad', p: K, a: W }, coal: { name: 'Charcoal', c: '#4d4855', p: K, a: '#8fe3c0' },
  navy: { name: 'Navy', c: '#1f3a7a', p: W, a: '#ffc928' }, sky: { name: 'Sky blue', c: '#7cc7f2', p: '#1f3a7a', a: W }, teal: { name: 'Teal', c: '#0f7f86', p: W, a: '#ffb27a' }, mint: { name: 'Mint', c: '#8fe3c0', p: '#0f5c4d', a: W },
  forest: { name: 'Forest green', c: '#1f6b45', p: W, a: '#ffc928' }, olive: { name: 'Olive', c: '#6f7440', p: K, a: W }, sand: { name: 'Sand', c: '#d9b98a', p: '#6b4226', a: W }, brown: { name: 'Brown', c: '#6b4226', p: '#e8c79a', a: W },
  mustard: { name: 'Mustard', c: '#f0b429', p: K, a: W }, peach: { name: 'Peach', c: '#ffc09a', p: '#6d1030', a: W }, wine: { name: 'Wine', c: '#5e0f2c', p: '#ffb3c7', a: W }, pink: { name: 'Pink', c: '#ffa6c9', p: '#6d1030', a: W },
  mocha: { name: 'Mocha', c: '#8f6b57', p: W, a: '#3d2a22' }, mauve: { name: 'Mauve', c: '#a8788f', p: '#3d1f33', a: W }, powder: { name: 'Powder blue', c: '#b5cfe8', p: '#2f4a6b', a: W },
  lilac: { name: 'Lilac', c: '#b99cf0', p: '#2c1a5c', a: W }, purple: { name: 'Purple', c: '#5b2d9e', p: '#ffd166', a: W },
  // the special ones: a gradient under the print
  gold: { name: 'Gold', c: '#ffc928', p: '#7a4a00', a: '#fff6c9', to: ['#fff3b0', '#ffc928', '#b87a00'] }, chrome: { name: 'Chrome', c: '#cfd8e3', p: '#2b3442', a: '#ffffff', to: ['#ffffff', '#aab7c6', '#f4f8fc', '#7d8b9c'] },
  acid: { name: 'Neon green', c: '#b6ff2e', p: K, a: '#ff2ea6', to: ['#eaff5c', '#9dff1f'] }, laser: { name: 'Neon pink', c: '#ff4fb8', p: '#fff200', a: '#22e6ff', to: ['#ff8ad2', '#ff2ea6'] },
  holo: { name: 'Hologram', c: '#c9b8ff', p: '#3d2a8c', a: '#ffffff', to: ['#8ff5ff', '#c9b8ff', '#ffb8ec', '#fff3a8', '#9dffc9'] }, galaxy: { name: 'Galaxy', c: '#3d2a8c', p: '#ffe27a', a: '#ff8ad2', to: ['#160d3d', '#5b2d9e', '#c43aa8', '#1f3a9a'] },
}
const INK_IDS = Object.keys(INKS), SPECIAL = INK_IDS.filter(i => INKS[i]!.to), NORMAL = INK_IDS.filter(i => !INKS[i]!.to)

/** One look each. `cut` and `print` are what Garments.jsx draws, some of them only there. */
export interface Heritage extends Cut { cut: string, print: string, ink: Ink }
const ink = (c: string, p: string, a: string): Ink => ({ name: '', c, p, a })
const old = (slot: Slot, name: string, era: string, place: string, cutId: string, print: string, colours: Ink, who?: Who): Heritage => ({ ...cut(slot, name, era, place, who), cut: cutId, print, ink: colours })
const WHITE = '#fffaf0', GOLD = '#ffc928', BROWN = '#7a4a26'
export const HERITAGE: Record<string, Heritage> = {
  exomis: old('top', 'One-shoulder tunic', 'c. 500 BC', 'Greece', 'tunic', 'plain', ink(WHITE, '#1f5fa8', '#1f5fa8')),
  strophium: old('top', 'Strophium', '4th century', 'Rome', 'bandeau', 'plain', ink('#8a1538', GOLD, GOLD), 'female'),
  strongman: old('top', 'Strongman leopard', '1890s', 'Circus', 'pelt', 'leopard', ink('#f0b429', K, '#6b4226')),
  gi: old('top', 'Judo jacket', '1900s', 'Japan', 'gi', 'plain', ink(WHITE, K, K)),
  voxanh: old('top', 'Blue martial arts jacket', '', 'Vietnam', 'gi', 'plain', ink('#1f66c9', WHITE, GOLD)),
  baba: old('top', 'Áo bà ba', '', 'Vietnam', 'baba', 'plain', ink('#5a3423', '#e8c79a', '#e8c79a')),
  saovang: old('top', 'Red flag tee', '', 'Vietnam', 'startee', 'plain', ink('#a80d1e', GOLD, GOLD)),
  middy: old('top', 'Sailor blouse', '1920s', 'USA', 'middy', 'plain', ink(WHITE, '#1f3a7a', '#1f3a7a'), 'female'),
  zodog: old('top', 'Mongolian wrestling jacket', '', 'Mongolia', 'zodog', 'plain', ink('#1f5fc4', GOLD, GOLD), 'male'),
  kungfu: old('top', 'Kung fu jacket', '', 'China', 'kungfu', 'plain', ink(K, WHITE, WHITE)),

  shendyt: old('bottom', 'Shendyt kilt', 'c. 2000 BC', 'Egypt', 'kilt', 'pleats', ink(WHITE, '#c9b68f', '#1f8fa8')),
  kho: old('bottom', 'Khố', '', 'Vietnam', 'loin', 'plain', ink('#5a3423', '#e8c79a', '#e8a91c'), 'male'),
  langot: old('bottom', 'Kushti langot', '', 'India', 'loin', 'plain', ink('#ff9a2e', '#7a1f0a', '#fff1dc'), 'male'),
  laamb: old('bottom', 'Laamb wrap', '', 'Senegal', 'loin', 'kente', ink('#1f6b45', GOLD, K), 'male'),
  subligar: old('bottom', 'Subligaculum', '4th century', 'Rome', 'shortshorts', 'plain', ink('#8a1538', GOLD, GOLD)),
  pahlavan: old('bottom', 'Zurkhaneh breeches', '', 'Iran', 'kneepants', 'paisley', ink('#0f5f7a', GOLD, GOLD), 'male'),
  kispet: old('bottom', 'Oil wrestling kispet', '', 'Turkey', 'kneepants', 'stitch', ink(K, '#d9b98a', '#d9b98a'), 'male'),
  mawashi: old('bottom', 'Sumo mawashi', '', 'Japan', 'mawashi', 'plain', ink('#4b2a8c', '#b99cf0', GOLD), 'male'),
  satba: old('bottom', 'Ssireum satba', '', 'Korea', 'satba', 'plain', ink('#2b6fd6', WHITE, WHITE), 'male'),
  tartan: old('bottom', 'Highland Games kilt', '', 'Scotland', 'kilt', 'plaid', ink('#1f6b45', '#16324f', GOLD)),
  hakama: old('bottom', 'Hakama', '', 'Japan', 'hakama', 'pleats', ink('#22264f', '#5660a8', WHITE)),
  muaythai: old('bottom', 'Muay Thai shorts', '', 'Thailand', 'thai', 'plain', ink('#1a4fd0', GOLD, GOLD)),
  abada: old('bottom', 'Capoeira trousers', '', 'Brazil', 'abada', 'plain', ink(WHITE, '#1f9e4b', '#1f9e4b')),
  sampin: old('bottom', 'Silat sampin', '', 'Malaysia', 'sampin', 'brocade', ink('#5b1a6b', GOLD, GOLD)),

  krepides: old('shoes', 'Greek sandals', 'c. 500 BC', 'Greece', 'sandal', 'plain', ink('#a8672e', K, GOLD)),
  caligae: old('shoes', 'Caligae', '1st century', 'Rome', 'caligae', 'plain', ink('#7a4a26', K, '#d9b98a')),
  deplop: old('shoes', 'Dép lốp', '1950s', 'Vietnam', 'tyre', 'plain', ink('#2a2630', W, '#8d8794')),
  tongong: old('shoes', 'Dép tổ ong', '1980s', 'Vietnam', 'combslide', 'comb', ink('#fff6df', '#c7a45a', '#e0c68a')),
  guoc: old('shoes', 'Guốc mộc', '', 'Vietnam', 'clog', 'plain', ink('#d9a25f', '#8a5a2b', K)),
  giayvai: old('shoes', 'Army canvas shoes', '', 'Vietnam', 'lowtop', 'plain', ink('#4f6b3a', W, '#2f4224')),
  geta: old('shoes', 'Geta', '', 'Japan', 'geta', 'plain', ink('#c98f4e', '#8a5a2b', '#a80d1e')),
  gutal: old('shoes', 'Gutal boots', '', 'Mongolia', 'gutal', 'plain', ink('#6b2f1a', GOLD, GOLD)),
  mojari: old('shoes', 'Mojari', '', 'India', 'mojari', 'plain', ink('#a80d5e', GOLD, GOLD)),
  ghillies: old('shoes', 'Ghillie brogues', '', 'Scotland', 'ghillie', 'plain', ink(K, W, W)),
  strongboots: old('shoes', 'Strongman boots', '1890s', 'Circus', 'wrestler', 'plain', ink('#6b4226', W, GOLD)),

  olive: old('extra', 'Olive wreath', 'c. 500 BC', 'Greece', 'wreath', 'plain', ink('#5f9e3a', '#2f5a1c', GOLD)),
  nonla: old('extra', 'Nón lá', '', 'Vietnam', 'nonla', 'plain', ink('#f2dca6', '#a8823f', '#a80d5e')),
  khanran: old('extra', 'Khăn rằn', '', 'Vietnam', 'scarf', 'check', ink(WHITE, K, K)),
  mongkhon: old('extra', 'Mongkhon', '', 'Thailand', 'mongkhon', 'plain', ink(GOLD, '#1a4fd0', '#1f9e4b')),
  hachimaki: old('extra', 'Hachimaki', '', 'Japan', 'hachimaki', 'plain', ink(WHITE, '#a80d1e', '#a80d1e')),
  lucha: old('extra', 'Lucha libre mask', '1930s', 'Mexico', 'mask', 'plain', ink('#1f66c9', GOLD, WHITE)),
  usekh: old('extra', 'Usekh collar', 'c. 2000 BC', 'Egypt', 'collar', 'plain', ink(GOLD, '#1f8fa8', '#a80d1e')),
  galea: old('extra', 'Gladiator helmet', '1st century', 'Rome', 'helmet', 'plain', ink('#d9a441', '#7a4a00', '#a80d1e')),
  yoke: old('extra', 'Ball game yoke', 'c. 500', 'Maya', 'yoke', 'brocade', ink('#3f8f74', '#f2dca6', GOLD)),
  goldbelt: old('extra', 'Champion belt', '1890s', 'Circus', 'champ', 'plain', ink(BROWN, GOLD, GOLD)),
}

/** Outfits from anime, by set, and each piece by its slot: `ninja-top`. They are the stock characters of the genre in
 *  colours of our own: no character, no name, no emblem. The haori has waves on it, a pattern as old as Japan, since
 *  three of the patterns of a famous series are registered trademarks there. */
const piece = (name: string, cutId: string, print: string, colours: Ink, who?: Who) => ({ name, cutId, print, colours, who })
const OUTFITS: Record<string, Record<Slot, ReturnType<typeof piece>>> = {
  dojo: { top: piece('Orange dojo jacket', 'dogi', 'plain', ink('#f47b20', K, K)), bottom: piece('Dojo trousers', 'gipants', 'plain', ink('#f47b20', K, K)), shoes: piece('Dojo boots', 'dojoboots', 'plain', ink(K, '#f47b20', '#f47b20')), extra: piece('Weighted wristbands', 'weights', 'plain', ink('#4d4855', WHITE, '#f47b20')) },
  hero: { top: piece('Hero suit top', 'hero', 'plain', ink('#12a594', WHITE, GOLD)), bottom: piece('Hero suit tights', 'herotights', 'plain', ink('#12a594', WHITE, GOLD)), shoes: piece('Hero boots', 'heroboots', 'plain', ink(GOLD, K, WHITE)), extra: piece('Hero cape', 'cape', 'plain', ink(WHITE, K, GOLD)) },
  sword: { top: piece('Wave haori', 'haori', 'waves', ink('#1c4f8f', '#a9dcf5', WHITE)), bottom: piece('Swordsman hakama', 'hakama', 'pleats', ink('#2b2a35', '#6b6880', '#a9dcf5')), shoes: piece('Tabi and zori', 'zori', 'plain', ink('#d9b98a', K, '#1c4f8f')), extra: piece('Wooden sword', 'bokken', 'plain', ink('#b87a3d', '#7a4a26', '#1c4f8f')) },
  ninja: { top: piece('Ninja jacket', 'shinobi', 'plain', ink('#3b3566', '#8f86d9', '#8f86d9')), bottom: piece('Ninja trousers', 'shinwrap', 'plain', ink('#3b3566', WHITE, '#8f86d9')), shoes: piece('Ninja sandals', 'ninjashoes', 'plain', ink('#3b3566', WHITE, '#8f86d9')), extra: piece('Plated headband', 'plated', 'plain', ink('#3b3566', K, '#cfd8e3')) },
  pirate: { top: piece('Pirate vest', 'openvest', 'plain', ink('#6d28b8', GOLD, GOLD)), bottom: piece('Rolled pirate shorts', 'rolled', 'plain', ink('#e8d3a4', '#8a5a2b', '#f2642b')), shoes: piece('Deck sandals', 'decksandal', 'plain', ink('#7a4a26', K, GOLD)), extra: piece('Straw hat', 'strawhat', 'plain', ink('#f2cf73', '#a8742a', '#6d28b8')) },
  gang: { top: piece('Long school coat', 'gakuran', 'plain', ink('#26222f', GOLD, GOLD)), bottom: piece('Bontan trousers', 'bontan', 'plain', ink('#26222f', GOLD, GOLD)), shoes: piece('Iron geta', 'geta', 'plain', ink('#77808f', K, '#e5192f')), extra: piece('Torn school cap', 'gangcap', 'plain', ink('#26222f', WHITE, GOLD)) },
  space: { top: piece('Battle armour', 'armour', 'plain', ink(WHITE, '#5b2d9e', '#3ddc84')), bottom: piece('Armoured tights', 'tassets', 'plain', ink('#5b2d9e', WHITE, '#3ddc84')), shoes: piece('Armour boots', 'armourboots', 'plain', ink(WHITE, '#5b2d9e', '#3ddc84')), extra: piece('Power scanner', 'scanner', 'plain', ink(WHITE, K, '#3ddc84')) },
  ring: { top: piece('Ring robe', 'robe', 'plain', ink('#1f3a9a', GOLD, GOLD)), bottom: piece('Boxing trunks', 'trunks', 'plain', ink('#1f3a9a', GOLD, GOLD)), shoes: piece('Ring boots', 'boxer', 'plain', ink(WHITE, '#1f3a9a', '#1f3a9a')), extra: piece('Boxing gloves', 'boxgloves', 'plain', ink('#a80d1e', WHITE, WHITE)) },
  pilot: { top: piece('Pilot suit', 'pilot', 'plain', ink('#eef2f7', '#ff7a1a', '#ff7a1a')), bottom: piece('Pilot suit legs', 'pilotlegs', 'plain', ink('#eef2f7', '#2b3442', '#ff7a1a')), shoes: piece('Pilot boots', 'pilotboots', 'plain', ink('#2b3442', WHITE, '#ff7a1a')), extra: piece('Pilot headset', 'headset', 'plain', ink('#ff7a1a', WHITE, '#22e6ff')) },
  magic: { top: piece('Ribbon top', 'ribbon', 'plain', ink(WHITE, '#ff6fb0', '#ff6fb0'), 'female'), bottom: piece('Ribbon skirt', 'ribbonskirt', 'plain', ink('#ff8fc4', WHITE, GOLD), 'female'), shoes: piece('Ribbon boots', 'ribbonboots', 'plain', ink('#ff8fc4', WHITE, GOLD), 'female'), extra: piece('Star tiara', 'tiara', 'plain', ink(GOLD, WHITE, '#ff6fb0'), 'female') },
}
export const ANIME: Record<string, Heritage> = Object.fromEntries(Object.entries(OUTFITS).flatMap(([set, o]) => SLOTS.map(slot => {
  const { name, cutId, print, colours, who } = o[slot]
  return [`${set}-${slot}`, old(slot, name, '', 'Anime', cutId, print, colours, who)]
})))

/** A whole outfit in one bag: kept and worn as a top, it takes the place of every slot. A slot it leaves out stays bare;
 *  on a woman, a bare chest and posing trunks become a sports bra and bike shorts, and a sports bra becomes a tank on a man (Garments.jsx suitOf). `glow` is its aura,
 *  `as` who one turns into while wearing it. */
interface As { hair?: string, beard?: string, body?: Who, tall?: number, huge?: boolean }   // the hair and beard it was drawn from, on a man unless `body` says a woman; the height next to everyone else's; `huge`: more than the body of its rarity (lib/lifter.ts CHAMPION)
export interface Suit extends Heritage { glow: string, as?: As, wears: Partial<Record<Slot, { cut: string, ink: Ink, print?: string }>> }
const suit = (name: string, era: string, place: string, glow: string, wears: Suit['wears'], as?: As): Suit => ({ ...old('top', name, era, place, 'suit', 'plain', wears.bottom?.ink || ink(K, W, W)), glow, wears, ...(as ? { as } : {}) })
const RED = '#a80d1e', GREY = ink('#b9b4ad', K, '#8f8a84'), FEET = { cut: 'feet', ink: ink(W, K, K) }, BELT = { cut: 'liftbelt', ink: ink(BROWN, WHITE, GOLD) }, TEAM = ink(RED, GOLD, GOLD)
/** S+: first the bodybuilders of Vietnam: the pros, a world champion eight times over, a champion who repairs the machines of his own gym;
 *  two from outdoors: the pull-up bar, and the free class in a park every morning; and the coaches: two silver medals and a judge's
 *  clipboard after a start at 33, a podcast, a video channel. Then six known
 *  all over the world: a classic champion, and people who made training fun to watch. Board shorts above the knee for physique, black posing shorts for
 *  classic, both barefoot, are the rules of the pro qualifiers. */
export const PRO: Record<string, Suit> = {
  proboard: suit('Pro physique stage', '2020s', 'Vietnam', GOLD, { bottom: { cut: 'board', ink: ink(WHITE, '#ff8a1f', K), print: 'halves' }, shoes: FEET }, { hair: 'undercut' }),
  proclassic: suit('Pro classic stage', '2020s', 'Vietnam', '#7cc7f2', { bottom: { cut: 'posingshorts', ink: ink(K, W, GOLD) }, shoes: FEET, extra: { cut: 'medal', ink: TEAM } }, { hair: 'buzz', beard: 'goatee' }),
  proteam: suit('Vietnam team tracksuit', '2020s', 'Vietnam', '#ffb27a', { top: { cut: 'track', ink: ink(RED, '#1b2350', WHITE) }, bottom: { cut: 'trackpants', ink: ink('#1b2350', WHITE, WHITE) }, shoes: { cut: 'runner', ink: ink(WHITE, RED, RED) }, extra: { cut: 'medal', ink: TEAM } }),
  world: suit('Eight-time world champion', '2001–2026', 'Vietnam', GOLD, { bottom: { cut: 'posing', ink: ink('#1f3a9a', GOLD, GOLD) }, shoes: FEET, extra: { cut: 'winner', ink: TEAM } }, { hair: 'buzz', tall: 0.84 }),
  mechanic: suit('Gym owner and mechanic', '', 'Vietnam', '#b6ff2e', { top: { cut: 'stringer', ink: ink(K, W, W) }, bottom: { cut: 'shortshorts', ink: ink(WHITE, K, '#b9b4ad') }, shoes: { cut: 'lowtop', ink: ink(BROWN, W, GOLD) }, extra: { cut: 'tools', ink: BELT.ink } }, { hair: 'bald', tall: 0.84, huge: true }),
  pullup: suit('King of the pull-up bar', '2020s', 'Vietnam', '#8fe3c0', { bottom: { cut: 'gymshorts', ink: ink(K, W, '#e5192f') }, shoes: { cut: 'hightop', ink: ink(WHITE, K, '#e5192f') }, extra: { cut: 'bar', ink: ink(K, W, '#8fe3c0') } }, { hair: 'undercut' }),
  parkcoach: suit('Làng Hoa park coach', '2010s', 'Vietnam', '#ffb27a', { bottom: { cut: 'cuffed', ink: ink('#5e0f2c', WHITE, WHITE) }, shoes: { cut: 'runner', ink: ink(WHITE, '#1f9e4b', '#1f9e4b') }, extra: { cut: 'morning', ink: ink(WHITE, K, '#1f9e4b') } }, { hair: 'buzz' }),
  latestart: suit('Started at thirty-three', '2018', 'Vietnam', '#cfd8e3', { top: { cut: 'stringer', ink: ink(RED, WHITE, WHITE) }, bottom: { cut: 'gymshorts', ink: ink(K, W, RED) }, shoes: { cut: 'lifting', ink: ink(WHITE, K, RED) }, extra: { cut: 'judge', ink: ink(K, WHITE, WHITE) } }, { hair: 'buzz' }),
  podcast: suit('Coach with a podcast', '2020s', 'Vietnam', '#ffa6c9', { top: { cut: 'bra', ink: ink(WHITE, K, '#ffa6c9') }, bottom: { cut: 'flare', ink: ink(WHITE, K, '#ffa6c9') }, shoes: { cut: 'knit', ink: ink(WHITE, '#a8326e', '#ffa6c9') }, extra: { cut: 'podcast', ink: ink('#ffa6c9', K, WHITE) } }, { hair: 'long', body: 'female' }),
  vlogger: suit('Workout vlogger', '2020s', 'Vietnam', '#b99cf0', { top: { cut: 'stringer', ink: ink(K, W, W) }, bottom: { cut: 'gymshorts', ink: ink(K, W, W) }, shoes: { cut: 'chunky', ink: ink(WHITE, K, '#b99cf0') }, extra: { cut: 'vlog', ink: ink(K, W, W) } }, { hair: 'twoblock' }),
  classicking: suit('Six-time classic champion', '2019–2024', 'Canada', GOLD, { bottom: { cut: 'posing', ink: ink(K, W, '#4d4855') }, shoes: FEET, extra: { cut: 'sixer', ink: ink(RED, WHITE, WHITE) } }, { hair: 'undercut', beard: 'moustache' }),
  aesthetic: suit('King of aesthetics', '2010s', 'USA', '#7cc7f2', { top: { cut: 'stringer', ink: ink('#c9a9a6', K, K) }, bottom: { cut: 'cargo', ink: ink(K, W, W) }, shoes: { cut: 'runner', ink: ink(K, W, W) }, extra: { cut: 'phones', ink: ink(K, WHITE, '#7cc7f2') } }, { hair: 'twoblock' }),
  bulk: suit('King of the bulk', '2020s', 'USA', '#ffb27a', { top: { cut: 'tee', ink: ink('#3d5470', WHITE, WHITE) }, bottom: { cut: 'shortshorts', ink: ink(K, W, W) }, shoes: { cut: 'crossflat', ink: ink(K, W, W) }, extra: { cut: 'milk', ink: ink('#2b4a86', WHITE, WHITE) } }, { hair: 'wavy' }),
  cleaner: suit('Gym cleaner', '2020s', 'Ukraine', '#8fe3c0', { top: { cut: 'coverall', ink: ink('#2f6fd0', WHITE, '#1f3a7a') }, bottom: { cut: 'coverlegs', ink: ink('#2f6fd0', WHITE, '#1f3a7a') }, shoes: { cut: 'lowtop', ink: ink(K, W, W) }, extra: { cut: 'mop', ink: ink('#f4ead2', K, K) } }, { hair: 'mullet', beard: 'full' }),
  strongwoman: suit('Strong girl in glasses', '2020s', 'USA', '#ff6a4d', { top: { cut: 'bra', ink: ink(RED, WHITE, WHITE) }, bottom: { cut: 'bike', ink: ink(RED, WHITE, WHITE) }, shoes: { cut: 'crossflat', ink: ink(K, W, W) }, extra: { cut: 'glasses', ink: ink(K, WHITE, '#4d4855') } }, { hair: 'feathered', body: 'female' }),
  mirror: suit('Mirror check', '2020s', 'USA', '#ffa6c9', { top: { cut: 'tank', ink: ink('#6b1730', WHITE, WHITE) }, bottom: { cut: 'bike', ink: ink('#e77fae', K, WHITE) }, shoes: { cut: 'knit', ink: ink(WHITE, K, '#ffa6c9') }, extra: { cut: 'selfie', ink: ink('#ffa6c9', K, K) } }, { hair: 'longblond', body: 'female' }),
}
/** SS+: the culprit of a detective story before the reveal, all shadow but for two eyes and a grin; what the lifters of
 *  the golden age wore in the gym and on stage; and seven Asian titles in a row. People's names and faces are theirs, so
 *  there is none here: only the clothes and the years. */
export const SECRET: Record<string, Suit> = {
  shadow: { ...suit('Shadow culprit', '', 'Anime', '#7a5cc4', {}), cut: 'shadow' },
  venice: suit('Venice Beach legend', '1970s', 'USA', GOLD, { top: { cut: 'tank', ink: ink('#ffcf33', K, K) }, bottom: { cut: 'posing', ink: ink(K, W, '#4d4855') }, shoes: { cut: 'lowtop', ink: ink(WHITE, K, '#2b6fd6') }, extra: BELT }, { hair: 'feathered' }),
  redsweats: suit('Torn tank legend', '1970s', 'USA', '#ffb27a', { top: { cut: 'torn', ink: ink(WHITE, K, K) }, bottom: { cut: 'tights', ink: ink(K, W, W) }, shoes: FEET, extra: BELT }, { hair: 'afro', beard: 'moustache' }),
  greysweats: suit('Basement gym legend', '1970s', 'USA', '#b6ff2e', { top: { cut: 'cutsweat', ink: ink('#1b2350', W, '#3b4780') }, bottom: { cut: 'cuffed', ink: GREY }, shoes: { cut: 'hightop', ink: ink(K, W, '#e5192f') } }, { hair: 'curly' }),
  ironon: suit('Homemade tee legend', '1970s', 'USA', '#7cc7f2', { top: { cut: 'ironon', ink: ink(WHITE, K, K) }, bottom: { cut: 'shortshorts', ink: ink('#1f3a7a', WHITE, WHITE) }, shoes: { cut: 'runner', ink: ink('#2b6fd6', WHITE, GOLD) }, extra: { cut: 'tubesocks', ink: ink(WHITE, K, '#1f3a7a') } }, { hair: 'feathered' }),
  stage: suit('Golden age stage legend', '1975', '', GOLD, { bottom: { cut: 'posing', ink: ink(K, W, '#4d4855') }, shoes: FEET, extra: { cut: 'medal', ink: ink('#1f3a7a', GOLD, GOLD) } }, { hair: 'feathered', tall: 0.88 }),
  asia: suit('Seven-time Asian champion', '1997–2003', 'Vietnam', '#ff6a4d', { bottom: { cut: 'posing', ink: TEAM }, shoes: FEET, extra: { cut: 'medals', ink: TEAM } }, { hair: 'sidepart' }),
}
/** The suit an id stands for, if it is one. */
export const suitWith = (id: unknown): Suit | undefined => (typeof id !== 'string' ? undefined : Object.hasOwn(SECRET, id) ? SECRET[id] : Object.hasOwn(PRO, id) ? PRO[id] : undefined)
/** `look` with `pieces` put on. A suit comes off for any other clothes, since nothing shows over it. */
export const dress = <T extends { top: string }, P extends object>(look: T, pieces: P): T & P =>
  ({ ...look, ...(suitWith(look.top) && SLOTS.some(s => s in pieces) ? { top: 'tank' } : {}), ...pieces })

/** `c` the light of the aura; what counts for each slot: one-look ids, or a cut in any print and colour. */
export interface Outfit { name: string, c: string, slots: Partial<Record<Slot, string[]>> }
const anime = (set: string, name: string, c: string): [string, Outfit] => [set, { name, c, slots: Object.fromEntries(SLOTS.map(s => [s, [`${set}-${s}`]])) }]
export const SETS: Record<string, Outfit> = Object.fromEntries([
  anime('dojo', 'Dojo fighter', GOLD), anime('hero', 'Caped hero', '#8ff5e6'), anime('sword', 'Swordsman', '#7cc7f2'), anime('ninja', 'Ninja', '#b99cf0'), anime('pirate', 'Pirate', '#ffb27a'),
  anime('gang', 'School gang boss', GOLD), anime('space', 'Space warrior', '#b6ff2e'), anime('ring', 'Boxer', '#7cc7f2'), anime('pilot', 'Robot pilot', '#8ff5ff'), anime('magic', 'Magical girl', '#ffa6c9'),
  ['aerobics', { name: 'Eighties aerobics', c: '#ffa6c9', slots: { top: ['leotard', 'croptee'], bottom: ['bike', 'tights'], shoes: ['aerobic'], extra: ['legwarmers', 'sweatband'] } }],
  ['seventies', { name: 'Seventies gym', c: '#ffc09a', slots: { top: ['tank', 'ringer', 'raglan'], bottom: ['shortshorts'], shoes: ['runner', 'lowtop'], extra: ['tubesocks'] } }],
  ['vietnam', { name: 'Vietnam', c: GOLD, slots: { top: ['baba', 'saovang', 'voxanh'], bottom: ['kho'], shoes: ['deplop', 'tongong', 'guoc', 'giayvai'], extra: ['nonla', 'khanran'] } }],
  ['japan', { name: 'Japan', c: WHITE, slots: { top: ['gi'], bottom: ['hakama', 'mawashi'], shoes: ['geta'], extra: ['hachimaki'] } }],
  ['rome', { name: 'Rome', c: GOLD, slots: { top: ['strophium'], bottom: ['subligar'], shoes: ['caligae'], extra: ['galea'] } }],
  ['greece', { name: 'Greece', c: WHITE, slots: { top: ['exomis'], shoes: ['krepides'], extra: ['olive'] } }],
  ['circus', { name: 'Circus', c: '#ffc09a', slots: { top: ['strongman'], shoes: ['strongboots'], extra: ['goldbelt'] } }],
] as [string, Outfit][])

export interface Item extends Cut { id: string, cut: string, print: string, ink: Ink, rarity: Rarity }
/** What an id draws, or null for one that is not an item (or is for the other body). */
export function itemOf(id: unknown, body?: Who): Item | null {
  if (typeof id !== 'string') return null
  const anime = Object.hasOwn(ANIME, id), suit = suitWith(id), h = suit || (anime ? ANIME[id]! : Object.hasOwn(HERITAGE, id) ? HERITAGE[id]! : null)
  const [c = '', print = '', i = '', more] = id.split('.')
  const base = h || (more == null && Object.hasOwn(CUTS, c) && Object.hasOwn(PRINTS, print) && Object.hasOwn(INKS, i) ? CUTS[c]! : null)
  if (!base || (body && base.who && base.who !== body)) return null
  if (h) return { ...h, id, rarity: suit ? (Object.hasOwn(PRO, id) ? 'pro' : 'secret') : anime ? 'epic' : 'legend' }
  return { ...base, id, cut: c, print, ink: INKS[i]!, rarity: INKS[i]!.to ? 'epic' : base.rare || FANCY.includes(print) ? 'rare' : 'common' }
}

/** The overall gym rank that anime, S+ and SS+ clothes ask for before they go on. They can be drawn and kept without it. */
const NEEDS = { anime: 'gold', pro: 'ruby', secret: 'diamond' } as const
export const needOf = (i: Pick<Item, 'id' | 'rarity'>): Tier | null =>
  i.rarity === 'pro' || i.rarity === 'secret' ? NEEDS[i.rarity] : Object.hasOwn(ANIME, i.id) ? NEEDS.anime : null
/** The rank still missing to put an item on, or null when it can be worn. */
export const lockOf = (i: Pick<Item, 'id' | 'rarity'>, rank: Rank | undefined): Tier | null => {
  const need = needOf(i)
  return need && (rank?.index ?? 0) < TIERS.indexOf(need) ? need : null
}

const fits = (o: Cut, slot: Slot, body: Who) => o.slot === slot && (!o.who || o.who === body)
const cutsFor = (slot: Slot, body: Who) => Object.keys(CUTS).filter(c => fits(CUTS[c]!, slot, body))
const oneLook = (all: Record<string, Heritage>, body: Who, slot?: Slot) => Object.keys(all).filter(h => fits(all[h]!, slot || all[h]!.slot, body))
/** How many different items a body can find in a slot. */
export const sizeOf = (slot: Slot, body: Who): number => cutsFor(slot, body).length * PRINT_IDS.length * INK_IDS.length + oneLook(HERITAGE, body, slot).length + oneLook(ANIME, body, slot).length + oneLook(PRO, body, slot).length + oneLook(SECRET, body, slot).length

/* ---- outfits ---- */
const keyOf = (id: unknown) => String(id).split('.')[0]!
/** What a body needs for an outfit, by slot. Nothing where it has no piece for that body. */
const needs = (set: string, body: Who) => SLOTS.flatMap(slot => {
  const ids = (SETS[set]!.slots[slot] || []).filter(id => { const c = ANIME[id] || HERITAGE[id] || CUTS[id]; return c && fits(c, slot, body) })
  return ids.length ? [{ slot, ids }] : []
})
export interface Collected { id: string, name: string, c: string, pieces: { slot: Slot, ids: string[], have: Item | null }[], n: number, full: boolean }
/** Every outfit a body can wear, with the newest piece owned for each slot; the fullest first. */
export function setsOf(owned: Item[], body: Who): Collected[] {
  return Object.keys(SETS).map(id => {
    const pieces = needs(id, body).map(p => ({ ...p, have: owned.find(i => p.ids.includes(keyOf(i.id))) || null })), n = pieces.filter(p => p.have).length
    return { id, name: SETS[id]!.name, c: SETS[id]!.c, pieces, n, full: n === pieces.length }
  }).filter(s => s.pieces.length > 2).sort((a, b) => Number(b.full) - Number(a.full) || b.n / b.pieces.length - a.n / a.pieces.length)
}
/** The outfit an item belongs to. */
export const setWith = (id: string, sets: Collected[]): Collected | undefined => sets.find(s => s.pieces.some(p => p.ids.includes(keyOf(id))))
/** The outfit worn from head to toe, or undefined. */
export const wornSet = (look: Record<Slot, string> & { body: Who }): Outfit | undefined =>
  Object.entries(SETS).find(([id]) => { const all = needs(id, look.body); return all.length > 2 && all.every(p => p.ids.includes(keyOf(look[p.slot]))) })?.[1]
/** `look` in a tank instead of clothes that come with a body of their own, for a screen that is about the body underneath. */
export const ownBody = <T extends Record<Slot, string> & { body: Who }>(look: T): T =>
  (suitWith(look.top) || (Object.hasOwn(ANIME, look.top) && wornSet(look)) ? { ...look, top: 'tank' } : look)

/* ---- bags ---- */
type Bags = Record<string, { v?: string, _ts?: number }>
type S0 = Partial<State> & { bags?: Bags }
const KEEP_DAYS = 7   // a bag waits this long to be opened

/** How far a day is: exercises done of those planned, and whether that earns the bag. Without a plan for the
 *  day, the routine trained is the plan. A swapped exercise counts like the one it replaced. */
export function bagProgress(S: S0, day: string): { done: number, need: number, full: boolean } {
  const queued = queueOf(S as State)?.ids || [], logged = (S.workouts || []).filter(w => w?.d === day)
  const planned = effectiveRoutines(S as State, day).filter(r => r.ex?.length && !queued.includes(r.id))
  const trained = new Set(logged.flatMap(w => (Array.isArray(w.routineIds) ? w.routineIds : [w.routineId])))
  const goal = planned.length ? planned : (S.routines || []).filter(r => trained.has(r.id) && r.ex?.length)
  const need = goal.reduce((n, r) => n + r.ex.length, 0)
  const done = logged.reduce((n, w) => n + (w.entries || []).filter(e => e.sets?.some(s => s.done)).length, 0)
  return { done: Math.min(done, need), need, full: need > 0 && done >= need && planned.every(r => coveredOn(S, r.id, day)) }
}
/** The days of the last week with a bag still closed, oldest first. */
export function closedBags(S: S0): string[] {
  const opened = S.bags || {}
  const back = (n: number) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - n); return isoOf(d) }
  return Array.from({ length: KEEP_DAYS }, (_, i) => back(KEEP_DAYS - 1 - i)).filter(d => !opened[d]?.v && bagProgress(S, d).full)
}
/** What is owned, newest day first. */
export const ownedItems = (S: S0): Item[] =>
  [...new Map(Object.entries(S.bags || {}).sort(([a], [b]) => (a < b ? 1 : -1)).map(([, b]) => [b?.v, itemOf(b?.v)] as const)).values()].filter(i => i !== null)

function random(seed: string): () => number {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
export const ODDS: Record<Rarity, number> = { common: 0.47, rare: 0.26, epic: 0.2, legend: 0.04, pro: 0.02, secret: 0.01 }
/** Of the epic bags, how many hold anime; and how often a one-look piece goes with an outfit already begun, or nobody would ever finish one. */
const ANIME_SHARE = 0.75, GO_ON = 0.7
/** Of the rare bags, how many hold a cut that is rare itself. */
const RARE_CUTS = 0.15

/** What is in the bag of `seed`: always the same for the same seed, and never something owned. */
export function drawItem(seed: string, body: Who, owned: Iterable<string> = []): string {
  const r = random(seed), any = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!, have = new Set(owned)
  const begun = setsOf([...have].flatMap(id => itemOf(id, body) || []), body).filter(s => s.n && !s.full).flatMap(s => s.pieces.filter(p => !p.have).flatMap(p => p.ids))
  const oneOf = (all: Record<string, Heritage>) => { const left = oneLook(all, body).filter(h => !have.has(h)), next = left.filter(h => begun.includes(h)); return left.length ? any(next.length && r() < GO_ON ? next : left) : null }
  for (let tries = 0; ; tries++) {
    const roll = r(), { common: c, epic: e, secret: s } = ODDS, p = s + ODDS.pro, l = p + ODDS.legend
    const rare = roll >= l + e && roll < 1 - c, cuts = rare && r() < RARE_CUTS ? Object.keys(CUTS).filter(k => CUTS[k]!.rare) : cutsFor(any(SLOTS), body).filter(k => roll < l + e || !CUTS[k]!.rare)
    const id = (roll < s ? oneOf(SECRET) : null) || (roll < p ? oneOf(PRO) : null) || (roll < l ? oneOf(HERITAGE) : roll < l + e && r() < ANIME_SHARE ? oneOf(ANIME) : null)
      || [any(cuts), ...(roll < l + e ? [any(PRINT_IDS), any(SPECIAL)] : rare ? [any(CUTS[cuts[0]!]!.rare ? PRINT_IDS : FANCY), any(NORMAL)] : [any(PLAIN), any(NORMAL)])].join('.')
    if (!have.has(id) || tries > 200) return id
  }
}
/** Opens the bag of a day and returns what was in it. The seed is the day's first workout, so two devices find the same. */
export function openBag(s: S0, day: string, body: Who): string {
  const first = (s.workouts || []).filter(w => w?.d === day).sort((a, b) => (a.start || 0) - (b.start || 0))[0]
  const v = drawItem(`${day}:${first?.id ?? ''}`, body, ownedItems(s).map(i => i.id))
  s.bags = { ...s.bags, [day]: { v, _ts: Date.now() } }
  return v
}
