#!/usr/bin/env node
// Vietnamese exercise names the way people in Vietnamese gyms say them ("kéo xô", "đá đùi", "móc
// đùi", "bay vai"), with squat, deadlift, lunge, plank and the like left in English because that is
// what they are called there too. Writes catalogue/i18n/vi.json; run build.mjs after it. Only the names
// come from here: descriptions and instructions are written in vi.json by hand and are kept.
//
// A name is put together from a movement, the equipment and the variations below. One word it does
// not know and the exercise keeps its English name: half a translation reads worse than none.
// OWN holds the names that do not follow the pattern.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../catalogue')

const OWN = { '0150': 'kéo xô', '0197': 'kéo xô thanh pro lat', '2330': 'kéo xô hết biên độ', '0579': 'kéo xô máy', '1238': 'chèo cáp ngồi thanh cong', '1463': 'đạp đùi 45° (quay ngang)', '1464': 'đạp đùi 45° (quay lưng)', '3617': 'đạp đùi 45° chân rộng', '2277': 'đẩy ngực máy kiểu 4', '0463': 'plank', '0274': 'gập bụng', '0060': 'skull crusher tạ đòn', '0739': 'đạp đùi 45°', '0155': 'ép ngực cáp chéo', '2665': 'kéo xô máy tay rộng', '0180': 'chèo cáp thấp ngồi', '2471': 'cầu mông 2 chân trên sàn', '1197': 'squat không tạ', '0781': 'split squat không tạ', '0612': 'lunge không tạ', '0276': 'dead bug', '4553': 'bắc cầu xoay lưng trên', '4057': 'Turkish get up tạ ấm (đến tư thế chống tay)', '3732': 'curtsy lunge ôm tạ ấm', '3419': 'L-sit trên sàn', '3387': 'dips giữa 2 ghế', '3381': 'kéo người dưới gầm bàn', '3094': 'nhảy dang tay chân (jumping jack)', '1762': 'pistol squat có bám tay', '1246': 'hollow hold', '1241': 'bird dog', '1160': 'burpee', '1053': 'giãn cơ gập hông quỳ 1 gối', '0703': 'plank nghiêng nâng chân (star)', '0554': 'windmill tạ ấm', '0549': 'swing tạ ấm', '0001': 'gập bụng 3/4', '1002': 'nằm nâng chân thẳng dây kháng lực', '3666': 'đi bộ dốc trên máy chạy', '0685': 'chạy bộ', '2138': 'đạp xe tại chỗ kiểu 3', '1003': 'squat kết hợp chèo dây kháng lực', '2141': 'đi bộ trên máy elliptical', '0648': 'power clean tạ đòn', '9999': 'plank chạm gối', '6392': 'kéo xô tay cầm MAG', '2259': 'đi bộ trên máy chạy', '1759': 'pistol squat', '1269': 'ép ngực cáp chéo tay thẳng đứng', '3691': 'split squat ôm tạ đơn', '3193': 'glute-ham raise', '4465': 'lăn bóng bắp chân', '2311': 'đi máy leo cầu thang', '0316': 'bay ngực trên tạ đơn (lòng bàn tay ra trước)', '2612': 'nhảy dây', '2258': 'đi bộ', '0979': 'Pallof press dây kháng lực', '0857': 'lăn bánh xe tập bụng', '3235': 'móc đùi cáp nằm sấp', '2331': 'đạp xe kết hợp tay', '1436': 'squat tạ đòn high bar', '1161': 'chèo máy (rowing)', '0970': 'hít xà trợ lực bằng dây kháng lực', '0786': 'jerk tạ đòn', '0129': 'dips tay sau trên ghế co gối', '0100': 'vung tạ đòn kiểu trượt tuyết', '0029': 'squat trước tạ đòn (nắm kiểu clean)', '5965': 'chạy bước nhanh 1-2', '3220': 'nhảy squat dang chân', '2197': 'chạy trên máy', '2192': 'đi bộ nhẹ trên máy elliptical', '1391': 'nhón bắp chân trên máy đạp đùi', '0776': 'snatch pull tạ đòn', '0225': 'bay vai sau cáp chéo đứng', '0050': 'nâng vai tạ đòn ghế dốc lên', '0048': 'đẩy ngực trên tạ đòn nắm ngửa kiểu 2', '9002': 'bird dog plank', '8614': 'duỗi tay sau cáp 1 tay ngang ngực', '7746': 'Nordic curl', '6607': 'đi ngang dây kháng lực', '6100': 'nhảy chân sáo', '4256': 'squat 1 chân bước xuống bục', '4133': 'deadlift tạ ấm xách 1 bên', '3948': 'air squat', '3893': 'đạp xe air bike cường độ cao', '3885': 'nhảy dây double under', '3681': 'đẩy ngực ép tạ đơn', '3294': 'hít đất archer', '3182': 'frog pump thêm tạ', '2987': 'hít xà nắm ngửa tay hẹp thêm tạ', '2461': 'nằm nghiêng mở gối (clam)', '1909': 'đứng giãn đùi sau kéo mũi chân', '1801': 'giãn xô 1 tay', '1059': 'đứng giãn đùi trước', '0945': 'tư thế em bé', '0826': 'nâng chân trên xà kép', '0798': 'đứng đạp xe tại chỗ', '0667': 'hít đất nâng 1 chân', '0654': 'hít đất kéo gối lên ngực', '0517': 'windmill tạ ấm nâng cao', '0188': 'ép ngực cáp ngang ngực', '0137': 'đẩy người từ plank cẳng tay', '0128': 'quật dây thừng (battle rope)', '0104': 'cuốn cổ tay tạ đòn sau lưng', '0015': 'hít xà tay hẹp có trợ lực' }

// [English, Vietnamese or a function of the exercise]. First match wins, so the longer ones lead.
const chest = e => e.bodyPart === 'chest'
const shoulders = e => e.bodyPart === 'shoulders'
const MOVES = [
  // chest and shoulders
  ['close grip bench press', 'đẩy ngực tay hẹp'],
  ['(?:chest|bench) press', 'đẩy ngực'],
  ['(?:shoulder|overhead|military) press', 'đẩy vai'],
  ['arnold press', 'đẩy vai Arnold'],
  ['hammer (?:grip )?(?:chest |bench )?press', e => (chest(e) ? 'đẩy ngực nắm song song' : shoulders(e) ? 'đẩy vai nắm song song' : null)],
  ['squeeze (?:bench |chest )?press', e => chest(e) && 'đẩy ngực ép tạ'],
  ['push press', 'push press'],
  ['floor press', 'đẩy ngực nằm sàn'],
  ['guillotine bench press', 'đẩy ngực guillotine'],
  ['(?:cross ?over|crossover) fly|cross ?over', e => chest(e) && 'ép ngực cáp chéo'],
  ['pec deck fly|butterfly|pec deck', e => chest(e) && 'ép ngực máy'],
  ['rear (?:delt|lateral) (?:fly|raise)|reverse fly|rear fly', 'bay vai sau'],
  ['rear delt row', 'chèo vai sau'],
  ['(?:chest )?fly', e => (chest(e) ? 'bay ngực' : shoulders(e) ? 'bay vai sau' : null)],
  ['lateral raise|side lateral raise', 'bay vai'],
  ['(?:y|lu) raise', e => shoulders(e) && 'nâng vai chữ Y'],
  ['(?:front|forward) raise', 'nâng vai trước'],
  ['upright row', 'upright row'],
  ['face pull', 'face pull'],
  ['shrug', 'nhún cầu vai'],
  ['svend press', 'ép đĩa trước ngực'],
  // back
  ['(?:lateral|lat) (?:pull ?down)', 'kéo xô'],
  ['straight arm (?:lat )?pull ?down', 'kéo xô thẳng tay'],
  ['pull ?down', e => e.bodyPart === 'back' && 'kéo xô'],
  ['pull ?over', 'pullover'],
  ['pendlay row', 'chèo Pendlay'],
  ['renegade row', 'renegade row'],
  ['inverted row', 'kéo người dưới xà'],
  ['t bar row', 'chèo T-bar'],
  ['high row', e => e.bodyPart === 'back' && 'chèo cao'],
  ['(?:bent over )?row', e => e.bodyPart === 'back' && 'chèo'],
  ['muscle up', 'muscle-up'],
  ['chin up', 'hít xà nắm ngửa'],
  ['pull up', 'hít xà'],
  ['hyperextension|back extension', 'ưỡn lưng'],
  ['good morning', 'good morning'],
  // arms
  ['skull ?crusher|lying triceps? extension', 'skull crusher'],
  ['(?:triceps? )?kick ?backs?', e => (e.target === 'triceps' ? 'đá tay sau' : e.target === 'glutes' ? 'đá mông' : null)],
  ['(?:triceps? )?push ?down', e => e.target === 'triceps' && 'kéo cáp tay sau'],
  ['press ?down', e => e.target === 'triceps' && 'kéo cáp tay sau'],
  ['french press', 'duỗi tay sau'],
  ['(?:triceps? )?extension', e => e.target === 'triceps' && 'duỗi tay sau'],
  ['triceps? press', e => e.target === 'triceps' && 'đẩy tay sau'],
  ['(?:triceps?|chest) dips?', e => (e.target === 'triceps' ? 'dips tay sau' : 'dips ngực')],
  ['dips?', 'dips'],
  ['zottman curl', 'cuốn tay Zottman'],
  ['hammer curl', 'cuốn búa'],
  ['reverse wrist curl', 'cuốn cổ tay úp'],
  ['wrist curl', 'cuốn cổ tay'],
  ['(?:biceps? )?curl', e => (e.target === 'biceps' ? 'cuốn tay trước' : e.target === 'forearms' ? 'cuốn cẳng tay' : null)],
  // legs
  ['leg extension', 'đá đùi'],
  ['leg curl', 'móc đùi'],
  ['leg press', 'đạp đùi'],
  ['donkey calf raise', 'nhón bắp chân donkey'],
  ['calf raise', 'nhón bắp chân'],
  ['calf press', 'đạp bắp chân'],
  ['hack squat', 'hack squat'],
  ['goblet squat', 'goblet squat'],
  ['bulgarian (?:split )?squat', 'squat Bulgarian'],
  ['split squat', 'split squat'],
  ['zercher squat', 'squat Zercher'],
  ['front squat', 'squat trước'],
  ['sumo squat', 'squat sumo'],
  ['box squat', 'box squat'],
  ['pistol squat', 'pistol squat'],
  ['jump squat|squat jump', 'squat bật nhảy'],
  ['(?:wall squat|squat against wall)', 'squat tựa tường'],
  ['curtsey squat', 'squat chéo chân'],
  ['(?:full |back |air )?squat', 'squat'],
  ['romanian deadlift|rdl', 'Romanian deadlift'],
  ['(?:stiff|straight) (?:leg|legged) deadlift', 'deadlift thẳng chân'],
  ['sumo deadlift', 'deadlift sumo'],
  ['rack pull', 'rack pull'],
  ['deadlift', 'deadlift'],
  ['hip thrusts?', 'hip thrust'],
  ['glute bridge', 'cầu mông'],
  ['hip abduction', 'dạng đùi'],
  ['hip adduction', 'khép đùi'],
  ['pull through', 'kéo cáp qua háng'],
  ['(?:rear|reverse|backward) lunge', 'lunge lùi'],
  ['forward lunge', 'lunge trước'],
  ['(?:curtsey|curtsy) lunge', 'lunge chéo chân'],
  ['walking lunge', 'lunge bước'],
  ['lunges?', 'lunge'],
  ['step up', 'bước lên bục'],
  // core and body weight
  ['hanging (?:straight )?leg raise', 'treo xà nâng chân'],
  ['hanging knee raise', 'treo xà nâng gối'],
  ['(?:lying )?leg raise', e => e.bodyPart === 'waist' && 'nằm nâng chân'],
  ['russian twist', 'Russian twist'],
  ['(?:lying )?knee raise', e => e.bodyPart === 'waist' && 'nâng gối'],
  ['air bike', e => e.bodyPart === 'waist' && 'gập bụng đạp xe'],
  ['(?:twist(?:ing)?|oblique) crunch', 'gập bụng xoay người'],
  ['jackknife sit up|jackknife', 'gập bụng chữ V'],
  ['(?:wheel )?rollout', 'lăn bánh xe tập bụng'],
  ['front plank', 'plank'],
  ['side plank', 'plank nghiêng'],
  ['plank', 'plank'],
  ['bicycle crunch', 'gập bụng đạp xe'],
  ['reverse crunch', 'gập bụng ngược'],
  ['crunch', 'gập bụng'],
  ['sit up', 'gập bụng sit-up'],
  ['side bend', 'nghiêng lườn'],
  ['wood ?chop', 'bổ củi'],
  ['pallof press', 'Pallof press'],
  ['mountain climber', 'leo núi'],
  ['diamond push up', 'hít đất tay kim cương'],
  ['pike push up', 'hít đất pike'],
  ['scapula(?:r)? push up', 'hít đất xương vai'],
  ['scapula(?:r)? pull up', 'hít xà xương vai'],
  ['push up', 'hít đất'],
  ['burpee', 'burpee'],
  ['kettlebell swing|swing', e => e.equipment === 'kettlebell' && 'swing'],
  ['thruster', 'thruster'],
  ['turkish get up', 'Turkish get-up'],
  ['power clean', 'power clean'],
  ['hang clean', 'hang clean'],
  ['clean and jerk', 'clean and jerk'],
  ['clean and press', 'clean and press'],
  ['clean', 'clean'],
  ['snatch', 'snatch'],
  ['farmers? (?:walk|carry)', 'xách tạ đi bộ'],
  // the plain "press" comes last: what it trains says which one it is
  ['press', e => (chest(e) ? 'đẩy ngực' : shoulders(e) ? 'đẩy vai' : null)],
]

const EQUIPMENT = [
  ['ez[ -]?(?:barbell|bar)', 'thanh EZ'], ['sz[ -]?bar', 'thanh EZ'], ['trap bar', 'trap bar'], ['olympic barbell', 'tạ đòn'],
  ['barbell', 'tạ đòn'], ['dumbbells?', 'tạ đơn'], ['cable', 'cáp'], ['smith(?: machine)?', 'máy Smith'],
  ['(?:lever|machine|sled)(?: machine)?', 'máy'], ['kettlebells?', 'tạ ấm'], ['resistance band|band(?:ed)?', 'dây kháng lực'],
  ['landmine', 'landmine'], ['medicine ball', 'bóng tạ'], ['weight(?:ed)? plate|plate(?: loaded)?', e => (/loaded/.test(e.name) ? 'máy bánh tạ' : 'bánh tạ')],
  ['suspension|suspender|trx', 'dây TRX'], ['sandbag', 'bao cát'], ['body ?weight', ''],
  ['safety bar', 'thanh safety'], ['bottle weighted', 'chai nước'], ['weighted', 'thêm tạ'], ['assisted', 'có trợ lực'],
]

// Spoken after the equipment, in this order.
const VARIATIONS = [
  ['close grip|narrow grip', 'tay hẹp'], ['wide grip', 'tay rộng'], ['reverse grip|underhand(?: grip)?|supinated(?: grip)?', 'nắm ngửa'],
  ['neutral grip|parallel grip|hammer grip', 'nắm song song'], ['overhand(?: grip)?|pronated(?: grip)?', 'nắm úp'],
  ['(?:with )?rope(?: attachment)?', 'dây thừng'], ['(?:with )?v ?bar(?: attachment)?', 'thanh chữ V'], ['straight bar', 'thanh thẳng'],
  ['palms? up', 'lòng tay ngửa'], ['palms? down', 'lòng tay úp'], ['palms? (?:in|facing in)', 'nắm song song'],
  ['cross ?body', 'chéo người'], ['negative', 'hạ chậm'], ['(?:on|with|from) (?:the )?knees', 'quỳ'],
  ['(?:with )?(?:chest support(?:ed)?)', 'tì ngực'], ['(?:with )?(?:back|wall|arm)? ?support(?:ed)?', 'có điểm tựa'], ['(?:on|from|with) (?:a )?chair', 'dùng ghế'],
  ['(?:on )?parallel bars?', 'xà kép'], ['twist(?:ing)?|with twist', 'xoay người'], ['straight legs?', 'thẳng chân'], ['bent knees?', 'co gối'], ['straight arms?', 'thẳng tay'],
  ['straight back', 'thẳng lưng'], ['(?:with|against) chains', 'treo xích'], ['jump(?:ing)?', 'bật nhảy'], ['high', 'cáp cao'], ['low', 'cáp thấp'], ['close', 'tay hẹp'], ['wide', 'tay rộng'],
  ['preacher', 'ghế preacher'], ['concentration', 'tập trung'], ['spider', 'spider'], ['drag', 'drag'], ['bayesian', 'Bayesian'], ['jm', 'JM'],
  ['incline(?: bench)?', 'ghế dốc lên'], ['decline(?: bench)?', 'ghế dốc xuống'], ['from floor', 'từ sàn'],
  ['half kneeling|single knee', 'quỳ 1 gối'], ['kneeling', 'quỳ'], ['seated|sitting', 'ngồi'], ['standing', 'đứng'], ['bent over', 'cúi người'],
  ['prone', 'nằm sấp'], ['lying|supine', 'nằm'], ['on floor|floor', 'trên sàn'],
  ['behind (?:the )?(?:neck|head)', 'sau gáy'], ['behind (?:the )?back', 'sau lưng'], ['overhead', 'qua đầu'],
  ['wide stance', 'chân rộng'], ['(?:narrow|close) stance', 'chân hẹp'], ['(?:from )?deficit', 'đứng bục'], ['paused?', 'có dừng'],
  ['(?:single|one) arm|unilateral', '1 tay'], ['two arms?|double arm', '2 tay'], ['(?:single|one) leg(?:ged)?', '1 chân'],
  ['alternat(?:e|ing)', 'luân phiên'], ['side|lateral', 'sang bên'], ['reverse', 'ngược'], ['45[° ]*(?:degrees?)?', '45°'],
  ['(?:(?:on|with) )?(?:an? |the )?(?:exercise|stability|swiss) ball', 'trên bóng'],
  ['(?:on )?bench', 'trên ghế'],
  ['v ?2|version 2|ii', 'kiểu 2'], ['v ?3|version 3', 'kiểu 3'],
]
const FILLER = /\b(?:with|on|and|the|a|an|male|female|exercise|variation)\b/g

// What the movement already says: nobody adds "cáp" to "kéo xô" or "máy" to "đá đùi".
const IMPLIED = [[/^kéo xô|cáp/, 'cáp'], [/^(?:đá|móc|đạp|dạng|khép) đùi|máy/, 'máy'], [/T-bar/, 'máy']]
const say = (vi, e) => (typeof vi === 'function' ? vi(e) : vi)

export function vietnameseName(e) {
  if (OWN[e.id]) return OWN[e.id]
  let rest = ' ' + e.name.replace(/[().,-]/g, ' ').replace(/\b(press|curl|row|raise|squat|lunge|crunch|dip|extension|fly|arm|leg|up|kickback|shrug)e?s\b/g, '$1').replace(/\s+/g, ' ').trim() + ' '
  const take = ([en, vi]) => {
    const m = rest.match(new RegExp(` (?:${en})(?= )`))
    if (!m) return null
    const said = say(vi, e)
    if (said == null || said === false) return null
    rest = rest.replace(m[0], '')
    return said
  }
  let move = null
  for (const row of MOVES) { move = take(row); if (move) break }
  if (!move) return null
  let kit = [...new Set(EQUIPMENT.map(take).filter(Boolean))]
  if (kit.includes('máy bánh tạ')) kit = kit.filter(k => k !== 'máy' && k !== 'thêm tạ')
  kit = kit.filter(k => !IMPLIED.some(([said, word]) => word === k && said.test(move)))
  if (move === 'kéo cáp tay sau' && !/cable|lever/.test(e.name)) move = 'kéo tay sau'
  let more = VARIATIONS.map(take).filter(Boolean)
  if (rest.replace(FILLER, ' ').trim()) return null
  // Turned over, a curl's palms face down; a press's or a row's face up.
  if (/^cuốn/.test(move)) more = more.map(x => (x === 'nắm ngửa' && /reverse/.test(e.name) || x === 'ngược' ? 'nắm úp' : x))
  if (/^hít đất/.test(move)) more = more.map(x => (x === 'ghế dốc lên' ? 'kê tay cao' : x === 'ghế dốc xuống' ? 'kê chân cao' : x))
  // The upper and lower chest are what the bench angle is for, and what people call it by.
  if (/^(?:đẩy|bay|dips) ngực$/.test(move)) for (const [angle, part] of [['ghế dốc lên', ' trên'], ['ghế dốc xuống', ' dưới']]) {
    if (more.includes(angle)) { move += part; more = more.filter(x => x !== angle) }
  }
  return [move, ...kit, ...new Set(more)].join(' ')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = path.join(DIR, 'exercises'), file = path.join(DIR, 'i18n/vi.json'), out = {}
  const before = JSON.parse(fs.readFileSync(file, 'utf8'))
  let all = 0, named = 0
  for (const f of fs.readdirSync(dir).sort()) {
    const e = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
    if (e.variantOf) continue
    all++
    const name = vietnameseName(e)
    const { name: _, ...text } = before[e.id] || {}
    const row = { ...(name && name !== e.name && { name }), ...text }
    if (row.name) named++
    if (Object.keys(row).length) out[e.id] = row
  }
  fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n')
  console.log(`${named} of ${all} exercises have a Vietnamese name`)
}
