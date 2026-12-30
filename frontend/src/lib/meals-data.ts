// Vietnamese dishes to eat out, and how to order each one leaner (lib/meals.ts does the sums).
// `base` is one ordinary serving: [kcal, protein g, fat g, carbs g]. None of these is a lab analysis of
// a street serving, only published estimates, so the screen shows ranges. `range` is the lowest and
// highest kcal found for the dish. Where the figures come from:
//   calsnap.asia/vietnamese-food-calories, dulieuphapluat.vn (gia-tri-dinh-duong-mon-an), and for the
//   parts below the Vietnamese food composition table (tamanhhospital.vn/bang-calo-thuc-pham) and USDA.
export type Macros = readonly [kcal: number, protein: number, fat: number, carbs: number]
export type Slot = 1 | 2 | 3
export type Shape = 'bowl' | 'plate' | 'bread' | 'roll'

// What one request to the cook changes, for the portion named in the comment.
export const PARTS = {
  lessPho: [-100, -2, 0, -22],      // 70 g bánh phở / hủ tiếu / mì
  lessBun: [-110, -2, 0, -26],      // 100 g bún
  lessRice: [-130, -2, 0, -28],     // 100 g cooked rice
  addRice: [130, 2, 0, 28],         // 100 g cooked rice
  addRice150: [195, 4, 0, 42],      // 150 g cooked rice, a small bowl
  addBeef: [59, 10, 2, 0],          // 50 g lean beef
  addChicken: [82, 15, 2, 0],       // 50 g cooked breast, no skin
  addShrimp: [41, 9, 0, 0],         // 50 g shrimp
  addPork: [70, 9, 4, 0],           // 50 g lean pork
  addFish: [96, 17, 3, 0],          // 100 g fish, not fried
  leanCut: [-102, 2, -12, 0],       // 40 g fatty pork swapped for lean
  noScallionFat: [-60, 0, -7, 0],   // 10 g mỡ hành, part of it scallion
  noSkin: [-27, 0, -3, 0],          // skin off 100 g breast
} satisfies Record<string, Macros>

export type Tweak = { say: string; part?: keyof typeof PARTS }   // no part: it helps, but nobody measured by how much
export type Dish = {
  id: string; name: string; slots: Slot[]; shape: Shape; soup?: boolean
  base: Macros; range: readonly [number, number]
  unsure?: boolean                   // sources disagree on the protein, not only the kcal
  order: string                      // what to say to the cook
  tweaks: Tweak[]
}

const LEAVE_BROTH: Tweak = { say: 'Chừa lại nước dùng (đỡ mặn, calo gần như không đổi)' }

export const DISHES: Dish[] = [
  { id: 'pho-bo', name: 'Phở bò tái', slots: [1], shape: 'bowl', soup: true, base: [430, 28, 10, 55], range: [276, 450],
    order: 'Cho phở tái, ít bánh, thêm thịt, không nước béo.',
    tweaks: [{ say: 'Ít bánh phở', part: 'lessPho' }, { say: 'Thêm 50 g thịt bò tái', part: 'addBeef' }, { say: 'Không nước béo, không quẩy' }, LEAVE_BROTH] },
  { id: 'pho-ga', name: 'Phở gà', slots: [1], shape: 'bowl', soup: true, base: [410, 30, 9, 52], range: [343, 456],
    order: 'Cho phở gà lườn, bỏ da, ít bánh, thêm thịt.',
    tweaks: [{ say: 'Ít bánh phở', part: 'lessPho' }, { say: 'Thêm 50 g lườn gà', part: 'addChicken' }, { say: 'Bỏ da, không nước béo' }, LEAVE_BROTH] },
  { id: 'bun-thang', name: 'Bún thang', slots: [1], shape: 'bowl', soup: true, base: [288, 16, 8, 39], range: [288, 288],
    order: 'Cho bún thang, thêm gà xé, bỏ da.',
    tweaks: [{ say: 'Thêm 50 g gà xé', part: 'addChicken' }, LEAVE_BROTH] },
  { id: 'mien-ga', name: 'Miến gà', slots: [1], shape: 'bowl', soup: true, base: [340, 26, 6, 44], range: [300, 340], unsure: true,
    order: 'Cho miến gà nước, thêm lườn, bỏ da.',
    tweaks: [{ say: 'Thêm 50 g lườn gà', part: 'addChicken' }, { say: 'Lấy miến nước, đừng lấy miến trộn' }, LEAVE_BROTH] },
  { id: 'chao-ga', name: 'Cháo gà', slots: [1, 3], shape: 'bowl', soup: true, base: [310, 22, 7, 38], range: [225, 310],
    order: 'Cho cháo gà, thêm thịt gà, không quẩy.',
    tweaks: [{ say: 'Thêm 50 g thịt gà', part: 'addChicken' }, { say: 'Không quẩy, không hành phi' }] },
  { id: 'banh-mi-trung', name: 'Bánh mì trứng thịt nạc', slots: [1], shape: 'bread', base: [444, 28, 15, 50], range: [351, 444],
    order: 'Cho bánh mì trứng, thêm thịt nạc, không bơ, không sốt, nhiều rau.',
    tweaks: [{ say: 'Thêm 50 g thịt nạc', part: 'addPork' }, { say: 'Không bơ, không mayonnaise, ít pate' }] },
  { id: 'bun-ca', name: 'Bún cá', slots: [1], shape: 'bowl', soup: true, base: [439, 20, 12, 61], range: [331, 450],
    order: 'Cho bún cá, lấy cá hấp đừng chiên, thêm cá, ít bún.',
    tweaks: [{ say: 'Ít bún', part: 'lessBun' }, { say: 'Thêm 100 g cá không chiên', part: 'addFish' }, LEAVE_BROTH] },
  { id: 'hu-tieu', name: 'Hủ tiếu nước', slots: [1], shape: 'bowl', soup: true, base: [440, 25, 12, 56], range: [400, 537],
    order: 'Cho hủ tiếu nước, ít hủ tiếu, thêm tôm, không tóp mỡ.',
    tweaks: [{ say: 'Ít hủ tiếu', part: 'lessPho' }, { say: 'Thêm 50 g tôm', part: 'addShrimp' }, { say: 'Lấy nước, đừng lấy khô; không tóp mỡ' }, LEAVE_BROTH] },
  { id: 'bun-bo', name: 'Bún bò Huế', slots: [1], shape: 'bowl', soup: true, base: [524, 28, 17, 65], range: [454, 580],
    order: 'Cho bún bò, lấy bắp bò, không giò heo, ít bún.',
    tweaks: [{ say: 'Bắp bò thay giò heo', part: 'leanCut' }, { say: 'Ít bún', part: 'lessBun' }, { say: 'Thêm 50 g bắp bò', part: 'addBeef' }, { say: 'Không váng mỡ, bớt sa tế' }, LEAVE_BROTH] },
  { id: 'mi-quang', name: 'Mì Quảng gà', slots: [1, 2], shape: 'bowl', base: [453, 18, 8, 78], range: [453, 453],
    order: 'Cho mì Quảng gà, ít mì, thêm gà, nhiều rau.',
    tweaks: [{ say: 'Ít mì', part: 'lessPho' }, { say: 'Thêm 50 g thịt gà bỏ da', part: 'addChicken' }, { say: 'Bớt đậu phộng và bánh tráng' }] },

  { id: 'com-ga-luoc', name: 'Cơm gà luộc', slots: [2, 3], shape: 'plate', base: [520, 33, 12, 68], range: [520, 520],
    order: 'Cho cơm gà luộc, lấy ức, bỏ da, ít cơm.',
    tweaks: [{ say: 'Lấy ức, bỏ da', part: 'noSkin' }, { say: 'Bớt khoảng 100 g cơm', part: 'lessRice' }, { say: 'Xin cơm trắng nếu quán nấu cơm mỡ gà' }] },
  { id: 'com-tam', name: 'Cơm tấm sườn nạc', slots: [2], shape: 'plate', base: [620, 31, 21, 76], range: [411, 620],
    order: 'Cho cơm tấm sườn nạc, ít cơm, không mỡ hành, nước mắm để riêng.',
    tweaks: [{ say: 'Bớt khoảng 100 g cơm', part: 'lessRice' }, { say: 'Không mỡ hành', part: 'noScallionFat' }, { say: 'Lấy miếng ít mỡ, nước mắm chấm chứ đừng chan' }] },
  { id: 'com-binh-dan', name: 'Cơm bình dân món luộc', slots: [2, 3], shape: 'plate', base: [771, 40, 24, 99], range: [559, 1072],
    order: 'Cho ít cơm, thịt nạc luộc, thêm rau luộc, đừng chan nước thịt.',
    tweaks: [{ say: 'Bớt khoảng 100 g cơm', part: 'lessRice' }, { say: 'Thịt nạc hoặc cá thay ba chỉ', part: 'leanCut' }, { say: 'Món luộc, hấp thay món chiên, xào' }] },
  { id: 'bun-cha', name: 'Bún chả miếng nạc', slots: [2], shape: 'plate', base: [610, 32, 25, 64], range: [435, 837],
    order: 'Cho bún chả miếng nạc, ít bún, nhiều rau, không nem.',
    tweaks: [{ say: 'Chả miếng nạc thay chả mỡ', part: 'leanCut' }, { say: 'Ít bún', part: 'lessBun' }, { say: 'Không gọi thêm nem, đừng uống nước chấm' }] },
  { id: 'bun-thit-nuong', name: 'Bún thịt nướng', slots: [2], shape: 'bowl', base: [540, 27, 18, 66], range: [450, 550],
    order: 'Cho bún thịt nướng, ít bún, không mỡ hành, thêm thịt nạc.',
    tweaks: [{ say: 'Ít bún', part: 'lessBun' }, { say: 'Không mỡ hành', part: 'noScallionFat' }, { say: 'Thêm 50 g thịt nạc', part: 'addPork' }, { say: 'Không chả giò, bớt đậu phộng' }] },
  { id: 'pho-tron', name: 'Phở trộn', slots: [2, 3], shape: 'bowl', base: [490, 42, 9, 61], range: [490, 525],
    order: 'Cho phở trộn, nước sốt để riêng, bớt hành phi.',
    tweaks: [{ say: 'Sốt để riêng, bớt hành phi và đậu phộng' }] },
  { id: 'bo-luc-lac', name: 'Bò lúc lắc, ít cơm', slots: [2, 3], shape: 'plate', base: [469, 47, 18, 29], range: [469, 469],
    order: 'Cho bò lúc lắc ít dầu, nửa chén cơm trắng, không khoai chiên.',
    tweaks: [{ say: 'Thêm khoảng 100 g cơm trắng', part: 'addRice' }, { say: 'Ít dầu, không bơ, không khoai chiên' }] },
  { id: 'ca-kho', name: 'Cơm cá kho, rau luộc', slots: [2, 3], shape: 'plate', base: [250, 24, 12, 11], range: [250, 250],
    order: 'Cho cá kho phần nạc, một chén cơm nhỏ, rau luộc.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Gắp cá, đừng chan nước kho' }] },
  { id: 'goi-cuon', name: 'Gỏi cuốn tôm thịt (4 cuốn)', slots: [3], shape: 'roll', base: [420, 26, 10, 56], range: [420, 420],
    order: 'Cho 4 gỏi cuốn, thêm tôm, lấy nước mắm thay tương đậu.',
    tweaks: [{ say: 'Thêm 50 g tôm', part: 'addShrimp' }, { say: 'Chấm nước mắm thay tương đậu phộng' }] },
]

// Dishes that look like a safe pick and are not, with the way out.
export const TRAPS: { name: string; base: Macros; why: string; instead: string }[] = [
  { name: 'Cơm rang thập cẩm', base: [623, 20, 22, 87], why: 'Nhiều dầu, ít đạm. Có quán lên tới hơn 1.000 kcal.', instead: 'Cơm gà luộc' },
  { name: 'Cơm gà xối mỡ', base: [690, 32, 29, 74], why: 'Da chiên ngập mỡ, cơm cũng thường chiên.', instead: 'Cơm gà luộc, bỏ da' },
  { name: 'Cơm tấm sườn bì chả', base: [760, 39, 30, 82], why: 'Đủ đạm nhưng kéo theo khoảng 30 g béo.', instead: 'Cơm tấm sườn nạc, không mỡ hành' },
  { name: 'Bún đậu mắm tôm', base: [700, 48, 27, 66], why: 'Đậu rán, chả cốm và dồi đều nhiều mỡ.', instead: 'Đậu luộc, chân giò nạc, bỏ dồi' },
  { name: 'Xôi xéo', base: [520, 14, 15, 82], why: 'Gần như chỉ có tinh bột và mỡ hành.', instead: 'Cháo gà hoặc bánh mì trứng' },
  { name: 'Trà sữa trân châu (cỡ M)', base: [440, 5, 13, 76], why: 'Calo bằng một tô phở mà chỉ có 5 g đạm.', instead: 'Trà không đường' },
]
