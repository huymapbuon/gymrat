// The gymrat build (VITE_LOCAL=1, frontend/.env.production): static files only, no openGym server.
// Nobody signs in, each profile lives in its own browser, and it moves by backup file. Tests and
// upstream builds run without the flag, so upstream's own behaviour stays as it was.
import { getLang } from './i18n-core.ts'

export const LOCAL = import.meta.env?.VITE_LOCAL === '1'

/** What /api/config would have said. */
export const LOCAL_CONFIG = { allow_guest: true, default_lang: 'vi' }

// Strings only this fork has. Kept out of locales/, where a key has to exist in all 29 packs.
const VI = {
  'Move to another device': 'Chuyển sang thiết bị khác',
  'Sends one file with all your data. AirDrop it or send it to yourself.': 'Gửi một file chứa toàn bộ dữ liệu. AirDrop hoặc tự gửi cho mình.',
  'Bring data from your old device': 'Nhận dữ liệu từ thiết bị cũ',
  'Pick that file here. It replaces what is on this device.': 'Chọn file đó tại đây. Dữ liệu đang có trên máy này sẽ bị thay thế.',
  'All data stays on this device': 'Mọi dữ liệu nằm trên thiết bị này',
  'No account, no server. Clearing browser data deletes it, so back up now and then.': 'Không tài khoản, không máy chủ. Xóa dữ liệu trình duyệt là mất, nên thỉnh thoảng hãy sao lưu.',
  'Making your PDF…': 'Đang tạo PDF…',
  'Your PDF is ready': 'PDF đã sẵn sàng',
  '{0} pages': '{0} trang',
  'Share or save': 'Chia sẻ hoặc lưu',
  'Could not make the PDF.': 'Không tạo được PDF.',
  'Close': 'Đóng',
  'Gym rank': 'Hạng gym',
  'Average of your best {0} lifts': 'Trung bình {0} bài mạnh nhất của bạn',
  'Chest': 'Ngực',
  'Back': 'Lưng xô',
  'Shoulders': 'Vai',
  'Biceps': 'Tay trước',
  'Triceps': 'Tay sau',
  'Quads': 'Đùi trước',
  'Hamstrings': 'Đùi sau',
  'Hamstrings & glutes': 'Đùi sau, mông',
  'Glutes': 'Mông',
  'Calves': 'Bắp chân',
  'Abs': 'Bụng',
  'By muscle': 'Theo nhóm cơ',
  'By lift': 'Theo bài tập',
  'Not ranked': 'Chưa có hạng',
  'From your best lift: {0}': 'Tính theo bài mạnh nhất: {0}',
  '{0} from {1}': 'Lên {0} khi 1RM đạt {1}',
  'Rank up!': 'Lên hạng!',
  'Continue': 'Tiếp tục',
  'Needs {0} readings for a line.': 'Cần ít nhất {0} lần đo để vẽ đường.',
  'No readings in this period.': 'Kỳ này chưa đo lần nào.',
  'Low': 'Thấp',
  'On target': 'Vừa',
  'High': 'Cao',
  'sets/week': 'set/tuần',
  'Trained least: {0} (under {1} sets a week).': 'Tập ít nhất: {0} (dưới {1} set mỗi tuần).',
  'Every muscle group got at least {0} sets a week.': 'Nhóm cơ nào cũng được ít nhất {0} set mỗi tuần.',
  'Body weight went up {0}.': 'Cân nặng tăng {0}.',
  'Body weight went down {0}.': 'Cân nặng giảm {0}.',
  '{0} gained the most: 1RM up {1}.': '{0} lên nhiều nhất: 1RM tăng {1}.',
  '{0} changed the most: 1RM down {1}.': '{0} thay đổi nhiều nhất: 1RM giảm {1}.',
  '{0} on the period before': '{0} so với kỳ trước',
  'Workouts a week': 'Số buổi mỗi tuần',
  '{0} each': '{0} mỗi buổi',
  'Total lifted': 'Tổng khối lượng tạ',
  'Body over time': 'Cơ thể theo thời gian',
  'Strength over time (estimated 1RM)': 'Sức mạnh theo thời gian (1RM ước tính)',
  'Training per muscle group': 'Số set mỗi tuần theo nhóm cơ',
  'Remarks': 'Nhận xét',
  'One page: weight, waist, strength and sets per muscle group.': 'Một trang: cân nặng, vòng eo, sức mạnh và số set từng nhóm cơ.',
  'Add the log of every workout': 'Kèm nhật ký từng buổi',
  'Rank table': 'Bảng hạng',
  'Log a weigh-in and one main lift (bench, squat, deadlift…) to get your rank.': 'Ghi cân nặng và một bài chính (bench, squat, deadlift…) để có hạng.',
  'Lift': 'Bài tập',
  'Body weight': 'Cân nặng',
  'Weight lifted': 'Mức tạ',
  'Reps': 'Số rep',
  'You would be': 'Hạng của bạn sẽ là',
  'Estimated 1RM: {0}': '1RM ước tính: {0}',
  'From (1RM)': 'Từ mức (1RM)',
  'each': 'mỗi bên',
  'For fun: tiers are cut from published strength standards, by body weight, sex and age.': 'Cho vui thôi: các hạng chia theo bảng chuẩn sức mạnh công khai, tính theo cân nặng, giới tính và tuổi.',
}

/** A fork-only string in Vietnamese, English for every other language. */
export const tl = (s, ...args) => ((getLang() === 'vi' && VI[s]) || s).replace(/\{(\d)\}/g, (_, i) => args[i])
