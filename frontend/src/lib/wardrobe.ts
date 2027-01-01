// Gym clothes from blind bags (components/MysteryBag.jsx, Wardrobe.jsx), drawn on the lifter by
// components/Garments.jsx. An item is a cut, a print and a pair of inks, so an id says all there is to draw:
// `tee.camo.mint`. That makes more than 5,000 in every slot for either body. The 40-odd pieces of HERITAGE have
// one look each and a plain id: what people trained in from Egypt to the circus, and in Vietnam.
// No brand names and no logos: a registered logo changed a little can still infringe (Law on IP, art. 129).
//
// A day earns one bag when every exercise planned for it is done. What was in it is kept in S.bags by
// day, so two devices that open different days both keep theirs (lib/sync-merge.ts, a stamped map).
import { effectiveRoutines } from './history.ts'
import { coveredOn } from './today-done.js'
import { isoOf } from './format.ts'
import { queueOf } from './queue.ts'
import type { State } from '../types/model.ts'

export const SLOTS = ['top', 'bottom', 'shoes', 'extra'] as const
export type Slot = typeof SLOTS[number]
export type Rarity = 'common' | 'rare' | 'epic' | 'legend'
export type Who = 'male' | 'female'
/** `who`: cut for one body only. `era` and `place` are where the cut comes from, left out when unsure. */
export interface Cut { slot: Slot, name: string, era?: string, place?: string, who?: Who }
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

export interface Item extends Cut { id: string, cut: string, print: string, ink: Ink, rarity: Rarity }
/** What an id draws, or null for one that is not an item (or is for the other body). */
export function itemOf(id: unknown, body?: Who): Item | null {
  if (typeof id !== 'string') return null
  const h = Object.hasOwn(HERITAGE, id) ? HERITAGE[id]! : null
  const [c = '', print = '', i = '', more] = id.split('.')
  const base = h || (more == null && Object.hasOwn(CUTS, c) && Object.hasOwn(PRINTS, print) && Object.hasOwn(INKS, i) ? CUTS[c]! : null)
  if (!base || (body && base.who && base.who !== body)) return null
  if (h) return { ...h, id, rarity: 'legend' }
  return { ...base, id, cut: c, print, ink: INKS[i]!, rarity: INKS[i]!.to ? 'epic' : FANCY.includes(print) ? 'rare' : 'common' }
}

const fits = (o: Cut, slot: Slot, body: Who) => o.slot === slot && (!o.who || o.who === body)
const cutsFor = (slot: Slot, body: Who) => Object.keys(CUTS).filter(c => fits(CUTS[c]!, slot, body))
const heritageFor = (slot: Slot, body: Who) => Object.keys(HERITAGE).filter(h => fits(HERITAGE[h]!, slot, body))
/** How many different items a body can find in a slot. */
export const sizeOf = (slot: Slot, body: Who): number => cutsFor(slot, body).length * PRINT_IDS.length * INK_IDS.length + heritageFor(slot, body).length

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
export const ODDS: Record<Rarity, number> = { common: 0.52, rare: 0.28, epic: 0.12, legend: 0.08 }

/** What is in the bag of `seed`: always the same for the same seed, and never something owned. */
export function drawItem(seed: string, body: Who, owned: Iterable<string> = []): string {
  const r = random(seed), any = <T>(l: readonly T[]): T => l[Math.floor(r() * l.length)]!, have = new Set(owned)
  for (let tries = 0; ; tries++) {
    const slot = any(SLOTS), roll = r(), [c, , e, l] = [ODDS.common, 0, ODDS.epic, ODDS.legend]
    const left = heritageFor(slot, body).filter(h => !have.has(h))
    const id = roll < l && left.length ? any(left)
      : [any(cutsFor(slot, body)), ...(roll < l + e ? [any(PRINT_IDS), any(SPECIAL)] : roll < 1 - c ? [any(FANCY), any(NORMAL)] : [any(PLAIN), any(NORMAL)])].join('.')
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
