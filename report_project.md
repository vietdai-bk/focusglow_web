# BÁO CÁO DỰ ÁN VÀ TRÌNH BÀY NỀN TẢNG FOCUSGLOW
**Hệ thống Tự động Phát hiện, Dự đoán Mất tập trung & Tái khôi phục Chú ý cho Người ADHD**
*(EEG Neurofeedback, Cognitive Training & Gamification Platform)*

---

## 📌 THÔNG TIN DỰ ÁN

* **Tên nền tảng**: FocusGlow (Nền tảng Rèn luyện Chú ý & Phản hồi Sinh học Thần kinh)
* **Lĩnh vực ứng dụng**: EdTech (Công nghệ Giáo dục) & MedTech (Công nghệ Y tế Thần kinh)
* **Đối tượng mục tiêu**: Học sinh, sinh viên, người làm việc trí óc và người mắc chứng **ADHD (Rối loạn giảm chú ý / Tăng động)**.
* **Mục tiêu cốt lõi**: **Phát hiện & Dự đoán sự mất tập trung ➔ Lôi kéo & Tái khôi phục chú ý qua Game & Vườn thú Dopamine**.

---

## 🎯 I. SỨ MỆNH VÀ MỤC TIÊU CỐT LÕI CỦA NỀN TẢNG

Nền tảng **FocusGlow** giải quyết triệt để bài toán mất tập trung, xao nhãng và trì hoãn bằng quy trình 2 giai đoạn khép kín tự động:

```mermaid
flowchart TD
    A["📡 Tín hiệu Điện não đồ (EEG Alpha / Beta / Theta)"] --> B["🔎 GIAI ĐOẠN 1: PHÁT HIỆN & DỰ ĐOÁN\n(Theta Spikes / Focus Score < 28)"]
    B --> C["⚡ KÍCH HOẠT CẢNH BÁO TẮT TẬP TRUNG"]
    C --> D["🎮 GIAI ĐOẠN 2: HỆ THỐNG GAME LÔI KÉO CHÚ Ý\n(10 Cognitive Games & 3D Pet Garden)"]
    D --> E["🏆 TÁI KHÔI PHỤC TRẠNG THÁI TẬP TRUNG SÂU\n(High Alpha & Beta Flow State)"]
```

---

### GIAI ĐOẠN 1: PHÁT HIỆN VÀ DỰ ĐOÁN TRẠNG THÁI MẤT TẬP TRUNG (DETECTION & PREDICTION)

1. **Phân tích Tín hiệu Sóng não Thời gian thực (Real-time EEG Spectrum)**:
   * **Sóng Theta (4–8 Hz)**: Gia tăng mạnh khi bộ não rơi vào trạng thái mơ màng, xao nhãng hoặc kiệt sức thần kinh.
   * **Sóng Beta (13–30 Hz)**: Giảm sụt khi khả năng tư duy và tập trung chủ động bị suy yếu.
   * **Sóng Alpha (8–12 Hz)**: Đo lường trạng thái tĩnh tâm, thư giãn và cân bằng cảm xúc.

2. **Thuật toán Tính toán Chỉ số Tập trung (Focus Score 0 - 100)**:
   * Thuật toán liên tục tính toán phản hồi sinh học thời gian thực. Khi **Focus Score giảm xuống dưới 28 điểm**, hệ thống tự động gắn nhãn trạng thái **Distracted (Mất tập trung hoàn toàn)**.

3. **Dự đoán Nguy cơ Xao nhãng Thần kinh (Prediction Model)**:
   * Dựa trên tần suất dao động ngẫu nhiên và biên độ gia tăng đột biến của dải sóng Theta (Theta Spikes), hệ thống đưa ra dự đoán nguy cơ người dùng sắp mất khả năng duy trì sự chú ý, từ đó phát tín hiệu can thiệp sớm.

---

### GIAI ĐOẠN 2: LÔI KÉO VÀ TÁI KHÔI PHỤC SỰ TẬP TRUNG (RE-ENGAGEMENT & COGNITIVE RECOVERY)

Ngay khi phát hiện xao nhãng, FocusGlow kích hoạt ngay lập tức cơ chế **Lôi kéo sự chú ý (Attention Re-engagement)** để đưa người dùng quay lại trạng thái học tập/làm việc:

1. **Hệ thống 10 Trò chơi Trí não Nhận thức (10 Cognitive Games)**:
   * **Rèn luyện Phản xạ & Lọc Xao Nhãng**: 
     * *Go / No-Go*: Rèn luyện kiềm chế bốc đồng (Nhấp nhanh khi XANH, dừng lại khi ĐỎ).
     * *Color Match*: Xử lý xung đột Stroop Effect (Phân biệt màu chữ và tên màu).
     * *Reaction Test*: Đo tốc độ phản xạ thần kinh tính bằng miligiây (ms).
   * **Thử thách Trí nhớ & Lô-gíc**:
     * *Memory Cards*: Ghép cặp thẻ nhớ 3x4 (12 thẻ bài).
     * *Sequence Memory*: Nhớ chuỗi đèn sáng tăng dần (Simon Says).
     * *Pattern Completion*: Suy luận quy luật lô-gíc điền đáp án.
     * *Math Rush*: Tính nhẩm nhanh 30 giây rực lửa kèm chuỗi streak nhân điểm.
   * **Tương tác Arcade Thư giãn**:
     * *Catch the Object*: Hứng táo và sao vàng bằng chuột/cảm ứng/phím A-D.
     * *Balloon Pop*: Bóp bóng giải trí tích điểm.
   * *Cơ chế lôi kéo*: Game thiết kế nhịp độ nhanh (20 - 30s/lượt) hỗ trợ phím tắt nhạy (`Phím 1-4`, `A/D`), tạo cảm giác chơi game giải trí nhưng thực chất ép bộ não phải bật lại phản xạ tập trung cao độ.

2. **Vòng lặp Thưởng Dopamine & Vườn Thú 3D Isometric (Gamified Dopamine Loop)**:
   * Ngay khi vượt qua các thử thách game hoặc kéo chỉ số tập trung tăng trở lại, hệ thống thưởng ngay điểm **Focus Points**.
   - Điểm này dùng để giải cứu và nuôi dưỡng **6 linh vật thú cưng 3D Isometric** (*Mèo Mây, Thỏ Sao, Cáo Lửa, Gấu Bắc, Chim Thiên, Rồng Xanh*).
   - *Tâm lý học ADHD*: Chuyển hóa áp lực "bắt buộc phải tập trung" thành trải nghiệm hào hứng "tập trung để tích điểm nuôi thú cưng".

---

## 🛠️ II. KIẾN TRÚC CÔNG NGHỆ VÀ HẠ TẦNG DỰ ÁN

| Thành phần | Công nghệ sử dụng | Mô tả & Vai trò |
| :--- | :--- | :--- |
| **Frontend Core** | React 18, Vite, TypeScript | Đảm bảo tốc độ phản hồi tính bằng ms, giao diện mượt mà, định kiểu dữ liệu chặt chẽ. |
| **Styling & Animation**| TailwindCSS, Motion (Framer) | Thiết kế giao diện vuông vức Sharp UI, hiệu ứng chuyển cảnh mềm mại, hỗ trợ truy cập ADHD. |
| **Database & Auth** | Supabase (PostgreSQL), Auth | Quản lý tài khoản, mã hóa mật khẩu, phân quyền theo hàng (RLS), đồng bộ dữ liệu thời gian thực. |
| **Backend Express** | Node.js Express Server | Phục vụ API điều phối quản trị (`/api/admin/*`), theo dõi chỉ số hạ tầng máy chủ. |
| **Icons & Assets** | Lucide React, Dynamic SVG | Biểu tượng trực quan, đồ họa 3D Isometric cho Vườn thú thần kỳ. |
| **Deployment** | Vercel Serverless Ready | Hỗ trợ triển khai CI/CD tự động lên đám mây Vercel. |

---

## 🎨 III. THIẾT KẾ TRẢI NGHIỆM ĐẶC BIỆT CHO NGUỜI ADHD

1. **Phong cách Sharp UI (Vuông Vức High-Contrast)**:
   * Loại bỏ các góc bo tròn rườm rà, sử dụng các đường viền vuông chữ nhật `border-2` rõ ràng giúp mắt người dùng dễ định vị không gian.
2. **Chế Độ Tối Giản ADHD (ADHD Focus Mode Toggle)**:
   * Tích hợp nút bật/tắt `🎯 Chế độ ADHD` ngay trên thanh Topbar giúp thu gọn các yếu tố xao nhãng, đưa người dùng thẳng vào bài tập trọng tâm.
3. **Phân Loại Màu Trạng Thái Tâm Lý Nhẹ Nhàng**:
   * *Deep Focus*: Tím thạch anh dịu nhẹ.
   * *Focusing*: Xanh ngọc lục bảo tươi mát.
   * *Distracted*: Hồng sương dịu mát (tránh dùng màu đỏ chói gây áp lực tinh thần).
4. **Phím Tắt Thao Tác Tốc Độ High-Speed**:
   * Hỗ trợ đầy đủ phím số `1`, `2`, `3`, `4`, các phím điều hướng `A`, `D`, `←`, `→` giúp người ADHD không bị đứt gãy mạch tư duy khi chơi game.

---

## 🛡️ IV. CỔNG QUẢN TRỊ VIÊN HỆ THỐNG (ADMIN PORTAL)

* **Giám sát Máy chủ Real-time**: Mô phỏng CPU load, RAM usage, Latency và tổng số học viên đang hoạt động.
* **Quản lý Học viên**: Cấp tài khoản mới, xem chi tiết tiến trình, cấp lại mật khẩu và xóa tài khoản.
* **Đồng bộ Bảo trì Tức thì (Maintenance Mode)**: Tự động phát sự kiện đồng bộ toàn hệ thống khóa quyền truy cập người dùng khi nâng cấp.
* **Sự kiện Nhân đôi Dopamine**: Nhân 2 tốc độ thưởng điểm toàn hệ thống để kích thích tinh thần rèn luyện.
* **Nhật ký Audit Logs**: Ghi chép lịch sử mọi thao tác điều hành của Admin.

---

## 🏆 V. KẾT LUẬN

Nền tảng **FocusGlow** giải quyết trọn vẹn bài toán mất tập trung ở người ADHD nhờ quy trình 2 bước vững chắc: **"Phát hiện & Dự đoán xao nhãng từ sớm ➔ Lôi kéo và Tái khôi phục sự chú ý thông qua Hệ thống Game & Vườn thú Dopamine"**. Đây là giải pháp kết hợp hoàn hảo giữa Khoa học thần kinh, Công nghệ phần mềm và Tâm lý học ứng dụng.
