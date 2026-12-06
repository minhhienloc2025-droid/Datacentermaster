# Hướng Dẫn Triển Khai & Vận Hành Game Tại Triển Lãm
**Tên game:** Cân Bằng Tủ Rack 3D (*Data Center Master*)  
**Chế độ hoạt động:** Offline 100% (Không cần kết nối Internet)

---

## 1. Cách Khởi Chạy & Thoát Chế Độ Kiosk Toàn Màn Hình

1. **Chạy tại gian hàng triển lãm (Khóa Kiosk Toàn màn hình):**
   - Nhấp đúp vào file **`DataCenterMaster_Kiosk.exe`** (hoặc `Launch_Kiosk.bat`).
   - Hệ thống tự động mở chế độ Kiosk khóa toàn màn hình, chặn cử chỉ vuốt lùi trang, chặn phóng to/thu nhỏ 2 ngón và menu chuột phải.
   - **Cách thoát chế độ Kiosk (dành cho kỹ thuật viên):** Cắm bàn phím và nhấn **`Alt + F4`**.
2. **Chạy thử nghiệm trên máy tính văn phòng (Chế độ cửa sổ thường):**
   - Mở trực tiếp file [`src/index.html`](file:///d:/1.WORK/VDCIM/3.GAME-VDCIM/src/index.html) bằng Microsoft Edge hoặc Google Chrome.

---

## 2. Cách Mở Bảng Quản Trị Ẩn (Staff Admin Panel)

Tại màn hình bất kỳ (hoặc trong lúc chơi), nhân viên gian hàng **chạm liên tiếp 5 lần nhanh** vào cụm **Logo VDCIM INFRASTRUCTURE** ở góc trên bên trái màn hình để mở bảng điều khiển:
- **Chế độ Công suất mục tiêu:**
  - *Triển lãm 5–120 kW (Mặc định):* Giữ đủ 6 mốc `5, 10, 30, 50, 100, 120 kW`. Ở mốc `≥ 50 kW`, tủ tự bật chế độ *AI Liquid Cluster* để khách chơi có thể đạt trọn vẹn `10/10` điểm.
  - *Chuẩn Half-Rack 22U thực tế:* Random các mốc `5, 10, 15, 20, 28, 35 kW` với công suất danh định gốc.
- **Khóa cố định 1 mức kW:** Nhập số kW (ví dụ `30`) nếu muốn tổ chức minigame thi đấu công bằng giữa nhiều người chơi liên tiếp; nhập `0` để Random tự động.
- **Đối soát & Xuất báo cáo:** Xem danh sách mã quà tặng (`VDCIM-0001`...), tổng lượt chơi trong ngày và bấm **Xuất CSV đối soát** ra USB.

---

## 3. Thao Tác Trong Game & Quy Định Trao Quà

- **Lắp thiết bị 3D vào tủ 22U:** Kéo thiết bị từ Kho bên phải thả trực tiếp vào khe U trên mô hình Tủ Rack 3D bên trái **HOẶC** chạm nút **`+ LẮP`** trên thẻ thiết bị để gắn nhanh vào khe trống.
- **Xoay & Quan sát Tủ 3D:** Kéo ngang trên vùng nền quanh tủ 3D hoặc chọn nút góc nhìn (`3D Nghiêng` / `Chính diện` / `Góc Sâu 3D`).
- **Gỡ thiết bị lắp nhầm:** Chạm 1 lần trực tiếp vào khối thiết bị 3D trong tủ để rút máy khỏi thanh rail.
- **Tối ưu điểm tuyệt đối 10/10:** Kết hợp lấp đầy công suất tiệm cận mức yêu cầu (`6.0 điểm`) + dùng thanh dưới cùng (`+ Blanking 1U / 2U`) bịt kín toàn bộ `22U` (`4.0 điểm`).
- **Giữ màn hình trao quà:** Màn hình kết quả tự động quay về màn hình chờ sau `15 giây`. Nếu cần giữ lâu hơn để đối chiếu mã quà, bấm nút **`Giữ màn hình đối chiếu`**.
