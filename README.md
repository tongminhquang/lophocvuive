# Lớp Cây Đa – Lớp học tiếng Anh online

Web app tĩnh (HTML/JS thuần, không cần build) + Firebase (đăng nhập, bảng xếp hạng, phòng học chung có chat).
Chưa cấu hình Firebase thì app vẫn chạy ở chế độ học một mình như trước.

## 1. Tạo Firebase (một lần)
1. console.firebase.google.com → Add project.
2. **Authentication** → Get started → bật **Email/Password** và **Google**.
3. **Firestore Database** → Create database (chọn gần Việt Nam, ví dụ asia-southeast1) → vào tab **Rules**, dán toàn bộ nội dung file `firestore.rules` → Publish.
4. Project settings → Your apps → thêm **Web app** → copy đoạn `firebaseConfig`.
5. Mở `firebase-config.js`, thay các giá trị YOUR_... bằng cấu hình vừa copy.

## 2. GitHub và Vercel
1. Đẩy toàn bộ thư mục này lên một repository GitHub.
2. Vercel → Add New → Project → chọn repo → Framework Preset **Other** → Deploy.
3. Firebase → Authentication → Settings → **Authorized domains** → thêm tên miền `xxx.vercel.app` (bắt buộc để đăng nhập hoạt động).

Mỗi lần bạn commit lên GitHub, Vercel tự cập nhật bản chạy.

## 3. Cách hoạt động
- `users/{uid}`: tên, XP, điểm kiểm tra, tiến độ. Bảng xếp hạng lấy top 20 theo XP.
- `rooms/lop1..lop5`: mỗi phòng tối đa 6 người, `members` (ai đang trong lớp, làm mới mỗi 20 giây) và `msgs` (chat).
- XP chỉ tính khi hoàn thành bài **lần đầu**.

## 4. Giới hạn hiện tại (cần biết)
- **Chưa có voice.** Giai đoạn tiếp theo (WebRTC cho phòng nhỏ).
- **Chống gian lận mức cơ bản:** quy tắc Firestore giới hạn XP tăng tối đa 60 mỗi lần và cách nhau 15 giây, nhưng người rành kỹ thuật vẫn có thể gửi điểm giả. Muốn chặt hẳn phải tính điểm bằng Cloud Functions (cần gói Blaze).
- **Chưa có kiểm duyệt chat** (khóa, báo cáo, lọc từ). Cần làm trước khi mở công khai, nhất là nếu có người dưới 18 tuổi.
- Tin nhắn lưu mãi trong Firestore; có thể bật chính sách TTL để tự xóa tin cũ.
- Cô Lily vẫn là kịch bản có sẵn; khi vào phòng online, các bạn mô phỏng được thay bằng người thật.
