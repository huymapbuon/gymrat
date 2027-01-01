// Food and drinks to eat out in Vietnam, and how to order each one leaner (lib/meals.ts does the sums).
// `base` is one ordinary serving: [kcal, protein g, fat g, carbs g]; for a drink often only the kcal are
// known, and what is not known is 0. None of these is a lab analysis of a street serving, only published
// estimates, so the screen shows ranges. `range` is the lowest and highest kcal found for the dish.
// Where the figures come from:
//   1. The dish table of the National Institute of Nutrition (viendinhduong.vn, cong-cu-va-tien-ich/
//      gia-tri-dinh-duong-mon-an, 1,092 dishes, read 30 Dec 2026): `base` is one of its rows, for the
//      serving it was taken from (it gives no weight), `range` spans the rows of the same dish.
//   2. Dishes it does not have: a weight times the Vietnamese food composition table or USDA, as are
//      the parts below, or calsnap.asia; a few drinks from nhathuoclongchau.com.vn.
//   3. Thai, Japanese, Indian and Western dishes, as found in Vietnam: an ordinary recipe or a row of the
//      dish table (FNDDS) times USDA figures per 100 g, or a restaurant's own; the line above each says which.
export type Macros = readonly [kcal: number, protein: number, fat: number, carbs: number]
export type Cuisine = 'th' | 'jp' | 'in' | 'west'
export type Group = 'soup' | 'rice' | 'protein' | 'light' | 'drink'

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
  addPork100: [139, 19, 7, 0],      // 100 g lean pork
  addBeef100: [118, 21, 4, 0],      // 100 g lean beef
  addShrimp100: [82, 18, 1, 1],     // 100 g shrimp
  addSnail: [84, 11, 1, 8],         // 100 g snail meat
  addHeart: [69, 11, 2, 1],         // 50 g boiled pork heart
  lessPasta: [-158, -6, -1, -31],   // 100 g cooked pasta
  lessOil: [-62, 0, -7, 0],         // 7 g of the oil in a dressing
  halfMilk: [-80, -1, -3, -14],     // half the condensed milk of an iced coffee
} satisfies Record<string, Macros>

export type Tweak = { say: string; part?: keyof typeof PARTS }   // no part: it helps, but nobody measured by how much
export type Dish = {
  id: string; name: string; group: Group
  from?: Cuisine                     // no cuisine: Vietnamese
  base: Macros; range: readonly [number, number]
  art: string                        // the picture, bowl then ingredients (components/DishArt.jsx)
  tint?: string                      // colour of the broth or the drink in it
  unsure?: boolean                   // sources disagree, or the portion is unclear
  find?: string                      // what to look for on the map, where the name is no use (lib/meals.ts)
  order: string                      // what to say to the cook
  tweaks: Tweak[]
}

const LEAVE_BROTH: Tweak = { say: 'Chừa lại nước dùng (đỡ mặn, calo gần như không đổi)' }

export const DISHES: Dish[] = [
  // Noodle soups and porridge
  { id: 'pho-bo', name: 'Phở bò tái', group: 'soup', art: 'bowl beef herb', base: [423, 25, 10, 58], range: [276, 529],
    order: 'Cho phở tái, ít bánh, thêm thịt, không nước béo.',
    tweaks: [{ say: 'Ít bánh phở', part: 'lessPho' }, { say: 'Thêm 50 g thịt bò', part: 'addBeef' }, { say: 'Không nước béo, không quẩy' }, LEAVE_BROTH] },
  { id: 'pho-ga', name: 'Phở gà', group: 'soup', art: 'bowl chicken herb', tint: '#f9dc8c', base: [456, 20, 14, 62], range: [343, 827],
    order: 'Cho phở gà lườn, bỏ da, ít bánh, thêm thịt.',
    tweaks: [{ say: 'Ít bánh phở', part: 'lessPho' }, { say: 'Thêm 50 g lườn gà', part: 'addChicken' }, { say: 'Bỏ da, không nước béo' }, LEAVE_BROTH] },
  { id: 'pho-chin', name: 'Phở bò chín', group: 'soup', art: 'bowl slices garlic', base: [291, 16, 5, 45], range: [291, 550],
    order: 'Cho phở chín nạc, thêm thịt, không nước béo.',
    tweaks: [{ say: 'Thêm 50 g thịt bò', part: 'addBeef' }, { say: 'Lấy chín nạc, đừng lấy gầu' }, LEAVE_BROTH] },
  { id: 'pho-sot-vang', name: 'Phở bò sốt vang', group: 'soup', art: 'bowl slices carrot', tint: '#d9713a', base: [483, 38, 11, 59], range: [479, 826],
    order: 'Cho phở sốt vang, ít bánh, bớt nước sốt.',
    tweaks: [{ say: 'Ít bánh phở', part: 'lessPho' }, { say: 'Gạn bớt váng mỡ' }, LEAVE_BROTH] },
  { id: 'bun-bo', name: 'Bún bò Huế', group: 'soup', art: 'bowl slices chili', tint: '#e5663a', base: [524, 28, 17, 65], range: [454, 580],
    order: 'Cho bún bò, lấy bắp bò, không giò heo, ít bún.',
    tweaks: [{ say: 'Bắp bò thay giò heo', part: 'leanCut' }, { say: 'Ít bún', part: 'lessBun' }, { say: 'Thêm 50 g bắp bò', part: 'addBeef' }, { say: 'Không váng mỡ, bớt sa tế' }, LEAVE_BROTH] },
  { id: 'bun-thang', name: 'Bún thang', group: 'soup', art: 'bowl chicken egg shrimp', tint: '#f9dc8c', base: [288, 16, 8, 39], range: [288, 535],
    order: 'Cho bún thang, thêm gà xé, bỏ da.',
    tweaks: [{ say: 'Thêm 50 g gà xé', part: 'addChicken' }, LEAVE_BROTH] },
  { id: 'bun-ca', name: 'Bún cá', group: 'soup', art: 'bowl fish tomato', tint: '#f5b35a', base: [439, 20, 12, 61], range: [331, 451],
    order: 'Cho bún cá, lấy cá hấp đừng chiên, thêm cá, ít bún.',
    tweaks: [{ say: 'Ít bún', part: 'lessBun' }, { say: 'Thêm 100 g cá không chiên', part: 'addFish' }, LEAVE_BROTH] },
  { id: 'bun-rieu', name: 'Bún riêu thêm bò', group: 'soup', art: 'bowl crab tomato slices', tint: '#ee7a3f', base: [334, 10, 8, 56], range: [275, 674],
    order: 'Cho bún riêu thêm bò, không đậu rán, không giò.',
    tweaks: [{ say: 'Thêm 100 g thịt bò', part: 'addBeef100' }, { say: 'Không đậu rán, không giò' }, LEAVE_BROTH] },
  { id: 'bun-moc', name: 'Bún mọc dọc mùng', group: 'soup', art: 'bowl balls mushroom', tint: '#f9dc8c', base: [287, 11, 6, 48], range: [287, 789],
    order: 'Cho bún mọc, thêm thịt nạc, nhiều dọc mùng.',
    tweaks: [{ say: 'Thêm 100 g thịt nạc', part: 'addPork100' }, { say: 'Nhiều dọc mùng, giá' }, LEAVE_BROTH] },
  { id: 'bun-oc', name: 'Bún ốc', group: 'soup', art: 'bowl snail tomato', tint: '#f0a04e', base: [330, 12, 4, 63], range: [330, 879],
    order: 'Cho bún ốc, thêm ốc, không đậu rán.',
    tweaks: [{ say: 'Thêm 100 g ốc', part: 'addSnail' }, { say: 'Không đậu rán, không chuối chiên' }, LEAVE_BROTH] },
  { id: 'mien-ga', name: 'Miến gà', group: 'soup', art: 'bowl chicken mushroom', tint: '#f3e2a6', base: [300, 10, 9, 45], range: [300, 340],
    order: 'Cho miến gà nước, thêm lườn, bỏ da.',
    tweaks: [{ say: 'Thêm 50 g lườn gà', part: 'addChicken' }, { say: 'Lấy miến nước, đừng lấy miến trộn' }, LEAVE_BROTH] },
  { id: 'mien-rieu', name: 'Miến riêu cua', group: 'soup', art: 'bowl crab slices', tint: '#ee7a3f', base: [461, 22, 18, 53], range: [461, 461],
    order: 'Cho miến riêu thêm bò, không đậu rán.',
    tweaks: [{ say: 'Thêm 50 g thịt bò', part: 'addBeef' }, { say: 'Không đậu rán, bớt hành phi' }, LEAVE_BROTH] },
  { id: 'hu-tieu', name: 'Hủ tiếu nước', group: 'soup', art: 'bowl shrimp pork', tint: '#f9dc8c', base: [454, 35, 11, 55], range: [400, 537],
    order: 'Cho hủ tiếu nước, ít hủ tiếu, thêm tôm, không tóp mỡ.',
    tweaks: [{ say: 'Ít hủ tiếu', part: 'lessPho' }, { say: 'Thêm 50 g tôm', part: 'addShrimp' }, { say: 'Lấy nước, đừng lấy khô; không tóp mỡ' }, LEAVE_BROTH] },
  { id: 'mi-van-than', name: 'Mì vằn thắn', group: 'soup', art: 'bowl shrimp greens', tint: '#f0c050', base: [373, 24, 12, 41], range: [373, 580], unsure: true,
    order: 'Cho mì vằn thắn nước, thêm tôm, không bánh chiên.',
    tweaks: [{ say: 'Thêm 50 g tôm', part: 'addShrimp' }, { say: 'Không vằn thắn chiên' }, LEAVE_BROTH] },
  { id: 'banh-canh-ga', name: 'Bánh canh gà', group: 'soup', art: 'bowl chicken carrot', tint: '#f3e2a6', base: [337, 12, 11, 47], range: [337, 337],
    order: 'Cho bánh canh gà, thêm thịt, bỏ da.',
    tweaks: [{ say: 'Thêm 50 g thịt gà bỏ da', part: 'addChicken' }, { say: 'Không da, không quẩy' }, LEAVE_BROTH] },
  { id: 'banh-canh-ghe', name: 'Bánh canh ghẹ', group: 'soup', art: 'bowl crab shrimp', tint: '#f0904a', base: [590, 22, 18, 85], range: [338, 590],
    order: 'Cho bánh canh ghẹ, ít bánh, thêm tôm.',
    tweaks: [{ say: 'Ít bánh canh', part: 'lessBun' }, { say: 'Thêm 50 g tôm', part: 'addShrimp' }, { say: 'Không chả chiên, không quẩy' }, LEAVE_BROTH] },
  { id: 'banh-canh-ca-ro', name: 'Bánh canh cá rô', group: 'soup', art: 'bowl fish herb', tint: '#f9dc8c', base: [167, 15, 6, 16], range: [167, 167],
    order: 'Cho bánh canh cá rô, thêm cá, đừng chiên cá.',
    tweaks: [{ say: 'Thêm 100 g cá không chiên', part: 'addFish' }, LEAVE_BROTH] },
  { id: 'chao-ga', name: 'Cháo gà', group: 'soup', art: 'soup chicken herb', tint: '#fff8e6', base: [376, 26, 5, 58], range: [225, 587],
    order: 'Cho cháo gà, thêm thịt gà, không quẩy.',
    tweaks: [{ say: 'Thêm 50 g thịt gà', part: 'addChicken' }, { say: 'Không quẩy, không hành phi' }] },
  { id: 'chao-tom', name: 'Cháo tôm', group: 'soup', art: 'soup shrimp herb', tint: '#fff8e6', base: [200, 7, 5, 31], range: [200, 200],
    order: 'Cho cháo tôm, thêm tôm, không quẩy.',
    tweaks: [{ say: 'Thêm 100 g tôm', part: 'addShrimp100' }, { say: 'Không quẩy' }] },
  { id: 'chao-tim', name: 'Cháo tim', group: 'soup', art: 'soup heart ginger', tint: '#fff8e6', base: [214, 12, 6, 30], range: [214, 351],
    order: 'Cho cháo tim, thêm tim, không quẩy.',
    tweaks: [{ say: 'Thêm 50 g tim', part: 'addHeart' }, { say: 'Không quẩy, không hành phi' }] },

  // Rice, dry noodles, bread and rolls
  { id: 'com-ga-luoc', name: 'Cơm gà luộc', group: 'rice', art: 'rice chicken cucumber', base: [520, 33, 12, 68], range: [520, 520],
    order: 'Cho cơm gà luộc, lấy ức, bỏ da, ít cơm.',
    tweaks: [{ say: 'Lấy ức, bỏ da', part: 'noSkin' }, { say: 'Bớt khoảng 100 g cơm', part: 'lessRice' }, { say: 'Xin cơm trắng nếu quán nấu cơm mỡ gà' }] },
  { id: 'com-tam', name: 'Cơm tấm sườn nạc', group: 'rice', art: 'rice ribs egg', base: [616, 25, 16, 93], range: [411, 620],
    order: 'Cho cơm tấm sườn nạc, ít cơm, không mỡ hành, nước mắm để riêng.',
    tweaks: [{ say: 'Bớt khoảng 100 g cơm', part: 'lessRice' }, { say: 'Không mỡ hành', part: 'noScallionFat' }, { say: 'Lấy miếng ít mỡ, nước mắm chấm chứ đừng chan' }] },
  { id: 'com-binh-dan', name: 'Cơm bình dân món luộc', group: 'rice', art: 'rice pork greens egg', base: [596, 32, 15, 84], range: [559, 1072],
    find: 'quán cơm', order: 'Cho ít cơm, thịt nạc luộc, thêm rau luộc, đừng chan nước thịt.',
    tweaks: [{ say: 'Bớt khoảng 100 g cơm', part: 'lessRice' }, { say: 'Thịt nạc hoặc cá thay ba chỉ', part: 'leanCut' }, { say: 'Món luộc, hấp thay món chiên, xào' }] },
  { id: 'com-nac-luoc', name: 'Cơm thịt nạc vai luộc', group: 'rice', art: 'rice pork greens', base: [189, 26, 9, 0], range: [189, 189],
    find: 'quán cơm', order: 'Cho thịt nạc vai luộc, một chén cơm nhỏ, rau luộc.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Gọi thêm rau luộc' }] },
  { id: 'com-than-rim', name: 'Cơm thăn heo rim', group: 'rice', art: 'rice pork carrot', base: [139, 19, 7, 0], range: [139, 139],
    find: 'quán cơm', order: 'Cho thăn heo rim, một chén cơm nhỏ, đừng chan nước rim.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Gọi thêm rau luộc' }] },
  { id: 'ca-kho', name: 'Cơm cá kho tộ', group: 'rice', art: 'rice fish chili', base: [250, 24, 12, 11], range: [250, 250],
    find: 'quán cơm', order: 'Cho cá kho phần nạc, một chén cơm nhỏ, rau luộc.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Gắp cá, đừng chan nước kho' }] },
  { id: 'com-ca-ngu', name: 'Cơm cá ngừ kho dứa', group: 'rice', art: 'rice fish pineapple', base: [159, 36, 1, 2], range: [159, 159],
    find: 'quán cơm', order: 'Cho cá ngừ kho dứa, một chén cơm nhỏ, rau luộc.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Gắp cá, đừng chan nước kho' }] },
  { id: 'com-canh-chua', name: 'Cơm canh chua cá lóc', group: 'rice', art: 'soup fish pineapple tomato', tint: '#f5b35a', base: [294, 35, 15, 6], range: [190, 294],
    find: 'quán cơm', order: 'Cho canh chua cá lóc, nửa chén cơm, đừng thêm cá chiên.',
    tweaks: [{ say: 'Thêm khoảng 100 g cơm', part: 'addRice' }, { say: 'Ăn hết cá và rau, chừa bớt nước' }] },
  { id: 'com-tom-rang', name: 'Cơm tôm rang', group: 'rice', art: 'rice shrimp garlic', base: [247, 35, 9, 7], range: [247, 247],
    find: 'quán cơm', order: 'Cho tôm rang ít dầu, một chén cơm nhỏ, rau luộc.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Rang ít dầu, không ba chỉ' }] },
  { id: 'com-tom-sot', name: 'Cơm tôm sốt cà chua', group: 'rice', art: 'rice shrimp tomato', base: [105, 16, 3, 3], range: [105, 105],
    find: 'quán cơm', order: 'Cho tôm sốt cà chua, một chén cơm nhỏ, rau luộc.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Gọi thêm trứng luộc nếu cần nhiều đạm' }] },
  { id: 'com-bo-can-toi', name: 'Cơm bò xào cần tỏi', group: 'rice', art: 'rice slices garlic', base: [216, 23, 11, 7], range: [216, 216],
    find: 'quán cơm', order: 'Cho bò xào cần tỏi ít dầu, một chén cơm nhỏ.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Xào ít dầu, thịt bò nạc' }] },
  { id: 'com-bo-nam', name: 'Cơm bò xào nấm', group: 'rice', art: 'rice slices mushroom', base: [182, 22, 8, 4], range: [182, 182],
    find: 'quán cơm', order: 'Cho bò xào nấm ít dầu, một chén cơm nhỏ.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Xào ít dầu, thịt bò nạc' }] },
  { id: 'com-bo-mang', name: 'Cơm bò xào măng', group: 'rice', art: 'rice slices bamboo', base: [158, 24, 4, 7], range: [158, 158],
    find: 'quán cơm', order: 'Cho bò xào măng ít dầu, một chén cơm nhỏ.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Xào ít dầu, thịt bò nạc' }] },
  { id: 'com-bo-su-su', name: 'Cơm bò xào su su', group: 'rice', art: 'rice slices cucumber', base: [203, 22, 11, 4], range: [203, 203],
    find: 'quán cơm', order: 'Cho bò xào su su ít dầu, một chén cơm nhỏ.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Xào ít dầu, thịt bò nạc' }] },
  { id: 'com-bo-thien-ly', name: 'Cơm bò xào hoa thiên lý', group: 'rice', art: 'rice slices flower', base: [270, 27, 14, 10], range: [270, 270],
    find: 'quán cơm', order: 'Cho bò xào hoa thiên lý ít dầu, một chén cơm nhỏ.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Xào ít dầu, thịt bò nạc' }] },
  { id: 'com-bo-dau', name: 'Cơm bò xào đậu cô ve', group: 'rice', art: 'rice slices pea', base: [162, 14, 6, 13], range: [162, 162],
    find: 'quán cơm', order: 'Cho bò xào đậu cô ve ít dầu, thêm bò, một chén cơm nhỏ.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Thêm 50 g thịt bò', part: 'addBeef' }, { say: 'Xào ít dầu' }] },
  { id: 'com-ga-xao-sa', name: 'Cơm gà xào sả', group: 'rice', art: 'rice chicken chili', base: [241, 23, 16, 0], range: [241, 241],
    find: 'quán cơm', order: 'Cho gà xào sả, lấy ức, bỏ da, một chén cơm nhỏ.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Lấy ức, bỏ da', part: 'noSkin' }, { say: 'Xào ít dầu' }] },
  { id: 'com-ech', name: 'Cơm ếch xào măng', group: 'rice', art: 'rice frog bamboo', base: [203, 24, 11, 2], range: [203, 203],
    find: 'quán cơm', order: 'Cho ếch xào măng ít dầu, một chén cơm nhỏ.',
    tweaks: [{ say: 'Thêm một chén cơm nhỏ (150 g)', part: 'addRice150' }, { say: 'Xào ít dầu, đừng gọi ếch chiên' }] },
  { id: 'bo-luc-lac', name: 'Bò lúc lắc, ít cơm', group: 'rice', art: 'rice slices tomato', base: [469, 47, 18, 29], range: [469, 469],
    order: 'Cho bò lúc lắc ít dầu, ít cơm trắng, không khoai chiên.',
    tweaks: [{ say: 'Thêm khoảng 100 g cơm trắng', part: 'addRice' }, { say: 'Ít dầu, không bơ, không khoai chiên' }] },
  { id: 'bun-cha', name: 'Bún chả miếng nạc', group: 'rice', art: 'bowl ribs herb', tint: '#e8c07a', base: [518, 26, 11, 90], range: [435, 1231],
    order: 'Cho bún chả miếng nạc, ít bún, nhiều rau, không nem.',
    tweaks: [{ say: 'Chả miếng nạc thay chả mỡ' }, { say: 'Ít bún', part: 'lessBun' }, { say: 'Không gọi thêm nem, đừng uống nước chấm' }] },
  { id: 'bun-thit-nuong', name: 'Bún thịt nướng', group: 'rice', art: 'bowl ribs cucumber peanuts', tint: '#fff6dd', base: [540, 27, 18, 66], range: [450, 550],
    order: 'Cho bún thịt nướng, ít bún, không mỡ hành, thêm thịt nạc.',
    tweaks: [{ say: 'Ít bún', part: 'lessBun' }, { say: 'Không mỡ hành', part: 'noScallionFat' }, { say: 'Thêm 50 g thịt nạc', part: 'addPork' }, { say: 'Không chả giò, bớt đậu phộng' }] },
  { id: 'bun-bo-nam-bo', name: 'Bún bò Nam Bộ', group: 'rice', art: 'bowl slices peanuts', tint: '#fff6dd', base: [458, 26, 7, 72], range: [429, 458],
    order: 'Cho bún bò Nam Bộ, ít bún, thêm bò, bớt đậu phộng.',
    tweaks: [{ say: 'Ít bún', part: 'lessBun' }, { say: 'Thêm 50 g thịt bò', part: 'addBeef' }, { say: 'Bớt đậu phộng, hành phi; nước mắm để riêng' }] },
  { id: 'pho-tron', name: 'Phở trộn', group: 'rice', art: 'bowl chicken peanuts', tint: '#fff6dd', base: [490, 42, 9, 61], range: [490, 525],
    order: 'Cho phở trộn, nước sốt để riêng, bớt hành phi.',
    tweaks: [{ say: 'Sốt để riêng, bớt hành phi và đậu phộng' }] },
  { id: 'mi-quang', name: 'Mì Quảng gà', group: 'rice', art: 'bowl chicken shrimp egg', tint: '#f2b632', base: [453, 18, 8, 78], range: [453, 453],
    order: 'Cho mì Quảng gà, ít mì, thêm gà, nhiều rau.',
    tweaks: [{ say: 'Ít mì', part: 'lessPho' }, { say: 'Thêm 50 g thịt gà bỏ da', part: 'addChicken' }, { say: 'Bớt đậu phộng và bánh tráng' }] },
  { id: 'cha-ca', name: 'Chả cá Lã Vọng', group: 'rice', art: 'plate fish herb peanuts', base: [666, 40, 18, 87], range: [666, 782],
    order: 'Cho chả cá, ít bún, bớt mỡ trong chảo, nhiều thì là.',
    tweaks: [{ say: 'Ít bún', part: 'lessBun' }, { say: 'Bớt mỡ trong chảo, bớt đậu phộng' }] },
  { id: 'pho-cuon', name: 'Phở cuốn (5 cuốn)', group: 'rice', art: 'roll slices', base: [391, 20, 14, 45], range: [235, 391],
    order: 'Cho 5 phở cuốn bò, nước chấm để riêng.',
    tweaks: [{ say: 'Đừng gọi kèm phở chiên phồng' }] },
  { id: 'goi-cuon', name: 'Gỏi cuốn tôm thịt (4 cuốn)', group: 'rice', art: 'roll shrimp', base: [420, 26, 10, 56], range: [420, 420],
    order: 'Cho 4 gỏi cuốn, thêm tôm, lấy nước mắm thay tương đậu.',
    tweaks: [{ say: 'Thêm 50 g tôm', part: 'addShrimp' }, { say: 'Chấm nước mắm thay tương đậu phộng' }] },
  { id: 'banh-mi-trung', name: 'Bánh mì trứng thịt nạc', group: 'rice', art: 'bread egg pork', base: [444, 28, 15, 50], range: [351, 444],
    order: 'Cho bánh mì trứng, thêm thịt nạc, không bơ, không sốt, nhiều rau.',
    tweaks: [{ say: 'Thêm 50 g thịt nạc', part: 'addPork' }, { say: 'Không bơ, không mayonnaise, ít pate' }] },

  // Protein to share, no starch
  { id: 'uc-ga', name: 'Ức gà luộc (150 g)', group: 'protein', art: 'plate chicken salt', base: [248, 46, 5, 0], range: [248, 248],
    find: 'cơm gà luộc', order: 'Cho phần ức gà luộc, bỏ da, chấm muối tiêu chanh.',
    tweaks: [{ say: 'Bỏ da' }, { say: 'Chấm muối tiêu chanh, đừng chấm mayonnaise' }] },
  { id: 'ga-xe-phay', name: 'Gà xé phay', group: 'protein', art: 'plate chicken herb', base: [496, 36, 20, 44], range: [496, 496],
    order: 'Cho gà xé phay, bỏ da, bớt đường, ít đậu phộng.',
    tweaks: [{ say: 'Bỏ da', part: 'noSkin' }, { say: 'Bớt đường trong nước trộn, ít đậu phộng' }] },
  { id: 'bo-nuong', name: 'Bò nướng', group: 'protein', art: 'plate slices chili', base: [428, 68, 13, 11], range: [428, 428],
    order: 'Cho bò nạc nướng, đừng phết bơ, nhiều rau sống.',
    tweaks: [{ say: 'Chọn thăn hoặc bắp, đừng chọn ba chỉ bò' }, { say: 'Nướng không bơ' }] },
  { id: 'be-nuong', name: 'Bê nướng', group: 'protein', art: 'plate ribs herb', base: [277, 60, 2, 4], range: [277, 277],
    order: 'Cho bê nướng phần nạc, nhiều rau sống.',
    tweaks: [{ say: 'Chọn phần nạc, ít da' }, { say: 'Nướng không bơ' }] },
  { id: 'bo-tai-chanh', name: 'Bò tái chanh (150 g)', group: 'protein', art: 'plate beef lime', base: [177, 32, 6, 0], range: [177, 177],
    order: 'Cho bò tái chanh, ít đường, ít đậu phộng.',
    tweaks: [{ say: 'Bớt đường và đậu phộng' }] },
  { id: 'de-tai-chanh', name: 'Dê tái chanh', group: 'protein', art: 'plate goat lime', base: [501, 74, 17, 12], range: [501, 501],
    order: 'Cho dê tái chanh, lấy nạc, ít da.',
    tweaks: [{ say: 'Lấy nạc, ít da' }, { say: 'Chấm ít tương' }] },
  { id: 'bap-bo-luoc', name: 'Bắp bò luộc (150 g)', group: 'protein', art: 'plate slices ginger', base: [183, 33, 6, 0], range: [183, 183],
    find: 'quán bò', order: 'Cho đĩa bắp bò luộc, chấm mắm gừng.',
    tweaks: [{ say: 'Chấm mắm gừng, đừng chấm sốt mè' }] },
  { id: 'bo-nhung-dam', name: 'Bò nhúng dấm (200 g bò, 100 g bún)', group: 'protein', art: 'soup beef greens', tint: '#f3e2a6', base: [346, 44, 8, 26], range: [346, 346],
    order: 'Cho bò nhúng dấm, bò nạc, ít bún, nhiều rau.',
    tweaks: [{ say: 'Nồi dấm đừng cho thêm dầu' }, { say: 'Cuốn nhiều rau, ít bún' }] },
  { id: 'bo-cuon-cai', name: 'Bò cuốn lá cải', group: 'protein', art: 'roll slices greens', tint: '#a9d977', base: [222, 20, 3, 29], range: [222, 222],
    order: 'Cho bò cuốn lá cải, nước chấm để riêng.',
    tweaks: [{ say: 'Nước chấm để riêng' }] },
  { id: 'tim-luoc', name: 'Tim heo luộc', group: 'protein', art: 'plate heart ginger', base: [125, 18.8, 4.7, 1.9], range: [125, 138],
    find: 'quán cháo lòng', order: 'Cho đĩa tim luộc, đừng lấy lòng với dồi.',
    tweaks: [{ say: 'Lấy riêng tim, bỏ lòng, dồi và tràng' }] },
  { id: 'ca-hap', name: 'Cá chép hấp gừng (200 g thịt)', group: 'protein', art: 'plate fish ginger', base: [192, 32, 7, 0], range: [192, 192],
    find: 'quán cá hấp', order: 'Cho cá hấp gừng hành, không rưới mỡ hành.',
    tweaks: [{ say: 'Không rưới mỡ hành' }, { say: 'Cuốn rau, ít bún' }] },
  { id: 'ca-ro-phi-hap', name: 'Cá rô phi hấp (200 g thịt)', group: 'protein', art: 'plate fish lime', base: [170, 36, 3, 0], range: [170, 170],
    order: 'Cho cá rô phi hấp, đừng chiên xù.',
    tweaks: [{ say: 'Hấp thay chiên xù' }, { say: 'Cuốn rau, ít bánh tráng' }] },
  { id: 'ca-loc-nuong', name: 'Cá lóc nướng trui (200 g thịt)', group: 'protein', art: 'plate fish chili', base: [194, 36, 5, 0], range: [194, 194],
    order: 'Cho cá lóc nướng trui, không mỡ hành, nhiều rau.',
    tweaks: [{ say: 'Không mỡ hành' }, { say: 'Cuốn rau, ít bún và bánh tráng' }] },
  { id: 'muc-hap', name: 'Mực hấp gừng', group: 'protein', art: 'plate squid ginger', base: [95, 17, 1, 5], range: [95, 95],
    order: 'Cho mực hấp gừng, chấm muối ớt chanh.',
    tweaks: [{ say: 'Chấm muối tiêu chanh hoặc nước mắm gừng, đừng chấm sốt bơ' }] },
  { id: 'muc-nuong', name: 'Mực nướng (150 g)', group: 'protein', art: 'plate squid chili', base: [172, 38, 2, 0], range: [172, 172],
    order: 'Cho mực nướng muối ớt, đừng phết bơ.',
    tweaks: [{ say: 'Nướng muối ớt, không bơ, không sa tế' }] },
  { id: 'tom-hap', name: 'Tôm hấp', group: 'protein', art: 'plate shrimp lime', base: [189, 40, 2, 2], range: [189, 189],
    order: 'Cho tôm hấp sả, chấm muối tiêu chanh.',
    tweaks: [{ say: 'Chấm muối tiêu chanh hoặc nước mắm gừng, đừng chấm sốt bơ' }] },
  { id: 'tom-nuong', name: 'Tôm nướng', group: 'protein', art: 'plate shrimp chili', base: [86, 17, 1, 3], range: [86, 86],
    order: 'Cho tôm nướng muối ớt, không bơ, không phô mai.',
    tweaks: [{ say: 'Không bơ tỏi, không phô mai' }] },
  { id: 'ghe-hap', name: 'Ghẹ hấp', group: 'protein', art: 'plate crab ginger', base: [81, 18, 1, 0], range: [81, 81],
    order: 'Cho ghẹ hấp bia, chấm muối tiêu chanh.',
    tweaks: [{ say: 'Chấm muối tiêu chanh hoặc nước mắm gừng, đừng chấm sốt bơ' }] },
  { id: 'cua-hap', name: 'Cua biển hấp', group: 'protein', art: 'plate crab lime', base: [186, 22, 3, 18], range: [186, 186],
    order: 'Cho cua hấp, đừng rang me hay sốt trứng muối.',
    tweaks: [{ say: 'Hấp thay rang me, sốt trứng muối' }] },
  { id: 'ngao-hap', name: 'Ngao hấp sả', group: 'protein', art: 'plate oyster ginger', base: [226, 28, 2, 24], range: [226, 486],
    order: 'Cho ngao hấp sả, đừng xào bơ.',
    tweaks: [{ say: 'Hấp sả thay xào bơ tỏi' }] },
  { id: 'oc-luoc', name: 'Ốc luộc sả', group: 'protein', art: 'plate snail lime', base: [185, 30, 1, 14], range: [91, 232], unsure: true,
    order: 'Cho ốc luộc sả, đừng xào dừa hay xào bơ.',
    tweaks: [{ say: 'Luộc hoặc hấp thay xào dừa, xào bơ' }] },
  { id: 'hau-nuong', name: 'Hàu nướng mọi (10 con)', group: 'protein', art: 'plate oyster chili', base: [152, 18, 5, 8], range: [152, 152],
    order: 'Cho hàu nướng mọi, không mỡ hành, không phô mai.',
    tweaks: [{ say: 'Nướng mọi, không mỡ hành, không phô mai' }] },
  { id: 'canh-du-du', name: 'Canh đu đủ thịt nạc', group: 'protein', art: 'soup pork melon', tint: '#dcecc0', base: [155, 17, 6, 9], range: [155, 155],
    find: 'quán cơm', order: 'Cho canh đu đủ nấu thịt nạc, đừng lấy móng giò.',
    tweaks: [{ say: 'Thịt nạc thay móng giò' }] },
  { id: 'lau-hai-san', name: 'Lẩu hải sản', group: 'protein', art: 'soup squid shrimp crab', tint: '#ee7a3f', base: [666, 86, 18, 38], range: [666, 666], unsure: true,
    order: 'Cho lẩu hải sản nước trong, thêm rau, ít mì.',
    tweaks: [{ say: 'Nước lẩu trong, đừng thêm sa tế và váng mỡ' }, { say: 'Nhúng rau trước, để mì và bún sau cùng' }] },

  // Light bites
  { id: 'trung-luoc', name: 'Trứng gà luộc (2 quả)', group: 'light', art: 'plate halfegg egg', base: [134, 12, 9, 1], range: [114, 134],
    find: 'quán ăn sáng', order: 'Cho 2 trứng luộc.',
    tweaks: [{ say: 'Luộc thay ốp la, đỡ dầu' }] },
  { id: 'trung-vit-lon', name: 'Trứng vịt lộn (2 quả)', group: 'light', art: 'plate egg duck', base: [121, 10, 6, 6], range: [121, 164],
    order: 'Cho 2 trứng vịt lộn, nhiều rau răm.',
    tweaks: [{ say: 'Đừng gọi xào me' }] },
  { id: 'dau-luoc', name: 'Đậu phụ luộc', group: 'light', art: 'plate tofu herb', base: [190, 22, 11, 1], range: [190, 190],
    find: 'quán cơm', order: 'Cho đậu luộc, chấm mắm gừng.',
    tweaks: [{ say: 'Luộc thay rán' }] },
  { id: 'sup-cua', name: 'Súp ngô cua', group: 'light', art: 'soup crab corn', tint: '#f6d873', base: [145, 10, 4, 19], range: [145, 145],
    order: 'Cho súp cua, thêm trứng cút, không quẩy.',
    tweaks: [{ say: 'Không quẩy, không thêm dầu mè' }] },
  { id: 'sup-ga', name: 'Súp gà nấm', group: 'light', art: 'soup chicken mushroom', tint: '#f6d873', base: [77, 6, 3, 6], range: [77, 77],
    order: 'Cho súp gà nấm, thêm gà xé.',
    tweaks: [{ say: 'Bỏ da gà' }] },
  { id: 'canh-trai', name: 'Canh trai nấu chua', group: 'light', art: 'soup oyster tomato', tint: '#dcecc0', base: [88, 9, 2, 10], range: [88, 88],
    find: 'quán cơm', order: 'Cho bát canh trai nấu chua, đừng thêm tóp mỡ.',
    tweaks: [{ say: 'Không tóp mỡ' }] },
  { id: 'canh-cai', name: 'Canh cải thịt nạc', group: 'light', art: 'soup pork greens', tint: '#dcecc0', base: [48, 6, 1, 3], range: [48, 48],
    find: 'quán cơm', order: 'Cho bát canh cải thịt nạc.',
    tweaks: [{ say: 'Gọi thêm một món đạm nếu ăn thay bữa' }] },
  { id: 'sua-chua', name: 'Sữa chua không đường', group: 'light', art: 'soup strawberry', tint: '#ffffff', base: [61, 3.3, 3.7, 3.6], range: [61, 61],
    find: 'cửa hàng tiện lợi', order: 'Lấy sữa chua không đường, đừng thêm trân châu.',
    tweaks: [{ say: 'Không đường, thêm trái cây tươi thay topping' }] },

  // Thai
  // 150 g shrimp, 80 g mushroom, 50 g tomato, 5 g oil
  { id: 'tom-yum', name: 'Tom yum tôm', group: 'protein', from: 'th', art: 'soup shrimp chili lime', tint: '#f0703a', base: [236, 38, 6, 9], range: [180, 236],
    find: 'lẩu Thái tom yum', order: 'Cho tom yum nước trong, nhiều tôm và nấm, không nước cốt dừa.',
    tweaks: [{ say: 'Nước trong, không cốt dừa hay sữa' }, { say: 'Húp ít nước, khá mặn' }] },
  // 250 g bún, 60 g shrimp, 80 g squid, 12 g oil, 8 g sugar
  { id: 'bun-thai', name: 'Bún Thái hải sản', group: 'soup', from: 'th', art: 'bowl squid shrimp chili', tint: '#f0703a', base: [549, 32, 14, 73], range: [549, 549],
    find: 'bún Thái hải sản', order: 'Cho bún Thái hải sản, ít bún, thêm tôm, bớt váng sa tế.',
    tweaks: [{ say: 'Ít bún', part: 'lessBun' }, { say: 'Thêm 50 g tôm', part: 'addShrimp' }, { say: 'Gạn váng sa tế, chừa nước' }] },
  // 100 g each of shrimp, squid, fish, mushroom and bún, 200 g cabbage, 12 g oil; the high end is nhathuoclongchau.com.vn
  { id: 'lau-thai', name: 'Lẩu Thái hải sản', group: 'protein', from: 'th', art: 'soup fish chili shrimp', tint: '#e5533f', base: [603, 70, 17, 44], range: [603, 1200],
    find: 'lẩu Thái', order: 'Cho lẩu Thái hải sản, thêm rau và nấm, bún thay mì gói.',
    tweaks: [{ say: 'Bún thay mì gói, không viên chiên' }, { say: 'Ăn cái, húp ít nước lẩu' }] },
  // 200 g papaya, 80 g shrimp, 10 g peanuts, 8 g sugar
  { id: 'som-tum', name: 'Gỏi đu đủ Thái tôm (som tum)', group: 'light', from: 'th', art: 'plate melon shrimp peanuts', base: [255, 23, 6, 32], range: [255, 255],
    find: 'gỏi đu đủ Thái som tum', order: 'Cho gỏi đu đủ Thái thêm tôm, ít đường, ít đậu phộng.',
    tweaks: [{ say: 'Ít đường, ít đậu phộng' }, { say: 'Lấy tôm luộc, không lấy ba khía nếu sợ mặn' }] },
  // 150 g breast, 25 g rice, 80 g greens
  { id: 'larb-ga', name: 'Gỏi gà băm kiểu Thái (larb)', group: 'protein', from: 'th', art: 'plate chicken greens chili', base: [310, 48, 6, 14], range: [310, 310],
    order: 'Cho larb gà, lấy thịt ức, ít đường, nhiều rau sống.',
    tweaks: [{ say: 'Lấy ức, bỏ da' }, { say: 'Ăn kèm rau sống thay xôi' }] },
  // 130 g breast, 250 g rice, 10 g oil
  { id: 'pad-kra-pao', name: 'Cơm gà xào húng quế (pad kra pao)', group: 'rice', from: 'th', art: 'rice chicken herb chili', base: [640, 47, 15, 74], range: [640, 640],
    order: 'Cho cơm gà xào húng quế, lấy ức, ít dầu, ít cơm, không trứng chiên.',
    tweaks: [{ say: 'Bớt khoảng 100 g cơm', part: 'lessRice' }, { say: 'Ức gà, xào ít dầu' }, { say: 'Không trứng chiên' }] },
  // 40 g dry glass noodles, 80 g shrimp, 60 g squid, 8 g peanuts
  { id: 'yum-woon-sen', name: 'Miến trộn hải sản Thái (yum woon sen)', group: 'rice', from: 'th', art: 'bowl shrimp squid peanuts', tint: '#fff6dd', base: [345, 31, 5, 44], range: [345, 345],
    order: 'Cho miến trộn Thái, thêm tôm, ít đường, ít đậu phộng.',
    tweaks: [{ say: 'Thêm 50 g tôm', part: 'addShrimp' }, { say: 'Ít đường, ít đậu phộng' }] },
  // 200 g sea bass
  { id: 'ca-hap-chanh', name: 'Cá chẽm hấp chanh kiểu Thái (200 g thịt)', group: 'protein', from: 'th', art: 'plate fish lime chili', base: [263, 47, 5, 4], range: [263, 263],
    order: 'Cho cá chẽm hấp chanh, đừng chiên giòn.',
    tweaks: [{ say: 'Hấp chanh thay chiên giòn sốt ngọt' }] },
  // half breast, half thigh, no skin
  { id: 'ga-nuong-thai', name: 'Gà nướng kiểu Thái (200 g thịt)', group: 'protein', from: 'th', art: 'plate chicken chili', base: [363, 56, 12, 5], range: [363, 363],
    order: 'Cho gà nướng kiểu Thái, bỏ da, sốt chấm để riêng.',
    tweaks: [{ say: 'Bỏ da' }, { say: 'Gọi kèm gỏi thay xôi' }] },
  // 130 g breast, 5 g oil, 30 g peanut sauce
  { id: 'ga-satay', name: 'Gà xiên satay (5 xiên)', group: 'protein', from: 'th', art: 'plate skewer peanuts', base: [336, 42, 14, 7], range: [336, 336],
    order: 'Cho gà xiên satay, sốt đậu phộng để riêng.',
    tweaks: [{ say: 'Sốt đậu phộng để riêng, chấm ít', part: 'lessOil' }] },
  // 200 g squid
  { id: 'muc-hap-chanh', name: 'Mực hấp chanh kiểu Thái', group: 'protein', from: 'th', art: 'plate squid lime', base: [199, 31, 3, 10], range: [199, 199],
    order: 'Cho mực hấp chanh, ít đường.',
    tweaks: [{ say: 'Hấp thay chiên giòn' }] },

  // Japanese
  // FNDDS "Sushi, topped with salmon", 240 g
  { id: 'sushi-ca-hoi', name: 'Sushi cá hồi (8 miếng)', group: 'rice', from: 'jp', art: 'plate sushi', base: [257, 21, 4, 32], range: [257, 257],
    find: 'sushi', order: 'Cho 8 miếng sushi cá hồi, không sốt mayonnaise.',
    tweaks: [{ say: 'Không mayonnaise, không khè phô mai' }, { say: 'Gọi thêm canh miso cho no' }] },
  // FNDDS "Sushi, topped with tuna", 300 g
  { id: 'sushi-ca-ngu', name: 'Sushi cá ngừ (10 miếng)', group: 'rice', from: 'jp', art: 'plate sushi ginger', base: [300, 29, 1, 40], range: [300, 300],
    find: 'sushi', order: 'Cho 10 miếng sushi cá ngừ, không sốt mayonnaise.',
    tweaks: [{ say: 'Chấm nước tương vừa phải, khá mặn' }] },
  // FNDDS "Sushi, topped with shrimp", 240 g
  { id: 'sushi-tom', name: 'Sushi tôm (8 miếng)', group: 'rice', from: 'jp', art: 'plate sushi shrimp', base: [247, 22, 2, 33], range: [247, 247],
    find: 'sushi', order: 'Cho 8 miếng sushi tôm luộc, đừng lấy tôm chiên.',
    tweaks: [{ say: 'Tôm luộc thay tôm tempura' }] },
  // FNDDS "Sushi roll tuna", 300 g
  { id: 'maki-ca-ngu', name: 'Cơm cuộn cá ngừ (2 cuộn)', group: 'rice', from: 'jp', art: 'plate maki', base: [291, 22, 1, 46], range: [291, 291],
    find: 'sushi', order: 'Cho 2 cuộn cá ngừ tươi, không mayonnaise, không tempura.',
    tweaks: [{ say: 'Cá ngừ tươi thay cá ngừ trộn mayonnaise' }] },
  // 150 g yellowfin tuna
  { id: 'sashimi-ca-ngu', name: 'Sashimi cá ngừ (150 g)', group: 'protein', from: 'jp', art: 'plate sashimi ginger', base: [164, 37, 1, 0], range: [164, 164],
    find: 'sashimi', order: 'Cho sashimi cá ngừ phần nạc.',
    tweaks: [{ say: 'Lấy phần nạc (akami), đừng lấy phần bụng' }] },
  // 50 g tuna, 40 g salmon, 40 g octopus, 30 g scallop
  { id: 'sashimi-mix', name: 'Sashimi thập cẩm (160 g)', group: 'protein', from: 'jp', art: 'plate sashimi octopus', base: [224, 36, 7, 3], range: [224, 224],
    find: 'sashimi', order: 'Cho sashimi cá ngừ, bạch tuộc, sò điệp, thêm ít cá hồi.',
    tweaks: [{ say: 'Cá hồi béo hơn cá ngừ nhiều, lấy vài miếng thôi' }] },
  // 150 g lean beef, 100 g tofu, 250 g cabbage, 80 g mushroom
  { id: 'shabu-bo', name: 'Shabu shabu bò nạc', group: 'protein', from: 'jp', art: 'soup beef tofu greens', tint: '#f3e2a6', base: [430, 59, 14, 20], range: [430, 430],
    find: 'shabu shabu', order: 'Cho shabu shabu bò nạc, nước lẩu trong, thêm rau và đậu hũ.',
    tweaks: [{ say: 'Thăn hoặc bắp thay ba chỉ bò' }, { say: 'Chấm ponzu thay sốt mè' }] },
  // Yoshinoya America, regular bowl
  { id: 'com-ga-teriyaki', name: 'Cơm gà teriyaki', group: 'rice', from: 'jp', art: 'rice chicken broccoli', base: [580, 37, 9, 83], range: [580, 580],
    order: 'Cho cơm gà teriyaki, ít cơm, sốt để riêng.',
    tweaks: [{ say: 'Bớt khoảng 100 g cơm', part: 'lessRice' }, { say: 'Sốt để riêng, sốt này nhiều đường' }] },
  // Yoshinoya America, regular bowl
  { id: 'com-ca-hoi', name: 'Cơm cá hồi teriyaki', group: 'rice', from: 'jp', art: 'rice fish broccoli', base: [600, 33, 12, 85], range: [600, 600],
    order: 'Cho cơm cá hồi nướng, ít cơm, sốt để riêng.',
    tweaks: [{ say: 'Bớt khoảng 100 g cơm', part: 'lessRice' }, { say: 'Sốt để riêng, sốt này nhiều đường' }] },
  // 250 g rice, 100 g thigh, 75 g egg, 8 g sugar
  { id: 'oyakodon', name: 'Cơm gà trứng (oyakodon)', group: 'rice', from: 'jp', art: 'rice chicken egg', base: [642, 41, 16, 79], range: [642, 642],
    order: 'Cho oyakodon, ít cơm, bỏ da gà.',
    tweaks: [{ say: 'Bớt khoảng 100 g cơm', part: 'lessRice' }, { say: 'Bỏ da gà, ít nước sốt' }] },
  // 200 g soba, 100 g breast
  { id: 'soba-ga', name: 'Mì soba lạnh kèm ức gà', group: 'rice', from: 'jp', art: 'bowl chicken greens', tint: '#8a6248', base: [382, 41, 4, 48], range: [382, 382],
    find: 'mì soba', order: 'Cho soba lạnh, thêm ức gà, không tempura.',
    tweaks: [{ say: 'Không tempura' }, { say: 'Chấm nước tsuyu vừa phải, khá mặn' }] },
  // Kura Sushi USA
  { id: 'udon-tom', name: 'Udon tôm', group: 'soup', from: 'jp', art: 'bowl shrimp mushroom', tint: '#d9a24a', base: [310, 15, 7, 43], range: [310, 310],
    find: 'udon', order: 'Cho udon tôm, thêm tôm luộc, bỏ lớp bột chiên.',
    tweaks: [{ say: 'Thêm 50 g tôm', part: 'addShrimp' }, { say: 'Bỏ lớp bột tempura' }, { say: 'Chừa lại nước dùng' }] },
  // 75 g breast, 75 g thigh
  { id: 'yakitori', name: 'Gà xiên nướng muối (yakitori, 5 xiên)', group: 'protein', from: 'jp', art: 'plate skewer salt', base: [258, 42, 9, 0], range: [258, 258],
    find: 'yakitori', order: 'Cho yakitori ức và đùi, nướng muối, bỏ da.',
    tweaks: [{ say: 'Nướng muối thay sốt ngọt' }, { say: 'Đừng gọi xiên da gà' }] },
  // 150 g sirloin
  { id: 'bo-tataki', name: 'Bò tataki (150 g)', group: 'protein', from: 'jp', art: 'plate slices lemon', base: [196, 33, 6, 0], range: [196, 196],
    order: 'Cho bò tataki thăn nạc, sốt ponzu để riêng.',
    tweaks: [{ say: 'Thăn nạc, đừng lấy bò nhiều vân mỡ' }] },
  // FNDDS "Soup, miso or tofu", 240 g
  { id: 'canh-miso', name: 'Canh miso đậu hũ', group: 'light', from: 'jp', art: 'soup tofu greens', tint: '#d9a05a', base: [58, 5, 2, 6], range: [58, 60],
    order: 'Cho canh miso đậu hũ, rong biển.',
    tweaks: [{ say: 'Khá mặn, một chén là đủ' }] },
  // FNDDS "Edamame, cooked", 100 g
  { id: 'edamame', name: 'Đậu nành Nhật luộc (edamame)', group: 'light', from: 'jp', art: 'plate pea salt', base: [140, 12, 8, 9], range: [121, 140],
    order: 'Cho một đĩa edamame luộc, ít muối.',
    tweaks: [{ say: 'Luộc muối thay xào bơ tỏi' }] },
  // 50 g egg, 20 g breast, 15 g shrimp
  { id: 'chawanmushi', name: 'Trứng hấp Nhật (chawanmushi)', group: 'light', from: 'jp', art: 'cup egg shrimp', tint: '#f6d873', base: [119, 16, 6, 0], range: [119, 119],
    order: 'Cho chén trứng hấp Nhật.',
    tweaks: [{ say: 'Gọi kèm sashimi hoặc canh miso nếu ăn thay bữa' }] },

  // Indian
  // 180 g breast, 30 g yoghurt, 5 g oil
  { id: 'ga-tikka', name: 'Gà tikka (ức, 180 g)', group: 'protein', from: 'in', art: 'plate skewer chili', base: [360, 57, 12, 1], range: [360, 360],
    order: 'Cho gà tikka lấy ức, không phết bơ, sốt để riêng.',
    tweaks: [{ say: 'Lấy tikka nướng khô, đừng lấy tikka masala' }, { say: 'Không phết bơ' }] },
  // 100 g thigh, 80 g breast, 30 g yoghurt; the high end is patient.info, 200 g
  { id: 'ga-tandoori', name: 'Gà tandoori (200 g)', group: 'protein', from: 'in', art: 'plate chicken lemon', base: [329, 51, 12, 1], range: [329, 428],
    order: 'Cho gà tandoori bỏ da, không phết bơ.',
    tweaks: [{ say: 'Bỏ da, không phết bơ' }, { say: 'Gọi kèm salad thay bánh naan bơ' }] },
  // 180 g shrimp, 30 g yoghurt, 5 g oil
  { id: 'tom-tandoori', name: 'Tôm nướng tandoori', group: 'protein', from: 'in', art: 'plate skewer shrimp', base: [241, 44, 7, 2], range: [241, 241],
    order: 'Cho tôm nướng tandoori, không phết bơ.',
    tweaks: [{ say: 'Không phết bơ' }] },
  // 180 g sea bass, 30 g yoghurt, 5 g oil
  { id: 'ca-tikka', name: 'Cá tikka (180 g)', group: 'protein', from: 'in', art: 'plate skewer fish', base: [286, 44, 11, 1], range: [286, 286],
    order: 'Cho cá tikka, không phết bơ, sốt để riêng.',
    tweaks: [{ say: 'Không phết bơ' }, { say: 'Chấm sữa chua raita thay sốt kem' }] },
  // FNDDS "Biryani with chicken", 350 g; the high end is patient.info, takeaway
  { id: 'biryani-ga', name: 'Cơm biryani gà', group: 'rice', from: 'in', art: 'rice chicken carrot', base: [364, 25, 8, 47], range: [364, 570], unsure: true,
    order: 'Cho biryani gà, thêm thịt gà, ít dầu.',
    tweaks: [{ say: 'Thêm 50 g thịt gà bỏ da', part: 'addChicken' }, { say: 'Múc phần cơm phía trên, dầu đọng dưới đáy' }] },
  // FNDDS "Dal", 300 g
  { id: 'dal', name: 'Cà ri đậu lăng (dal)', group: 'rice', from: 'in', art: 'soup beans', tint: '#f2b632', base: [435, 26, 13, 58], range: [435, 435],
    order: 'Cho dal ít bơ ghee, không thêm kem.',
    tweaks: [{ say: 'Ít bơ ghee, không kem' }, { say: 'Đậu đã có tinh bột, ăn ít cơm hoặc bánh' }] },
  // FNDDS "Soup, lentil, with meat", 250 g
  { id: 'sup-dau-lang', name: 'Súp đậu lăng nấu thịt', group: 'light', from: 'in', art: 'soup beans carrot', tint: '#e5863a', base: [195, 15, 6, 22], range: [195, 195],
    order: 'Cho súp đậu lăng có thịt, không kem.',
    tweaks: [{ say: 'Không kem, không bánh mì bơ' }] },
  // 68 g roti, 120 g breast, 30 g yoghurt
  { id: 'roti-ga', name: 'Bánh roti cuốn gà nướng', group: 'rice', from: 'in', art: 'plate flatbread chicken', base: [420, 44, 12, 33], range: [420, 420],
    order: 'Cho roti không bơ cuốn gà tikka, thêm rau.',
    tweaks: [{ say: 'Roti không bơ thay naan bơ tỏi' }, { say: 'Sữa chua raita thay sốt kem' }] },

  // Western
  // 200 g lean sirloin, 130 g salad
  { id: 'bit-tet', name: 'Bít tết thăn bò, salad (200 g bò)', group: 'protein', from: 'west', art: 'plate beef salad', base: [389, 63, 12, 5], range: [389, 389],
    find: 'bít tết', order: 'Cho bít tết thăn ngoại lọc mỡ, sốt để riêng, salad thay khoai chiên.',
    tweaks: [{ say: 'Thăn nạc, lọc viền mỡ' }, { say: 'Không bơ, sốt tiêu kem để riêng' }, { say: 'Salad hoặc khoai nướng thay khoai chiên' }] },
  // 180 g pork tenderloin, 200 g potato, 100 g broccoli, 5 g oil
  { id: 'thit-heo-nuong', name: 'Thăn heo nướng, khoai nướng', group: 'rice', from: 'west', art: 'plate pork potato broccoli', base: [602, 62, 17, 50], range: [602, 602],
    order: 'Cho thăn heo nướng, khoai nướng, rau củ luộc, không sốt kem.',
    tweaks: [{ say: 'Khoai nướng thay khoai chiên' }, { say: 'Không sốt kem' }] },
  // 170 g breast, 200 g potato, 100 g broccoli, 8 g oil
  { id: 'uc-ga-nuong', name: 'Ức gà nướng, khoai và rau củ', group: 'rice', from: 'west', art: 'plate chicken potato broccoli', base: [572, 60, 15, 50], range: [572, 572],
    order: 'Cho ức gà nướng, khoai nướng, rau củ, sốt để riêng.',
    tweaks: [{ say: 'Khoai nướng thay khoai chiên' }, { say: 'Sốt để riêng' }] },
  // 140 g salmon, 250 g potato, 100 g broccoli, 3 g oil
  { id: 'ca-hoi-ap-chao', name: 'Cá hồi áp chảo, khoai và rau củ', group: 'rice', from: 'west', art: 'plate fish potato broccoli', base: [582, 40, 21, 60], range: [582, 582],
    order: 'Cho cá hồi áp chảo ít dầu, khoai nướng, không sốt bơ chanh.',
    tweaks: [{ say: 'Không sốt bơ chanh, sốt kem' }, { say: 'Khoai nướng thay khoai chiên' }] },
  // 180 g sea bass, 200 g potato, 100 g broccoli, 8 g oil
  { id: 'ca-chem-ap-chao', name: 'Cá chẽm áp chảo, khoai nướng', group: 'rice', from: 'west', art: 'plate fish potato lemon', base: [515, 50, 13, 50], range: [515, 515],
    order: 'Cho cá chẽm áp chảo ít dầu, khoai nướng, không sốt bơ.',
    tweaks: [{ say: 'Không sốt bơ' }, { say: 'Khoai nướng thay khoai chiên' }] },
  // 150 g breast, 200 g vegetables, 10 g oil
  { id: 'salad-uc-ga', name: 'Salad ức gà', group: 'protein', from: 'west', art: 'plate salad chicken', base: [371, 49, 16, 7], range: [371, 371],
    find: 'salad ức gà', order: 'Cho salad ức gà nướng, sốt dầu giấm để riêng, không bánh mì chiên.',
    tweaks: [{ say: 'Sốt để riêng, chấm nhẹ tay', part: 'lessOil' }, { say: 'Dầu giấm thay sốt Caesar hay sốt mè' }] },
  // 120 g tuna, 50 g egg, 100 g potato, 10 g oil
  { id: 'salad-ca-ngu', name: 'Salad cá ngừ trứng', group: 'protein', from: 'west', art: 'plate salad fish egg', base: [401, 39, 16, 25], range: [401, 401],
    find: 'quán salad', order: 'Cho salad cá ngừ, sốt dầu giấm để riêng, không mayonnaise.',
    tweaks: [{ say: 'Sốt để riêng, chấm nhẹ tay', part: 'lessOil' }, { say: 'Không mayonnaise' }] },
  // Lite n' Easy spaghetti bolognaise, 430 g
  { id: 'mi-y-bo-bam', name: 'Mì Ý bò bằm', group: 'rice', from: 'west', art: 'pasta balls tomato', base: [466, 28, 9, 65], range: [466, 466],
    find: 'mì Ý', order: 'Cho mì Ý bò bằm, thêm thịt, ít phô mai.',
    tweaks: [{ say: 'Thêm 50 g thịt bò', part: 'addBeef' }, { say: 'Ít phô mai' }, { say: 'Sốt cà chua thay sốt kem' }] },
  // 220 g pasta, 200 g seafood tomato sauce, 80 g shrimp, 8 g oil
  { id: 'mi-y-hai-san', name: 'Mì Ý hải sản sốt cà chua', group: 'rice', from: 'west', art: 'pasta shrimp squid', base: [626, 43, 13, 82], range: [626, 626],
    find: 'mì Ý', order: 'Cho mì Ý hải sản sốt cà chua, ít mì, ít dầu.',
    tweaks: [{ say: 'Bớt khoảng 100 g mì', part: 'lessPasta' }, { say: 'Sốt cà chua thay sốt kem' }] },
  // 150 g mussels, 10 g oil
  { id: 'vem-vang-trang', name: 'Vẹm hấp rượu vang (150 g thịt)', group: 'protein', from: 'west', art: 'soup oyster lemon', tint: '#f3e2a6', base: [346, 36, 17, 11], range: [346, 346],
    find: 'vẹm hấp rượu vang', order: 'Cho vẹm hấp vang trắng, không kem, không khoai chiên.',
    tweaks: [{ say: 'Không kem, ít bơ', part: 'lessOil' }, { say: 'Đừng chấm nhiều bánh mì vào nước sốt' }] },
  // FNDDS "Burrito bowl, chicken, with beans and rice", 350 g
  { id: 'burrito-bowl', name: 'Burrito bowl gà', group: 'rice', from: 'west', art: 'rice beans chicken avocado', base: [508, 46, 19, 37], range: [508, 508],
    find: 'burrito bowl', order: 'Cho burrito bowl gà, không kem chua, ít phô mai.',
    tweaks: [{ say: 'Không kem chua, ít phô mai' }, { say: 'Lấy tô thay bánh cuốn' }] },
  // 120 g tuna, 180 g rice, 40 g edamame, 30 g avocado, 5 g oil
  { id: 'poke-ca-ngu', name: 'Poke cá ngừ', group: 'rice', from: 'west', art: 'rice sashimi avocado pea', base: [520, 40, 14, 59], range: [520, 520],
    find: 'poke bowl', order: 'Cho poke cá ngừ, ít cơm, sốt mè rang để riêng.',
    tweaks: [{ say: 'Sốt để riêng, không mayonnaise' }, { say: 'Không hành phi, không topping chiên' }] },
  // 90 g wholemeal bread, 110 g breast
  { id: 'sandwich-ga', name: 'Sandwich ức gà', group: 'rice', from: 'west', art: 'plate sandwich', base: [422, 46, 7, 41], range: [422, 422],
    find: 'sandwich', order: 'Cho sandwich ức gà nướng, bánh mì đen, không mayonnaise, không phô mai.',
    tweaks: [{ say: 'Mù tạt thay mayonnaise' }, { say: 'Không phô mai, không thịt xông khói' }] },
  // FNDDS "Stew, chicken", 350 g
  { id: 'ga-ham', name: 'Gà hầm rau củ', group: 'soup', from: 'west', art: 'soup chicken potato carrot', tint: '#e8a04e', base: [294, 32, 8, 22], range: [294, 294],
    order: 'Cho gà hầm rau củ, không kem, ít bánh mì.',
    tweaks: [{ say: 'Không kem' }, { say: 'Bỏ da gà' }] },
  // FNDDS "Yogurt, Greek, low fat milk, fruit", 170 g
  { id: 'sua-chua-hy-lap', name: 'Sữa chua Hy Lạp trái cây (170 g)', group: 'light', from: 'west', art: 'soup strawberry peach', tint: '#ffffff', base: [155, 15, 2, 18], range: [155, 155],
    find: 'sữa chua Hy Lạp', order: 'Cho sữa chua Hy Lạp, trái cây tươi, không mật ong, ít granola.',
    tweaks: [{ say: 'Không mật ong, ít granola' }] },

  // Drinks
  { id: 'nuoc-suoi', name: 'Nước suối, nước khoáng', group: 'drink', art: 'glass ice', tint: '#bfe6ff', base: [0, 0, 0, 0], range: [0, 0],
    order: 'Cho chai nước suối.',
    tweaks: [{ say: 'Lựa chọn an toàn nhất ở mọi quán' }] },
  { id: 'ngot-zero', name: 'Nước ngọt không đường', group: 'drink', art: 'glass', tint: '#6b3a2a', base: [0, 0, 0, 0], range: [0, 5],
    order: 'Cho lon loại zero, không đường.',
    tweaks: [{ say: 'Loại thường 330 ml khoảng 140 kcal' }] },
  { id: 'tra-da', name: 'Trà đá', group: 'drink', art: 'glass ice', tint: '#d8a24a', base: [2, 0, 0, 0], range: [2, 2],
    order: 'Cho trà đá không đường.',
    tweaks: [{ say: 'Không đường' }] },
  { id: 'tra-xanh', name: 'Trà xanh, chè tươi', group: 'drink', art: 'cup leaves', base: [2, 0, 0, 0], range: [2, 2],
    order: 'Cho trà xanh không đường.',
    tweaks: [{ say: 'Không đường' }] },
  { id: 'tra-lai', name: 'Trà lài', group: 'drink', art: 'cup flower', base: [2, 0, 0, 0], range: [2, 2],
    order: 'Cho trà lài không đường.',
    tweaks: [{ say: 'Không đường' }] },
  { id: 'tra-sen', name: 'Trà sen', group: 'drink', art: 'cup lotus', tint: '#d9b24a', base: [2, 0, 0, 0], range: [2, 2],
    order: 'Cho trà sen không đường.',
    tweaks: [{ say: 'Không đường' }] },
  { id: 'tra-olong', name: 'Trà ô long', group: 'drink', art: 'cup leaves', tint: '#c98a3a', base: [2, 0, 0, 0], range: [2, 2],
    order: 'Cho trà ô long không đường.',
    tweaks: [{ say: 'Không đường' }] },
  { id: 'ca-phe-den', name: 'Cà phê đen đá', group: 'drink', art: 'glass ice', tint: '#4a2a1c', base: [5, 0, 0, 1], range: [5, 10],
    order: 'Cho đen đá không đường.',
    tweaks: [{ say: 'Không đường, không sữa' }, { say: 'Uống trước tập khoảng 45 phút; sau 15 giờ dễ mất ngủ' }] },
  { id: 'ca-phe-sua', name: 'Cà phê sữa đá, ít sữa', group: 'drink', art: 'glass', tint: '#b9804f', base: [180, 3, 6, 28], range: [95, 180],
    order: 'Cho cà phê sữa đá, nửa phần sữa đặc.',
    tweaks: [{ say: 'Nửa phần sữa đặc', part: 'halfMilk' }] },
  { id: 'nuoc-chanh', name: 'Nước chanh không đường', group: 'drink', art: 'glass lime', tint: '#eef2a0', base: [8, 0, 0, 0], range: [5, 10],
    order: 'Cho nước chanh không đường.',
    tweaks: [{ say: 'Mỗi thìa canh đường thêm khoảng 50 kcal' }] },
  { id: 'chanh-muoi', name: 'Chanh muối không đường', group: 'drink', art: 'glass lemon salt', tint: '#eef2a0', base: [8, 0, 0, 0], range: [5, 10],
    order: 'Cho chanh muối không đường, ít muối.',
    tweaks: [{ say: 'Khá mặn, hợp lúc ra nhiều mồ hôi' }] },
  { id: 'soda-chanh', name: 'Soda chanh không đường', group: 'drink', art: 'glass lemon lime', tint: '#d8f5c8', base: [8, 0, 0, 0], range: [5, 10],
    order: 'Cho soda chanh, không đường, không siro.',
    tweaks: [{ say: 'Không siro' }] },
  { id: 'tra-tac', name: 'Trà tắc ít đường', group: 'drink', art: 'glass orange', tint: '#e8a23a', base: [75, 0, 0, 0], range: [75, 75],
    order: 'Cho trà tắc, 30% đường.',
    tweaks: [{ say: 'Xin 30% đường hoặc không đường' }] },
  { id: 'tra-dao', name: 'Trà đào ít đường', group: 'drink', art: 'glass peach', tint: '#f29a4a', base: [80, 0, 0, 0], range: [80, 120],
    order: 'Cho trà đào ít đường, bớt siro đào.',
    tweaks: [{ say: 'Bớt siro, đừng uống nước ngâm đào' }] },
  { id: 'hoa-cuc', name: 'Trà hoa cúc', group: 'drink', art: 'cup daisy', tint: '#f2d35a', base: [19, 0, 0, 5], range: [19, 19],
    order: 'Cho trà hoa cúc, không đường phèn.',
    tweaks: [{ say: 'Không đường phèn, không mật ong' }] },
  { id: 'cuc-tao-do', name: 'Trà cúc táo đỏ', group: 'drink', art: 'cup daisy dates', tint: '#d9713a', base: [20, 0, 0, 5], range: [20, 20],
    order: 'Cho trà cúc táo đỏ, không đường phèn.',
    tweaks: [{ say: 'Không đường phèn' }] },
  { id: 'nuoc-sam', name: 'Nước sâm không đường', group: 'drink', art: 'glass herb', tint: '#7a4a2a', base: [30, 0, 0, 0], range: [24, 36],
    order: 'Cho nước sâm không đường.',
    tweaks: [{ say: 'Loại có đường khoảng 90–150 kcal một ly 300 ml' }] },
  { id: 'rau-ma', name: 'Rau má không đường', group: 'drink', art: 'glass greens', tint: '#5fb84f', base: [47, 1, 0, 11], range: [40, 47], unsure: true,
    order: 'Cho rau má nguyên chất, không đường, không sữa.',
    tweaks: [{ say: 'Không sữa đặc, không đậu xanh, không cốt dừa' }] },
  { id: 'nuoc-dua', name: 'Nước dừa tươi', group: 'drink', art: 'glass coconut', tint: '#eef7ee', base: [46, 1, 0, 11], range: [46, 63],
    order: 'Cho trái dừa tươi, đừng thêm đường.',
    tweaks: [{ say: 'Uống nước, bớt phần cơm dừa' }] },
  { id: 'ep-ca-chua', name: 'Nước ép cà chua (250 ml)', group: 'drink', art: 'glass tomato', tint: '#e5533f', base: [52, 2, 1, 8], range: [52, 52],
    order: 'Cho nước ép cà chua, không đường.',
    tweaks: [{ say: 'Không đường' }] },
  { id: 'chanh-day', name: 'Nước chanh dây ít đường', group: 'drink', art: 'glass', tint: '#f2b01e', base: [66, 0, 0, 16], range: [66, 67],
    order: 'Cho chanh dây ít đường.',
    tweaks: [{ say: 'Xin ít đường, tự thêm nếu quá chua' }] },
  { id: 'ep-dua-hau', name: 'Nước ép dưa hấu (250 ml)', group: 'drink', art: 'glass watermelon', tint: '#f2607a', base: [85, 2, 0, 19], range: [85, 85],
    order: 'Cho ép dưa hấu, không đường.',
    tweaks: [{ say: 'Không đường' }] },
  { id: 'nuoc-cam', name: 'Nước cam vắt (250 ml)', group: 'drink', art: 'glass orange', base: [112, 2, 0, 26], range: [58, 112],
    order: 'Cho cam vắt, không đường.',
    tweaks: [{ say: 'Không đường; ăn nguyên trái thì no hơn' }] },
  { id: 'sua-dau-nanh', name: 'Sữa đậu nành ít đường (250 ml)', group: 'drink', art: 'glass pea', tint: '#f6ecd0', base: [109, 4, 2, 18], range: [108, 109],
    order: 'Cho sữa đậu nành không đường hoặc ít đường.',
    tweaks: [{ say: 'Hỏi loại không đường; loại nấu sẵn thường đã ngọt' }] },
  { id: 'sua-tuoi', name: 'Sữa tươi không đường (180 ml)', group: 'drink', art: 'glass', tint: '#ffffff', base: [110, 5, 6, 9], range: [110, 110],
    order: 'Lấy hộp sữa tươi không đường.',
    tweaks: [{ say: 'Loại tách béo ít calo hơn' }] },
  { id: 'sinh-to-dau', name: 'Sinh tố dâu không sữa đặc', group: 'drink', art: 'glass strawberry', tint: '#f48fb1', base: [69, 0, 0, 0], range: [42, 150], unsure: true,
    order: 'Cho sinh tố dâu, không đường, không sữa đặc.',
    tweaks: [{ say: 'Không sữa đặc, không đường' }] },
  { id: 'americano', name: 'Americano', group: 'drink', art: 'cup', tint: '#4a2a1c', base: [5, 0, 0, 1], range: [2, 9],
    order: 'Cho americano, không đường, không siro.',
    tweaks: [{ say: 'Không đường, không siro' }] },
  // FNDDS "Coffee, Cappuccino", 240 g; "Coffee, Latte, nonfat", 300 g
  { id: 'cappuccino', name: 'Cappuccino không đường', group: 'drink', art: 'cup', tint: '#c99a6a', base: [65, 4, 2, 7], range: [46, 65],
    order: 'Cho cappuccino, không đường, không siro.',
    tweaks: [{ say: 'Sữa tách béo còn khoảng 50 kcal' }] },
  { id: 'latte', name: 'Latte sữa tách béo (300 ml)', group: 'drink', art: 'glass', tint: '#d9b48a', base: [90, 9, 0, 13], range: [90, 129],
    order: 'Cho latte sữa tách béo, không siro.',
    tweaks: [{ say: 'Sữa thường khoảng 130 kcal; siro thêm đường' }] },
]

// What looks like a safe pick and is not, with the way out.
export const TRAPS: { name: string; group: Group; from?: Cuisine; base: Macros; why: string; instead: string }[] = [
  { name: 'Cơm rang thập cẩm', group: 'rice', base: [623, 20, 22, 87], why: 'Nhiều dầu, ít đạm. Có quán lên tới hơn 1.000 kcal.', instead: 'Cơm gà luộc' },
  { name: 'Cơm gà xối mỡ', group: 'rice', base: [690, 32, 29, 74], why: 'Da chiên ngập mỡ, cơm cũng thường chiên.', instead: 'Cơm gà luộc, bỏ da' },
  { name: 'Cơm tấm sườn bì chả', group: 'rice', base: [760, 39, 30, 82], why: 'Đủ đạm nhưng kéo theo khoảng 30 g béo.', instead: 'Cơm tấm sườn nạc, không mỡ hành' },
  { name: 'Bún đậu mắm tôm', group: 'rice', base: [700, 48, 27, 66], why: 'Đậu rán, chả cốm và dồi đều nhiều mỡ.', instead: 'Đậu luộc, chân giò nạc, bỏ dồi' },
  { name: 'Xôi xéo', group: 'rice', base: [461, 10, 10, 84], why: 'Gần như chỉ có tinh bột và mỡ hành.', instead: 'Cháo gà hoặc bánh mì trứng' },
  // FNDDS per 100 g: 300 g, 200 g with 40 g dressing, 300 g, 350 g, 200 g, 200 g; gyudon: Yoshinoya America; ramen: Kura Sushi USA; butter chicken: nutrifytracker.com
  { name: 'Pad Thai', from: 'th', group: 'rice', base: [441, 21, 20, 45], why: 'Mì xào nhiều dầu, sốt me có đường, gần một nửa calo là chất béo.', instead: 'Miến trộn hải sản Thái' },
  { name: 'Cơm bò gyudon', from: 'jp', group: 'rice', base: [779, 25, 40, 77], why: 'Ba chỉ bò kho, khoảng 40 g béo mà chỉ có 25 g đạm.', instead: 'Cơm gà teriyaki, ít cơm' },
  { name: 'Ramen nước xương heo', from: 'jp', group: 'soup', base: [510, 18, 23, 58], why: 'Nước hầm xương béo, vài lát ba chỉ nên ít đạm.', instead: 'Udon tôm hoặc soba kèm ức gà' },
  { name: 'Gà sốt bơ Ấn (butter chicken)', from: 'in', group: 'protein', base: [470, 35, 31, 14], why: 'Sốt bơ và kem, chưa tính bánh naan.', instead: 'Gà tikka hoặc tandoori' },
  { name: 'Samosa (2 cái)', from: 'in', group: 'light', base: [620, 10, 35, 66], why: 'Bánh nhân khoai chiên ngập dầu.', instead: 'Súp đậu lăng' },
  { name: 'Salad Caesar', from: 'west', group: 'light', base: [371, 9, 30, 16], why: 'Riêng 40 g sốt đã khoảng 200 kcal.', instead: 'Salad ức gà, sốt để riêng' },
  { name: 'Mì Ý sốt kem', from: 'west', group: 'rice', base: [746, 20, 49, 54], why: 'Hơn một nửa calo đến từ kem và phô mai.', instead: 'Mì Ý bò bằm, sốt cà chua' },
  { name: 'Pizza phô mai (3 miếng)', from: 'west', group: 'rice', base: [804, 36, 31, 95], why: 'Nhiều bột và phô mai, 3 miếng đã hơn 800 kcal.', instead: 'Mì Ý hải sản sốt cà chua' },
  { name: 'Burger bò', from: 'west', group: 'rice', base: [576, 35, 29, 41], why: 'Thịt băm nhiều mỡ, chưa tính khoai chiên và nước ngọt.', instead: 'Sandwich ức gà' },
  { name: 'Gỏi ngó sen', group: 'protein', base: [615, 36, 34, 42], why: 'Gỏi trộn đường, đậu phộng và thịt ba chỉ, khoảng 34 g béo.', instead: 'Bò tái chanh, tôm hấp' },
  { name: 'Sinh tố bơ', group: 'drink', base: [196, 4, 16, 10], why: 'Bơ nhiều chất béo, quán còn thêm sữa đặc và đường.', instead: 'Sinh tố dâu không sữa đặc' },
  { name: 'Nước ép ổi (ly lớn)', group: 'drink', base: [346, 0, 0, 0], why: 'Nước ép vẫn nhiều đường, lại mất chất xơ.', instead: 'Ăn ổi nguyên trái' },
  { name: 'Trà sữa trân châu (cỡ M)', group: 'drink', base: [440, 5, 13, 76], why: 'Calo bằng một tô phở mà chỉ có 5 g đạm.', instead: 'Trà ô long không đường' },
  { name: 'Sữa tươi trân châu', group: 'drink', base: [425, 9, 0, 0], why: 'Trân châu nấu đường đen thêm nhiều đường, đủ topping còn cao hơn.', instead: 'Sữa tươi không đường' },
  { name: 'Nước mía', group: 'drink', base: [269, 0, 0, 0], why: 'Gần như toàn đường.', instead: 'Nước dừa hoặc trà đá' },
  { name: 'Cà phê trứng', group: 'drink', base: [229, 0, 0, 0], why: 'Lớp kem đánh từ lòng đỏ trứng và sữa đặc.', instead: 'Cà phê đen đá' },
]
