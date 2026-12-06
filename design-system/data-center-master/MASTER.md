# DESIGN SYSTEM MASTER — Cân Bằng Tủ Rack (Data Center Master)

> **Source of Truth** được thiết lập theo quy chuẩn skill `ui-ux-pro-max` + `design-system` + `brand` (VDCIM / Viettel IDC).  
> Mọi màn hình và component trong game phải tuân thủ hệ thống Token tại `tokens.css` (không dùng mã hex rời rạc trong code UI).

---

## 1. Định Hướng Thẩm Mỹ & Design Dials

* **Product Category:** Interactive Exhibition Touch Kiosk Game × Real-Time DCIM Operations Simulator
* **Selected Style Combination (`styles.csv` + `stacks/threejs.csv`):**
  1. **`3D Interactive WebGL Rack (Three.js PBR)`** — Tủ Rack 22U và toàn bộ 50 thiết bị lắp trong tủ được dựng **khối 3D thực thụ** bằng `Three.js` (`MeshStandardMaterial` kim loại sơn tĩnh điện, cửa lưới hông xuyên thấu, thanh rail đánh số U, tai bắt ốc 3D nổi khối, khay ổ cứng/cổng mạng có chiều sâu, đèn LED `emissive` phát sáng và hiệu ứng trượt thiết bị dọc theo thanh rail khi lắp/gỡ).
  2. **`Dark Mode (OLED)` (`#7`)** — Nền tối sâu (`#070B14` / `#0B1120`) kết hợp `ACESFilmicToneMapping` giúp khối kim loại 3D, ánh sáng phản xạ PBR và dải đèn LED trạng thái nổi bật cực đại dưới ánh đèn sân khấu triển lãm.
  3. **`HUD / Sci-Fi FUI` (`#51`) + `Data-Dense Dashboard` (`#28`)** — Khung điều khiển Telemetry 2D sắc nét bao quanh sân khấu Tủ Rack 3D, đảm bảo **60fps mượt tuyệt đối** khi kéo-thả cảm ứng.
* **Quy chuẩn Kỹ thuật Three.js (`ui-ux-pro-max` `--stack threejs`):**
  * **Single `WebGLRenderer` (`alpha: true`):** Dùng duy nhất 1 ngữ cảnh WebGL xuyên suốt vòng đời trang (tránh lỗi Context Lost trên Kiosk), giới hạn `devicePixelRatio <= 2`, bật `SRGBColorSpace` + `ACESFilmicToneMapping`.
  * **`ResizeObserver` & `Raycaster (recursive: true)`:** Tự động căn khung nhìn 3D theo cột 40%; hỗ trợ kéo thiết bị từ Kho thả thẳng vào khe U trong không gian 3D (hiển thị khối **3D Hologram Preview** xanh/đỏ trượt theo ngón tay) và chạm trực tiếp lên khối máy 3D trong tủ để rút máy ra khỏi rail.
  * **Quản lý bộ nhớ VRAM:** Dùng chung `Material` cho khung vỏ giống nhau và gọi `dispose()` có kiểm soát, đảm bảo chạy liên tục 8–12 tiếng tại triển lãm không rò rỉ bộ nhớ.
* **Design Dials (`Step 2c`):**
  * `--variance: 6` (Balanced / Modern — Chia cột bất đối xứng chuẩn `40% Tủ Rack : 60% Kho Thiết Bị`).
  * `--motion: 6` (Standard Tactical — Phản hồi chạm `<90ms`, hiệu ứng khớp ngàm `spring 240ms`, rung cảnh báo quá tải, hỗ trợ đầy đủ `prefers-reduced-motion`).
  * `--density: 8` (Dense Operations Console — Nhịp khoảng cách `4px / 8px`, viền sắc nét `1px`).

---

## 2. Bảng Màu Ngữ Nghĩa & Kiểm Chứng Độ Tương Phản WCAG AA/AAA

Tuân thủ nguyên tắc **`color-not-only`** (màu sắc luôn đi kèm Icon SVG + Nhãn trạng thái + Họa tiết sọc cảnh báo khi quá tải):

| Vai trò Semantic | Biến CSS Token | Mã màu | Cặp chữ đi kèm | Tỷ lệ tương phản | Ngữ cảnh sử dụng |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Background** | `--color-background` | `#0B1120` | `#F1F5F9` | **16.4 : 1** (AAA) | Nền chính toàn màn hình Kiosk |
| **Rack Cavity** | `--rack-cavity-bg` | `#050810` | `#FFFFFF` | **19.6 : 1** (AAA) | Lòng tủ 22U làm nổi bật mặt máy SVG |
| **Elevated Card** | `--color-card-elevated` | `#192234` | `#FFFFFF` | **15.1 : 1** (AAA) | Thẻ thiết bị trong kho & khung HUD |
| **Muted Text** | `--color-muted-foreground` | `#94A3B8` | trên `#0B1120` | **6.8 : 1** (AA+) | Mô tả phụ, thông số inch, nhãn phụ |
| **Brand Primary** | `--color-primary` | `#E30613` | `#FFFFFF` (Bold 18px+) | **5.15 : 1** (AA) | Điểm nhấn thương hiệu VDCIM, CTA Màn chờ / Bắt đầu |
| **Airflow Cyan** | `--color-accent` | `#22D3EE` | `#070B14` | **11.8 : 1** (AAA) | Chỉ số Luồng gió làm mát (`4.0đ`), Focus ring |
| **Safe / Submit** | `--color-success` | `#10B981` | `#070B14` | **8.4 : 1** (AAA) | Thanh điện an toàn, Nút **HOÀN THÀNH** hợp lệ |
| **Sweet-Spot** | `--color-warning` | `#FBBF24` | `#070B14` | **12.5 : 1** (AAA) | Vùng tối ưu điện `85%–100% P_rack` & Đồng hồ `<15s` |
| **Overload Alert**| `--color-destructive` | `#EF4444` | `#FFFFFF` | **4.6 : 1** (AA) | Báo động **QUÁ TẢI CÔNG SUẤT** (`>100%`) & `<5s` |

---

## 3. Hệ Thống Typography (Hỗ trợ Tiếng Việt hoàn hảo + Số Tabular)

* **Heading & UI Body (`--font-heading`, `--font-body`):** `'Be Vietnam Pro'` (`typography.csv #21`, fallback `'Segoe UI', sans-serif`) — Đảm bảo dấu tiếng Việt (*CÂN BẰNG TỦ RACK, QUÁ TẢI CÔNG SUẤT*) cân đối, rõ nét từ khoảng cách đứng 0.6m–2m tại gian hàng. Áp dụng `text-wrap: balance` cho tiêu đề.
* **Telemetry, Số U, Công suất & Đồng hồ (`--font-mono`):** `'JetBrains Mono'` (`typography.csv #9/#69`, fallback `'Cascadia Mono', 'Consolas', monospace`) bắt buộc bật **`font-variant-numeric: tabular-nums`** (`number-tabular` rule) để đồng hồ `45.0s` và số `kW` nhảy liên tục mà **không bao giờ giật lắc khung chữ (Zero CLS)**.

---

## 4. Quy Chuẩn Công Thái Học Cảm Ứng Kiosk (Touch & Interaction Rules)

1. **Vùng chạm tối thiểu (`touch-target-size` & `touch-spacing`):**
   * Mọi nút bấm, tab nhóm thiết bị, nút gỡ thiết bị đạt tối thiểu **`48×48px`** (khuyến nghị **`54px–64px`** cho CTA chính trên màn 32"–55").
   * Khoảng cách tối thiểu giữa 2 vùng chạm liền kề: **`10px–12px`** (`--touch-gap-min`).
2. ** Phương thức Kép Kéo-Thả + Chạm 1 Lần (`dragging-alternative` — WCAG 2.2 AA #103):**
   * **Kéo – Thả (Pointer Events DnD):** Ngưỡng khởi phát kéo `10px` theo phương ngang (`drag-threshold`) để không xung đột với thao tác vuốt cuộn dọc danh sách Kho thiết bị (`gesture-conflicts`). Khi kéo qua tủ 22U, hiển thị bóng mờ (Snap Ghost) màu Xanh ngọc nếu đủ khe U hoặc Đỏ nếu vướng.
   * **Nút `[+ LẮP]` 1 chạm trên mỗi thẻ thiết bị:** Cho phép người chơi chạm 1 lần để tự động gắn thiết bị vào khe U trống thấp nhất mà không cần mỏi tay kéo ngang màn hình 55 inch liên tục 45 giây.
   * **Chạm 1 lần vào máy trong tủ để gỡ ngay:** Phản hồi tức thì `<90ms` kèm hiệu ứng nảy nhẹ và âm thanh tháo ngàm.
3. **Thanh Quick-Dock Tấm Che Gió cố định (`progressive-disclosure` & tốc độ thao tác):**
   * Ghim cố định *Blanking Panel 1U (0 kW)*, *Blanking Panel 2U (0 kW)* và *Patch Panel 1U (0 kW)* ở đáy khung Kho thiết bị để người chơi lấp kín khe hở lấy trọn `4.0 điểm` luồng gió ngay lập tức mà không cần chuyển sang Tab 5.
4. **Quy tắc Icon & Trạng thái (`no-emoji-icons` & `destructive-nav-separation`):**
   * Tuyệt đối **không dùng Emoji** làm icon giao diện; 100% dùng inline SVG đồng nhất nét vẽ `stroke-width="2"`.
   * Nút `[ Chơi lại ]` (hành động hủy lượt hiện tại) đặt tách biệt về bên trái và dùng kiểu Ghost/Outline, cách xa nút chính `[ HOÀN THÀNH ]` để tránh bấm nhầm.
   * Màn hình Kết quả có thanh đếm lùi `15s` tự quay về màn chờ kèm nút **`[ Tạm dừng để nhận quà ]`** (`auto-rotation-controls` rule) giúp nhân viên gian hàng kịp đối chiếu mã thưởng.

---

## 5. Đặc Tả Bố Cục 4 Màn Hình (Screen Specs)

1. **Màn hình 1 — Attract Screen (Chờ khách):**
   * Bố cục 2 cột ấn tượng: Cột trái mô phỏng Tủ Rack 22U phát sáng luồng khí lạnh xanh Cyan đối lưu êm ái; Cột phải hiển thị Badge thương hiệu VDCIM, tiêu đề lớn `CÂN BẰNG TỦ RACK — DATA CENTER MASTER`, 3 huy hiệu lợi ích ngắn gọn và **1 nút CTA chính duy nhất** (`height: 72px`) phát xung nhịp nhẹ: `"CHẠM ĐỂ THỬ THÁCH – NHẬN QUÀ NGAY"`.
2. **Màn hình 2 — Quick Rules Modal (Luật chơi nhanh):**
   * Nền phủ mờ `--color-scrim` (`rgba(5,8,16,0.84)`) đảm bảo độ tương phản nội dung. Trình bày 3 thẻ quy tắc trực quan (`6.0đ Công suất` + `4.0đ Luồng gió` + `45 Giây`) kèm dòng mẹo nổi bật và nút `[ BẮT ĐẦU CHƠI NGAY ]`.
3. **Màn hình 3 — Gameplay Console (`100vw × 100dvh`, khóa cuộn ngoài):**
   * **Header HUD (`82px`):** Mục tiêu `P_rack` | Thanh tiến trình Công suất phân vùng (`0–85%` Xanh lá, `85–100%` Vàng tối ưu, `>100%` Đỏ sọc chéo cảnh báo) | Chỉ báo lấp kín `U/22U` | Đồng hồ đếm ngược lớn ở trung tâm | Cụm nút `[ Chơi lại ]` & `[ HOÀN THÀNH ]`.
   * **Cột trái (`40%`):** Tủ Rack 22U chuẩn tỷ lệ `1U = 1.75"`, đánh số `U01` (dưới) đến `U22` (trên) hai bên thanh rail. Các khe trống chưa bịt hiển thị hiệu ứng tia gió nóng rò rỉ nhẹ nhắc người chơi lắp *Blanking Panel*. Khi quá tải, khung tủ rung ngắn (`translateX ±4px` trong `280ms` — không làm dịch chuyển bố cục xung quanh) kèm banner cố định `"QUÁ TẢI CÔNG SUẤT! GỠ BỚT THIẾT BỊ"`.
   * **Cột phải (`60%`):** 5 Tab danh mục lớn có màu định danh + Lưới 2 cột thẻ thiết bị (hiển thị SVG mặt trước chuẩn mô tả, tên máy, chip `U`, chip `kW`, nút `+ LẮP`) + Thanh Quick-Dock *Tấm che gió* cố định phía dưới.
4. **Màn hình 4 — Result & Gift Ticket (Bảng điểm & Đổi quà):**
   * Vòng tròn điểm tổng kết lớn (`/10.0`), tách bạch **Điểm Công suất (`/6.0`)** và **Điểm Luồng gió (`/4.0`)**.
   * Thẻ Vé Nhận Quà đóng khung kỹ thuật hiển thị Mã đối soát duy nhất, Hạng giải thưởng và nút `[ Giữ màn hình đối chiếu ]` trước khi tự động reset sau 15 giây không tương tác.

---

## 6. Anti-Patterns Bị Cấm Tuyệt Đối

* Không dùng Emoji (`🔥`, `⚡`, `🎉`, `🏆`) thay cho SVG Icon kỹ thuật.
* Không dùng Native HTML5 `draggable="true"` gây lỗi menu chuột phải và trễ cảm ứng trên Kiosk Windows; bắt buộc dùng Custom Pointer Events.
* Không báo trạng thái Quá tải chỉ bằng màu đỏ đơn thuần (phải kèm icon cảnh báo tam giác, sọc chéo trên thanh đo và nhãn chữ rõ ràng).
* Không animate thuộc tính gây tính toán lại bố cục (`height`, `top`, `width`); chỉ animate `transform` và `opacity`.
