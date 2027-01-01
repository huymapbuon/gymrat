// What an exercise is done with, for the drawing on its medal (components/RankMedal.jsx): from its
// equipment first, then from the words of its English catalogue name (which bar, which cable attachment).
export const KITS = [
  'rack', 'bench', 'incline', 'floor', 'bar', 'ez', 'trap', 'smith', 'landmine',
  'bell', 'bells', 'hand', 'kettle', 'plate', 'bottle', 'sandbag', 'tire', 'mace',
  'latbar', 'straight', 'rope', 'grip', 'handle', 'cuff', 'stack', 'sled', 'prowler',
  'band', 'straps', 'battle', 'jump', 'pullup', 'dip', 'mat',
  'medball', 'swissball', 'bosu', 'roller', 'massage', 'abwheel', 'cardio', 'treadmill', 'shoe',
] as const
export type Kit = typeof KITS[number]

type Ex = { n?: string, eq?: string, bp?: string } | null | undefined
type Rule = [RegExp, Kit]
const pick = (n: string, rules: Rule[], rest: Kit): Kit => rules.find(([re]) => re.test(n))?.[1] ?? rest

const ONE_ARM = /one.?arm|single.?arm|unilateral|ipsilateral/
const BAR: Rule[] = [
  [/landmine/, 'landmine'], [/thrust|bridge/, 'bar'], [/squat|lunge|good morning|calf|step.?up/, 'rack'],
  [/\brow\b|deadlift|\brdl\b|shrug|clean|snatch|high pull|rack pull|jefferson|bent over|carry/, 'floor'],
  [/incline/, 'incline'], [/bench|chest|larsen|floor press|pullover|skull|lying|\bjm\b/, 'bench'],
]
const HANG: Rule[] = [[/\bdips?\b/, 'dip'], [/pull.?ups?\b|chin.?ups?\b|muscle.?up|hang(ing)?\b|inverted row/, 'pullup']]
const BELLS: Rule[] = [
  [/(?<!calf |leg )raise\b|\bfly\b/, 'hand'], [ONE_ARM, 'bell'], [/single|goblet|concentration/, 'bell'],
  [/bench|chest|incline|decline|\brow\b|shrug|deadlift|lunge|squat|step.?up|farmer|carry|renegade/, 'bells'],
]
const CABLE: Rule[] = [
  [/rope|face pull|pull through/, 'rope'], [/sz.?bar|straight bar|upright row/, 'straight'], [/v.?bar|parallel|mag grip/, 'grip'], [ONE_ARM, 'handle'],
  [/pushdown/, 'rope'], [/straight arm/, 'straight'], [/pulldown|pullover/, 'latbar'],
  [/\brow\b/, 'grip'], [/cross|\bfly\b|raise|rotation|twist|pallof|alternate|kickback|side bend|chest press|shoulder press/, 'handle'],
]
const BY_EQ: Record<string, Kit | ((n: string, bp: string) => Kit)> = {
  'barbell': n => pick(n, BAR, 'bar'), 'olympic barbell': n => pick(n, BAR, 'bar'),
  'ez barbell': 'ez', 'trap bar': 'trap', 'smith machine': 'smith', 'landmine': 'landmine',
  'dumbbell': n => pick(n, BELLS, 'bell'), 'kettlebell': 'kettle',
  'cable': (n, bp) => (/leg|hip|glute|foot|calf|donkey|adduct|abduct/.test(n) || (/legs/.test(bp) && /kickback/.test(n)) ? 'cuff' : pick(n, CABLE, 'straight')),
  'leverage machine': n => pick(n, [[/\bdips?\b/, 'dip'], [/\bt.?bar/, 'landmine'], [/chin.?up|pull.?up/, 'pullup'], [/hack squat|leg press.*plate/, 'sled'], [/bike|cross trainer/, 'cardio']], 'stack'),
  'sled machine': n => (/power sled|push/.test(n) ? 'prowler' : 'sled'),
  'weight plate': 'plate', 'weighted': n => pick(n, [[/bottle|backpack/, 'bottle'], ...HANG], 'plate'),
  'sandbag': 'sandbag', 'tire': 'tire', 'hammer': 'mace', 'macebell': 'mace',
  'band': 'band', 'resistance band': 'band', 'suspension trainer': 'straps',
  'rope': n => (/battl/.test(n) ? 'battle' : /jump|under/.test(n) ? 'jump' : 'battle'),
  'medicine ball': 'medball', 'stability ball': 'swissball', 'bosu ball': 'bosu',
  'roller': 'roller', 'massage ball': 'massage', 'wheel roller': 'abwheel',
  'body weight': (n, bp) => (bp === 'cardio' && /\bwalk|\brun/.test(n) ? 'shoe' : pick(n, HANG, 'mat')), 'assisted': n => pick(n, [[/band/, 'band'], ...HANG], 'mat'),
  'elliptical machine': 'cardio', 'stationary bike': 'cardio', 'stepmill machine': 'cardio', 'skierg machine': 'cardio', 'upper body ergometer': 'cardio',
}

/** The kit on an exercise's medal; a plain plate for equipment the catalogue does not know. */
export function kitFor(ex: Ex): Kit {
  if (/treadmill/i.test(ex?.n || '')) return 'treadmill'
  const of = Object.hasOwn(BY_EQ, ex?.eq || '') ? BY_EQ[ex!.eq!]! : 'plate'
  return typeof of === 'string' ? of : of((ex?.n || '').toLowerCase(), ex?.bp || '')
}
