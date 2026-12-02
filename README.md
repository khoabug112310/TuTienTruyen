# Võ Luyện Đỉnh Phong: Tự Do Càn Khôn (2D Sandbox Tu Tiên)

Bản Demo chơi được ngay trên PC (và sẵn sàng đóng gói sang Desktop / Mobile màn hình ngang), lấy bối cảnh **Võ Luyện Đỉnh Phong** (*Đại Hán Vương Triều — Thanh Sơn Thôn — Lăng Tiêu Các — Bất Dạ Thành — Hắc Phong Cốc — Bí Cảnh Hậu Sơn*).

## Điểm Nổi Bật Của Bản Demo

1. **4 Hướng Khởi Đầu Tự Do (Không Ép Tuyến Chính):**
   - **Dân Thường Thanh Sơn:** Khai thác gỗ, hái thuốc, buôn bán, tự lực cải mệnh.
   - **Đệ Tử Thí Luyện (Hướng Main):** Khởi đầu tại Lăng Tiêu Các, chạm trán Mộng Vô Nhai, Tô Nhan và kỳ ngộ *Vô Tự Hắc Thư*.
   - **Hành Thương Bất Dạ Thành:** Chơi như một NPC/thương nhân chuyên nghiệp, mở sạp tự định giá.
   - **Tán Tu Lập Phái:** Khai sơn lập tông môn riêng, xây công trình, chiêu mộ đệ tử.
   *(Nếu bạn không chọn hướng Main, NPC Dương Khai vẫn tồn tại và tự tu luyện độc lập trong Lăng Tiêu Các!)*

2. **Chế Tác Vật Lý & Ngũ Hành Không Công Thức Cứng:**
   - Trong **Lò Luyện Vật Lý**, không có công thức cố định nào. Mọi vật liệu đều có trọng lượng, độ cứng, độ dẫn khí, mật độ linh khí, độ tinh khiết, độc tính, nhiệt điểm và tỷ trọng Ngũ Hành + Âm/Dương.
   - Người chơi tự phối 1–4 vật liệu, điều chỉnh **Nhiệt độ (`150–1950°C`)**, **Áp suất (`10–100%`)** và **Thời gian** để rèn binh khí, luyện linh đan/độc đan, khắc phù chú hoặc dựng công trình tông môn.

3. **Kinh Doanh Cung-Cầu & Bày Sạp Tự Động:**
   - 5 vùng có kho hàng thực và giá cả biến động theo độ khan hiếm.
   - Có giới hạn trọng lượng mang vác theo cảnh giới. Có thể bày sạp đặt giá tùy ý để NPC đi ngang đánh giá và tự động mua.

4. **Chiến Đấu 2D + Bí Cảnh Farm Ải:**
   - Hỗ trợ di chuyển, lướt né, 4 võ kỹ, chế độ **Auto-Combat (`Q`)**, và 5 **Bí Cảnh / Farm Ải** nhiều đợt quái + Boss.

## Cách Chạy Trên Máy (PC)

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173` (khuyến nghị toàn màn hình ngang `16:9`).

### Phím Tắt & Chuột Trên PC
- `W A S D` / Mũi tên (hoặc `Chuột phải`): Di chuyển
- `Chuột trái` vào **NPC / Tài nguyên**: Tự đi tới nói chuyện hoặc thu hoạch
- `Chuột trái` vào **Quái**: Khóa mục tiêu & áp sát đánh combo 3 đòn
- `Chuột trái` khoảng trống / `J`: Chém kiếm theo hướng trỏ
- `Space`: Lướt né (tàn ảnh miễn thương ngắn)
- `1 2 3 4`: Thi triển Võ Kỹ
- `E`: Thu thập tài nguyên / Nói chuyện NPC gần nhất
- `F`: Tọa thiền hấp thụ linh khí
- `B`: Đột phá cảnh giới
- `Q`: Bật / tắt Auto-Combat
- Nút **📱 Phím Ảo** trên góc phải HUD: Bật thử Joystick & nút bấm cảm ứng Mobile ngay trên PC.

## Kiểm Thử & Build

```bash
npm test
npm run build
```

## Lộ Trình Đóng Gói Thành App PC & Mobile Sau Này
- **Desktop App (Windows `.exe`):** Bọc thư mục `dist/` sau `npm run build` bằng **Electron** hoặc **Tauri**.
- **Mobile App (Android `.apk`/`.aab` & iOS):** Cài `@capacitor/core`, `@capacitor/android`, khóa `screenOrientation: "landscape"` để đóng gói thẳng thành App Mobile với lớp điều khiển cảm ứng đã tích hợp sẵn.
