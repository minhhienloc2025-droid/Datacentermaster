# TÀI LIỆU BÀN GIAO DỰ ÁN (PROJECT HANDOFF)
**Tên dự án:** Cân Bằng Tủ Rack 3D — *Data Center Master*  
**Đơn vị:** VDCIM — Triển lãm Quốc phòng Quốc tế Việt Nam (*Vietnam International Defence Expo 2026*)  
**Nền tảng hỗ trợ:** Web Online (GitHub Pages / Mọi trình duyệt hiện đại) & Kiosk Cảm Ứng Offline Windows (`.exe`)  
**Repository GitHub:** https://github.com/minhhienloc2025-droid/Datacentermaster  
**Link chơi trực tuyến qua Internet:** https://minhhienloc2025-droid.github.io/Datacentermaster/

---

## 1. Tổng Quan Sản Phẩm & Luồng Nghiệp Vụ

Game mô phỏng trực quan công việc tối ưu hạ tầng của kỹ sư vận hành Trung tâm Dữ liệu (DCIM) trên tủ Rack chuẩn **22U** trong thời gian **45 giây/lượt**:

1. **Màn hình Sign In (Attract Screen):**
   - Hiển thị poster chính thức *Data Center Master* kết hợp mô hình **Tủ Rack 3D Ghi tối – Blue** xoay chuyển động kèm hiệu ứng **bóng nước làm mát màu Blue** bên tay phải.
   - Khách tham quan chạm nút **`Sign In >`** để bắt đầu.
2. **Bước Đăng Ký Người Chơi:**
   - Nhập **Họ và tên** và **Số điện thoại** (hỗ trợ cả bàn phím vật lý lẫn **Bàn phím cảm ứng** tích hợp sẵn trên màn hình Kiosk).
3. **Pop-up Nhiệm Vụ Trung Tâm:**
   - Hiển thị cỡ lớn chính giữa màn hình: **`CÔNG SUẤT TỦ RACK CỦA BẠN LÀ XXX kW`**. Đồng hồ 45 giây chỉ bắt đầu đếm khi người chơi bấm **`BẮT ĐẦU TÍNH GIỜ`**.
4. **Màn hình Gameplay 3D (45 giây):**
   - **Khung trái (40%):** Tủ Rack 22U 3D tương tác thời gian thực; góc trên trái hiển thị nổi bật **`CÔNG SUẤT CẦN BỔ SUNG: XX.X kW`** (font *Sarabun Bold* màu đỏ). Chạm vào thiết bị 3D trong tủ để rút máy ra ngay.
   - **Khung phải (60%):** Thư viện **61 mã thiết bị** (50 thiết bị gốc + mở rộng trọn dải Switch/Chassis **Arista 1U–4U** công suất nhỏ `0.1–1.1 kW`), sắp xếp theo tên hãng **A → Z từ trên xuống**. Hỗ trợ cả **Kéo – Thả vào khe U 3D** lẫn nút chạm nhanh **`+ LẮP`**.
   - **Công thức điểm (Thang 10.0):**
     $$\text{Tổng điểm} = 6 \times \frac{P_{\text{đạt}}}{P_{\text{mục tiêu}}} + 4 \times \frac{U_{\text{lấp kín}}}{22} \quad (\text{Điều kiện: } 0 < P_{\text{đạt}} \le P_{\text{mục tiêu}})$$
5. **Bảng Tổng Sắp & Mã Nhận Quà:**
   - Khi bấm *Hoàn thành* hoặc hết 45 giây, game chuyển thẳng sang **Bảng tổng sắp** (ưu tiên **Điểm cao nhất** $\rightarrow$ **Thời gian hoàn thành nhanh nhất**), thống kê tự động **Số lần chơi** theo số điện thoại và cấp mã đối soát quà (`VDCIM-0001`...).

---

## 2. Cấu Trúc Thư Mục Bàn Giao

```text
3.GAME-VDCIM/
├── index.html                        # Điểm vào gốc cho GitHub Pages (tự điều hướng vào src/index.html)
├── .nojekyll                         # Cấu hình tăng tốc tĩnh cho GitHub Pages
├── DataCenterMaster_Kiosk.exe        # Trình chạy khóa toàn màn hình Kiosk trên Windows (Offline 100%)
├── Launch_Kiosk.bat                  # Script dự phòng mở chế độ Kiosk
├── HANDOFF.md                        # Tài liệu bàn giao kỹ thuật & vận hành (file này)
├── HUONG_DAN_VAN_HANH_KIOSK.md       # Sổ tay nhanh cho nhân viên trực quầy triển lãm
├── dist/
│   ├── GAME-Datacentermaster.xlsx    # File Excel mẫu chuẩn cấu trúc lưu trữ người chơi
│   └── Datacentermaster_Kiosk_Release.zip  # Bản đóng gói hoàn chỉnh để chép USB / triển khai Kiosk
├── google-drive-sync/
│   └── Code.gs                       # Google Apps Script tự động tạo & ghi file GAME-Datacentermaster trên Google Drive
└── src/
    ├── index.html                    # Giao diện chính của ứng dụng
    ├── vendor/three.min.js           # Thư viện đồ họa 3D Three.js bản Offline cục bộ
    ├── assets/
    │   ├── brand/                    # Viettel_logo.png (nguyên bản) & signin_bg.jpg
    │   └── fonts/                    # 18 file font Sarabun (.woff2) tiếng Việt chạy Offline
    ├── css/
    │   ├── fonts.css                 # Khai báo @font-face Sarabun cục bộ
    │   ├── tokens.css                # Hệ thống Design Tokens 3 tầng (màu Sign-In, cỡ chữ, khoảng cách)
    │   └── app.css                   # Bố cục Header 5 cụm, Thư viện 3 cột, Modal & Kiosk lock
    └── js/
        ├── config.js                 # Cấu hình mặc định (45s, mốc kW, URL đồng bộ Google Drive)
        ├── main.js                   # Khởi tạo ứng dụng & khóa cử chỉ Kiosk
        ├── data/catalog50.js         # Danh mục thiết bị sắp xếp A–Z + công thức mật độ AI Cluster
        ├── core/
        │   ├── state.js              # Quản lý trạng thái màn hình
        │   ├── storage.js            # Lưu trữ cục bộ, đếm Số lần chơi & xuất CSV chuẩn Excel
        │   ├── cloudSync.js          # Đồng bộ thời gian thực lên Google Drive (GAME-Datacentermaster)
        │   ├── rackEngine.js         # Logic 22 khe U, tự dồn khe thông minh & chấm điểm
        │   └── timer.js              # Bộ đếm 45s chính xác 0.1s & tự động reset 15s
        ├── three/
        │   ├── device3DFactory.js    # Dựng mô hình 3D & mặt trước riêng cho từng hãng thiết bị
        │   └── rack3dScene.js        # Sân khấu 3D Tủ Rack Ghi tối - Blue & bóng nước Blue
        ├── ui/
        │   ├── dragDrop3D.js         # Kéo-thả cảm ứng Pointer Events kết hợp Raycasting 3D
        │   ├── uiController.js       # Điều phối toàn bộ UI, Đăng ký, Pop-up Mục tiêu & Bảng tổng sắp
        │   ├── fxCanvas.js           # Hiệu ứng pháo hoa ăn mừng 60fps
        │   └── adminModal.js         # Bảng Quản trị ẩn (chạm 5 lần vào logo)
        └── audio/
            └── soundEngine.js        # Tổng hợp âm thanh Web Audio API không cần file MP3 ngoài
```

---

## 3. Hướng Dẫn Kết Nối Tự Động Vào File `GAME-Datacentermaster` Trên Google Drive

Để mọi lượt chơi từ cả **đường link Internet (GitHub Pages)** lẫn **máy Kiosk có mạng** đều tự động ghi danh sách `(Số thứ tự BXH, Tên người chơi, Số điện thoại, Số lần chơi)` vào file **`GAME-Datacentermaster`** trên Google Drive cá nhân của bạn:

1. Truy cập [https://script.google.com](https://script.google.com) bằng tài khoản Google của bạn $\rightarrow$ Bấm **Dự án mới (New Project)**.
2. Mở file [`google-drive-sync/Code.gs`](file:///d:/1.WORK/VDCIM/3.GAME-VDCIM/google-drive-sync/Code.gs), copy toàn bộ nội dung dán vào trình soạn thảo và bấm **Lưu**.
3. Bấm nút **Triển khai (Deploy)** góc trên phải $\rightarrow$ **Tùy chọn triển khai mới (New deployment)**:
   - Chọn biểu tượng bánh răng $\rightarrow$ **Ứng dụng web (Web app)**.
   - *Thực thi dưới dạng (Execute as):* **Tôi (Me)**.
   - *Ai có quyền truy cập (Who has access):* **Bất kỳ ai (Anyone)**.
   - Bấm **Triển khai**, cấp quyền Drive/Sheets và copy đường dẫn **`URL ứng dụng web`** (`https://script.google.com/macros/s/.../exec`).
4. Dán URL này vào:
   - **Cách 1 (Vĩnh viễn cho cả bản Online GitHub Pages):** Dán vào biến `googleDriveWebhookUrl` trong file [`src/js/config.js`](file:///d:/1.WORK/VDCIM/3.GAME-VDCIM/src/js/config.js#L41) rồi push lên GitHub.
   - **Cách 2 (Cấu hình nhanh trên máy Kiosk):** Mở game $\rightarrow$ Chạm 5 lần vào logo Viettel (hoặc góc phải trên màn hình Sign In) $\rightarrow$ Dán vào ô **Google Drive Auto-Sync URL** $\rightarrow$ Bấm **Lưu cấu hình**.
5. Ngay ở lượt chơi đầu tiên, Script sẽ tự động tạo file **`GAME-Datacentermaster`** ngay trong Google Drive của bạn gồm 2 sheet:
   - **`Bang_Xep_Hang`:** Tự động gộp theo SĐT, tính tổng **Số lần chơi**, sắp xếp lại **Số thứ tự bảng xếp hạng (`#1, #2...`)** theo Điểm cao nhất & Thời gian nhanh nhất.
   - **`Lich_Su_Chi_Tiet`:** Lưu vết chi tiết mọi lượt chơi.
   - *(Ngoài ra, tại Kiosk Offline không có mạng, nhân viên có thể mở Menu Admin bấm **Tải file GAME-Datacentermaster.csv** bất kỳ lúc nào).*

---

## 4. Hướng Dẫn Triển Khai & Bảo Trì

- **Mở bảng Admin ẩn:** Chạm nhanh **5 lần liên tiếp** vào cụm logo góc trên trái (khi đang trong màn chơi) hoặc vùng logo *Vietnam International Defence Expo 2026* góc trên phải (khi ở màn hình Sign In).
- **Thêm/Sửa thiết bị mới:** Chỉnh sửa mảng `window.DCM.CATALOG_50` trong [`src/js/data/catalog50.js`](file:///d:/1.WORK/VDCIM/3.GAME-VDCIM/src/js/data/catalog50.js); hệ thống sẽ tự động vẽ khối 3D, tự động cập nhật số lượng thiết bị trên Tab và tự sắp xếp theo thứ tự hãng A → Z.
- **Đóng gói lại file `.exe` (nếu đổi thư mục):** Chạy trình biên dịch `csc.exe` hoặc sử dụng trực tiếp [`Launch_Kiosk.bat`](file:///d:/1.WORK/VDCIM/3.GAME-VDCIM/Launch_Kiosk.bat).
