// The little lifter on each lift's medal (components/RankMedal.jsx), drawn here as joints on a
// 100 x 100 grid: `head`, `limbs` (polylines of the body), `bench` (what it sits or lies on),
// `bar` (bars, cables, handles), `plates` ([x, y, radius]) and `bells` (dumbbells, by centre).
export interface Figure {
  head: [number, number]
  limbs: string[]
  bench?: string[]
  bar?: string[]
  plates?: [number, number, number][]
  bells?: [number, number][]
}

const LEGS = ['50,60 41,76 40,94', '50,60 59,76 60,94']
const SQUAT_LEGS = ['50,58 29,66 35,92', '50,58 71,66 65,92']

export const FIGURES: Record<string, Figure> = {
  bench: { head: [18, 60], limbs: ['28,62 60,62 76,56 80,86', '36,60 38,34'], bench: ['14,74 68,74', '24,74 24,90', '58,74 58,90'], plates: [[38, 28, 14]] },
  incline: { head: [24, 34], limbs: ['32,44 54,70 74,64 78,90', '36,48 50,26'], bench: ['22,50 48,82', '44,82 66,82', '36,68 30,92'], plates: [[52, 20, 13]] },
  dbBench: { head: [18, 60], limbs: ['28,62 60,62 76,56 80,86', '36,60 38,34'], bench: ['14,74 68,74', '24,74 24,90', '58,74 58,90'], bells: [[38, 28]] },
  dbIncline: { head: [24, 34], limbs: ['32,44 54,70 74,64 78,90', '36,48 50,26'], bench: ['22,50 48,82', '44,82 66,82', '36,68 30,92'], bells: [[52, 20]] },
  chestPress: { head: [32, 22], limbs: ['32,36 34,66 58,66 60,92', '33,42 46,50 66,42'], bench: ['20,24 20,72 48,78'], bar: ['68,28 68,56', '68,30 88,16 88,92'] },
  squat: { head: [50, 18], limbs: ['50,32 50,58', '32,36 40,46 50,36 60,46 68,36', ...SQUAT_LEGS], bar: ['6,32 94,32', '14,20 14,44', '86,20 86,44', '22,24 22,40', '78,24 78,40'] },
  frontSquat: { head: [40, 20], limbs: ['40,34 36,62 62,62 52,90', '40,38 56,44 58,36'], plates: [[60, 34, 14]] },
  deadlift: { head: [50, 14], limbs: ['50,28 50,58', '50,32 34,46 33,62', '50,32 66,46 67,62', '50,58 42,74 40,92', '50,58 58,74 60,92'], bar: ['6,64 94,64', '14,50 14,78', '86,50 86,78', '22,54 22,74', '78,54 78,74'] },
  press: { head: [50, 32], limbs: ['50,46 50,66', '50,48 30,42 33,18', '50,48 70,42 67,18', '50,66 42,80 40,95', '50,66 58,80 60,95'], bar: ['6,16 94,16', '14,4 14,28', '86,4 86,28', '22,8 22,24', '78,8 78,24'] },
  row: { head: [20, 32], limbs: ['30,38 64,48 56,70 66,92', '36,41 50,58 40,68'], plates: [[38, 74, 14]] },
  rdl: { head: [18, 38], limbs: ['28,42 64,40 62,66 66,92', '34,43 38,70'], plates: [[39, 76, 14]] },
  hipThrust: { head: [16, 48], limbs: ['26,54 58,48 80,50 80,86', '30,56 48,64 56,48'], bench: ['12,66 36,66 36,90'], plates: [[58, 34, 14]] },
  curl: { head: [40, 16], limbs: ['40,30 40,60 40,94', '40,34 40,54 62,42'], plates: [[68, 38, 14]] },
  dbPress: { head: [50, 32], limbs: ['50,46 50,66', '50,48 28,44 30,24', '50,48 72,44 70,24', '50,66 42,80 40,95', '50,66 58,80 60,95'], bells: [[29, 18], [71, 18]] },
  dbCurl: { head: [40, 16], limbs: ['40,30 40,60 40,94', '40,34 40,54 62,42'], bells: [[70, 38]] },
  latPulldown: { head: [50, 36], limbs: ['50,48 50,72', '50,50 28,42 22,24', '50,50 72,42 78,24', '50,72 34,76 34,95', '50,72 66,76 66,95'], bar: ['50,2 50,20', '10,28 18,20 82,20 90,28'] },
  cableRow: { head: [28, 24], limbs: ['28,38 30,68 56,60 76,74', '29,44 44,56 58,46'], bench: ['14,76 48,76'], bar: ['60,38 60,54', '60,46 92,46', '92,24 92,90', '80,62 80,86'] },
  legPress: { head: [16, 52], limbs: ['22,62 44,80 50,48 72,40', '26,66 38,72'], bench: ['12,66 36,92 54,92'], bar: ['60,22 88,58', '74,16 96,46'], plates: [[80, 36, 10]] },
  legExtension: { head: [28, 18], limbs: ['28,32 30,62 56,62 82,50', '29,38 34,54 46,60'], bench: ['16,24 16,72 54,72'], bar: ['56,72 84,58'], plates: [[80, 42, 7]] },
  lyingLegCurl: { head: [14, 50], limbs: ['24,56 58,58 78,58 72,30', '28,58 22,76'], bench: ['16,68 82,68', '28,68 28,90', '70,68 70,90'], plates: [[63, 30, 7]] },
  seatedLegCurl: { head: [28, 18], limbs: ['28,32 30,62 58,60 50,90', '29,38 36,52 48,54'], bench: ['16,24 16,74 46,74'], bar: ['58,60 74,84'], plates: [[60, 90, 7]] },
  pushdown: { head: [36, 18], limbs: ['36,32 38,62 38,94', '36,36 38,54 62,56'], bar: ['56,48 68,62', '62,55 78,6', '78,4 90,4 90,94'] },
  lateralRaise: { head: [50, 18], limbs: ['50,32 50,60', '18,36 50,34 82,36', ...LEGS], bells: [[13, 38], [87, 38]] },
  calfRaise: { head: [48, 14], limbs: ['48,28 48,56 48,82 58,90', '48,32 58,44 64,34'], bench: ['50,96 82,96'], bar: ['38,24 66,24 78,24 78,90'] },
}

/** What a muscle group's medal shows: a cut of the body map (lib/body-geometry.js) and what glows on it. */
export const GROUP_VIEW: Record<string, { side: 'front' | 'back', box: string, lit: string[] }> = {
  chest: { side: 'front', box: '234 256 260 260', lit: ['chest'] },
  back: { side: 'back', box: '923 290 320 320', lit: ['lats', 'upper-back', 'trapezius', 'lower-back'] },
  shoulders: { side: 'front', box: '165 250 230 230', lit: ['front-delts'] },
  biceps: { side: 'front', box: '135 345 210 210', lit: ['biceps'] },
  triceps: { side: 'back', box: '868 350 210 210', lit: ['triceps'] },
  quads: { side: 'front', box: '199 650 330 330', lit: ['quadriceps'] },
  hamstrings: { side: 'back', box: '920 710 330 330', lit: ['hamstring'] },
  glutes: { side: 'back', box: '943 560 280 280', lit: ['gluteal'] },
  calves: { side: 'back', box: '920 960 330 330', lit: ['calves'] },
}
