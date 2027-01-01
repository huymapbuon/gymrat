# Máy chủ đồng bộ

Giữ một nhật ký tập giống nhau trên điện thoại và máy tính. Tùy chọn: app không có nó vẫn chạy bình thường.

- Tài khoản mở bằng passkey (Face ID, vân tay). Mã đồng bộ trong Cài đặt dùng cho máy không có passkey đó.
- App gửi thay đổi sau mỗi lần ghi và hỏi máy chủ mỗi lần mở. Hai máy cùng sửa thì app gộp theo từng mục.
- 23:30 thứ Ba và thứ Sáu (giờ Việt Nam) giữ lại một bản sao lưu, tối đa 8 bản mỗi tài khoản.
- Dữ liệu nằm trong tài khoản Cloudflare của người cài, không mã hóa đầu cuối: người giữ tài khoản Cloudflare đó đọc được.
- Ảnh và video tự thêm không đồng bộ.
- Kết bạn: link mời dùng được 7 ngày, ai có link và tài khoản đều nhận được. Bạn bè thấy nhân vật, hạng, chuỗi tuần, số huy chương và 30 buổi tập gần nhất. Thẻ này do app soạn (`frontend/src/lib/friends.ts`), không có cân nặng, số đo, ghi chú hay bữa ăn.

Gồm một Worker và một Durable Object dùng SQLite, nằm trong gói miễn phí của Cloudflare.

## Cài lần đầu

1. Vào [Cloudflare](https://dash.cloudflare.com/), mở **Workers & Pages**, chọn **Create application**, rồi **GitHub**, chọn repo này.
2. Điền:
   - Tên Worker: `gymrat-dong-bo` (phải đúng tên này, trùng với `wrangler.jsonc`)
   - Build command: `npm ci`
   - Deploy command: `npx wrangler deploy`
   - Root directory: `cloudflare/dong-bo`
3. Bấm **Save and Deploy**. Xong thì mở `https://<địa chỉ Worker>/api/health`, thấy `{"ok":true}` là chạy.
4. Ghi địa chỉ Worker vào `VITE_SYNC_URL` trong `frontend/.env.production`, đẩy lên `main`. Mục Đồng bộ hiện ra trong app.

App chạy thêm ở địa chỉ khác thì vào Worker, **Settings**, **Variables**, thêm `ORIGINS` với các địa chỉ đó, cách nhau bằng dấu phẩy. Passkey gắn với từng địa chỉ, nên ở địa chỉ mới đăng nhập lần đầu bằng mã đồng bộ. Đổi repo sang tên người khác thì sửa `APP_ORIGINS` trong `src/index.js`.

## Chạy thử trên máy

```bash
npm ci
npm test
npx wrangler dev --var ORIGINS:http://localhost:5173
```
