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
