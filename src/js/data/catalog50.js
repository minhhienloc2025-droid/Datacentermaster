/* ==========================================================================
   DATA CENTER MASTER — EQUIPMENT CATALOG (Sorted A–Z by Brand + Full Arista 1U–4U Lineup)
   1U = 1.75", Rack = 22U (38.5" usable inside 40" frame)
   ========================================================================== */
window.DCM = window.DCM || {};

window.DCM.CATALOG_50 = [
  // ===================== NHÓM 1: AI & GPU SERVER =====================
  { stt: 8,  id: 'dev_08', brand: 'Asus',       cat: 'ai_gpu', name: 'Asus ESC8000A-E12',             u: 4, kw: 4.2,  depth: 'deep', highDensityBoost: true,
    chassis: '#1E293B', bezel: '#111827', accent: '#3B82F6', pattern: 'two_tier_bays', badge: 'ASUS AI', led: '#3B82F6',
    desc: 'Mặt trước chia 2 tầng: tầng trên khe gió, tầng dưới 8 khay ổ 2.5", nút nguồn xanh.' },
  { stt: 5,  id: 'dev_05', brand: 'Dell',       cat: 'ai_gpu', name: 'Dell PowerEdge XE9680',         u: 6, kw: 7.5,  depth: 'deep', highDensityBoost: true,
    chassis: '#1E293B', bezel: '#090D14', accent: '#0EA5E9', pattern: 'dell_hex_lcd', badge: 'DELL XE', led: '#38BDF8',
    desc: 'Mặt nạ họa tiết lục giác đen bóng, logo Dell chính giữa, màn hình LCD mini.' },
  { stt: 9,  id: 'dev_09', brand: 'Gigabyte',   cat: 'ai_gpu', name: 'Gigabyte G493-ZB0',             u: 4, kw: 4.5,  depth: 'deep', highDensityBoost: true,
    chassis: '#273244', bezel: '#151C28', accent: '#F59E0B', pattern: 'perf_12bays', badge: 'GIGABYTE', led: '#F59E0B',
    desc: 'Mặt lưới đục lỗ tròn, 12 khay ổ cứng nằm ngang, đèn báo trạng thái cam/xanh.' },
  { stt: 6,  id: 'dev_06', brand: 'HPE',        cat: 'ai_gpu', name: 'HPE Cray XD670',                u: 5, kw: 6.5,  depth: 'deep', highDensityBoost: true,
    chassis: '#111827', bezel: '#141C2B', accent: '#10B981', pattern: 'hpe_cray', badge: 'HPE CRAY', led: '#10B981',
    desc: 'Khung đen nhám, viền xanh ngọc (HPE Green), 2 cụm tay nắm khóa rack 2 bên.' },
  { stt: 10, id: 'dev_10', brand: 'Huawei',     cat: 'ai_gpu', name: 'Huawei Atlas 800 (Model 9000)', u: 4, kw: 5.6,  depth: 'deep', highDensityBoost: true,
    chassis: '#475569', bezel: '#334155', accent: '#38BDF8', pattern: 'led_bar_redlogo', badge: 'ATLAS 800', led: '#38BDF8',
    desc: 'Mặt trước xám titan, dải đèn LED xanh dương chạy ngang, logo đỏ nhỏ góc trái.' },
  { stt: 11, id: 'dev_11', brand: 'Inspur',     cat: 'ai_gpu', name: 'Inspur NF5468M6',               u: 4, kw: 3.8,  depth: 'deep', highDensityBoost: true,
    chassis: '#1E293B', bezel: '#0F172A', accent: '#2563EB', pattern: 'bays_24', badge: 'INSPUR', led: '#3B82F6',
    desc: 'Mặt lưới đen, 24 khay ổ cứng 2.5" xếp dày đặc, tay nắm nhựa xanh dương.' },
  { stt: 7,  id: 'dev_07', brand: 'Lenovo',     cat: 'ai_gpu', name: 'Lenovo ThinkSystem SR675 V3',   u: 3, kw: 3.5,  depth: 'deep', highDensityBoost: true,
    chassis: '#18181B', bezel: '#111318', accent: '#EF4444', pattern: 'mesh_bottom_nvme', badge: 'LENOVO', led: '#22C55E',
    desc: 'Mặt lưới đen, điểm nhấn viền đỏ đặc trưng Lenovo, 6 khay NVMe phía dưới.' },
  { stt: 12, id: 'dev_12', brand: 'NVIDIA',     cat: 'ai_gpu', name: 'NVIDIA OVX L40S Server',        u: 4, kw: 3.2,  depth: 'deep', highDensityBoost: true,
    chassis: '#111827', bezel: '#0D131F', accent: '#84CC16', pattern: 'chevron_vent', badge: 'OVX L40S', led: '#84CC16',
    desc: 'Mặt nạ đen nhám, dải khe gió chữ V, đèn LED báo hiệu trạng thái GPU.' },
  { stt: 3,  id: 'dev_03', brand: 'NVIDIA',     cat: 'ai_gpu', name: 'NVIDIA HGX H200 (8-GPU)',       u: 6, kw: 8.5,  depth: 'deep', highDensityBoost: true,
    chassis: '#263040', bezel: '#0F141D', accent: '#84CC16', pattern: 'honeycomb_qsfp', badge: 'HGX H200', led: '#22C55E',
    desc: 'Mặt trước toàn bộ là khe hút gió tổ ong, 2 tai bắt rack màu bạc, 4 cổng QSFP.' },
  { stt: 2,  id: 'dev_02', brand: 'NVIDIA',     cat: 'ai_gpu', name: 'NVIDIA DGX H100',               u: 8, kw: 10.2, depth: 'deep', highDensityBoost: true,
    chassis: '#161B26', bezel: '#11151E', accent: '#CA8A04', pattern: 'dgx_bars', badge: 'DGX H100', led: '#22C55E',
    desc: 'Mặt lưới kim loại vàng/đen đặc trưng, thanh tản nhiệt ngang, đèn LED xanh lá.' },
  { stt: 1,  id: 'dev_01', brand: 'NVIDIA',     cat: 'ai_gpu', name: 'NVIDIA DGX B200',               u: 8, kw: 14.3, depth: 'deep', highDensityBoost: true,
    chassis: '#121620', bezel: '#0B0E14', accent: '#EAB308', pattern: 'dgx_gold', badge: 'NVIDIA', led: '#22C55E',
    desc: 'Mặt lưới tổ ong đen, viền vàng đồng, logo NVIDIA, 8 khay SSD NVMe nhỏ góc dưới.' },
  { stt: 4,  id: 'dev_04', brand: 'Supermicro', cat: 'ai_gpu', name: 'Supermicro SYS-821GE (8x GPU)', u: 8, kw: 10.0, depth: 'deep', highDensityBoost: true,
    chassis: '#475569', bezel: '#1E293B', accent: '#38BDF8', pattern: 'vert_bays_fans', badge: 'SUPERMICRO', led: '#22C55E',
    desc: 'Khung xám bạc, 8 khay ổ cứng dọc bên trái, cụm quạt làm mát lớn bên phải.' },

  // ===================== NHÓM 2: COMPUTE SERVER =====================
  { stt: 18, id: 'dev_18', brand: 'Cisco',      cat: 'compute', name: 'Cisco UCS C220 M7',            u: 1, kw: 0.8, depth: 'deep',
    chassis: '#273244', bezel: '#1E293B', accent: '#0EA5E9', pattern: 'bays_10_1u', badge: 'UCS C220', led: '#22C55E',
    desc: 'Dáng mỏng 1U, 10 khay ổ cứng, cụm đèn báo lỗi hệ thống góc phải.' },
  { stt: 17, id: 'dev_17', brand: 'Cisco',      cat: 'compute', name: 'Cisco UCS C240 M7',            u: 2, kw: 1.5, depth: 'deep',
    chassis: '#273244', bezel: '#1E293B', accent: '#0EA5E9', pattern: 'bays_24', badge: 'CISCO UCS', led: '#22C55E',
    desc: 'Khung xám đậm, 24 khay ổ cứng có lẫy xanh dương, logo Cisco dập nổi.' },
  { stt: 14, id: 'dev_14', brand: 'Dell',       cat: 'compute', name: 'Dell PowerEdge R660',          u: 1, kw: 0.8, depth: 'deep',
    chassis: '#334155', bezel: '#182232', accent: '#38BDF8', pattern: 'bays_10_1u', badge: 'DELL R660', led: '#38BDF8',
    desc: 'Dáng mỏng 1U, 10 khay ổ 2.5" xếp ngang, cổng VGA và USB mặt trước.' },
  { stt: 13, id: 'dev_13', brand: 'Dell',       cat: 'compute', name: 'Dell PowerEdge R760',          u: 2, kw: 1.4, depth: 'deep',
    chassis: '#334155', bezel: '#182232', accent: '#38BDF8', pattern: 'bays_16_lcd', badge: 'DELL R760', led: '#38BDF8',
    desc: 'Mặt nạ bạc/đen đặc trưng Dell, 16 khay ổ cứng 2.5", màn hình LCD nhỏ góc trái.' },
  { stt: 23, id: 'dev_23', brand: 'Fujitsu',    cat: 'compute', name: 'Fujitsu PRIMERGY RX2540 M7',   u: 2, kw: 1.1, depth: 'deep',
    chassis: '#1E293B', bezel: '#111622', accent: '#E11D48', pattern: 'bays_8_mesh', badge: 'PRIMERGY', led: '#22C55E',
    desc: 'Mặt lưới đen, viền đỏ mảnh, 8 khay ổ cứng, khe tản nhiệt lớn bên phải.' },
  { stt: 16, id: 'dev_16', brand: 'HPE',        cat: 'compute', name: 'HPE ProLiant DL360 Gen11',     u: 1, kw: 0.7, depth: 'deep',
    chassis: '#334155', bezel: '#111827', accent: '#10B981', pattern: 'bays_8_mesh', badge: 'HPE DL360', led: '#10B981',
    desc: 'Dáng mỏng 1U, 8 khay ổ cứng bên trái, khe hút gió lưới bên phải.' },
  { stt: 15, id: 'dev_15', brand: 'HPE',        cat: 'compute', name: 'HPE ProLiant DL380 Gen11',     u: 2, kw: 1.2, depth: 'deep',
    chassis: '#334155', bezel: '#111827', accent: '#10B981', pattern: 'bays_24', badge: 'HPE DL380', led: '#10B981',
    desc: 'Mặt trước 24 khay SFF, lẫy khóa ổ màu xanh ngọc, logo HPE phát sáng.' },
  { stt: 22, id: 'dev_22', brand: 'Huawei',     cat: 'compute', name: 'Huawei FusionServer 2288H V6', u: 2, kw: 1.2, depth: 'deep',
    chassis: '#475569', bezel: '#273244', accent: '#EF4444', pattern: 'perf_12bays', badge: '2288H V6', led: '#22C55E',
    desc: 'Mặt trước xám, 12 khay ổ 3.5" lớn, dải đèn báo trạng thái góc trái.' },
  { stt: 20, id: 'dev_20', brand: 'Lenovo',     cat: 'compute', name: 'Lenovo ThinkSystem SR630 V3',  u: 1, kw: 0.7, depth: 'deep',
    chassis: '#1E293B', bezel: '#0F131A', accent: '#EF4444', pattern: 'bays_8_mesh', badge: 'SR630 V3', led: '#22C55E',
    desc: 'Dáng mỏng 1U, 8 khay ổ cứng, viền đỏ góc phải, nút nguồn tròn.' },
  { stt: 19, id: 'dev_19', brand: 'Lenovo',     cat: 'compute', name: 'Lenovo ThinkSystem SR650 V3',  u: 2, kw: 1.3, depth: 'deep',
    chassis: '#1E293B', bezel: '#0F131A', accent: '#EF4444', pattern: 'bays_16_lcd', badge: 'SR650 V3', led: '#22C55E',
    desc: 'Mặt đen, lẫy ổ cứng màu đỏ/xanh, cổng chẩn đoán lỗi LCD kéo ra được.' },
  { stt: 21, id: 'dev_21', brand: 'Supermicro', cat: 'compute', name: 'Supermicro SuperServer 2029U', u: 2, kw: 1.1, depth: 'deep',
    chassis: '#64748B', bezel: '#1E293B', accent: '#DC2626', pattern: 'bays_24', badge: 'SMC 2029U', led: '#22C55E',
    desc: 'Khung bạc trần (không bezel), 24 khay ổ 2.5" đen, lẫy đỏ.' },
  { stt: 24, id: 'dev_24', brand: 'Viettel',    cat: 'compute', name: 'Viettel Make-in-VN Server 2U', u: 2, kw: 1.2, depth: 'deep',
    chassis: '#1E293B', bezel: '#0B101B', accent: '#E30613', pattern: 'viettel_2u', badge: 'VIETTEL', led: '#22C55E',
    desc: 'Mặt lưới đen nhám, logo đỏ đặc trưng, 12 khay NVMe, đèn trạng thái xanh.' },

  // ===================== NHÓM 3: STORAGE =====================
  { stt: 28, id: 'dev_28', brand: 'Dell',         cat: 'storage', name: 'Dell PowerVault ME5024',         u: 2, kw: 0.8, depth: 'deep',
    chassis: '#334155', bezel: '#18202F', accent: '#F97316', pattern: 'bays_24', badge: 'ME5024', led: '#38BDF8',
    desc: '24 khay ổ cứng 2.5" lộ thiên, lẫy bấm màu cam/đen.' },
  { stt: 27, id: 'dev_27', brand: 'Dell',         cat: 'storage', name: 'Dell PowerStore 500T',           u: 2, kw: 1.1, depth: 'deep',
    chassis: '#18181B', bezel: '#090D16', accent: '#38BDF8', pattern: 'powerstore_led', badge: 'POWERSTORE', led: '#38BDF8',
    desc: 'Mặt nạ đen bóng vát cạnh hiện đại, dải đèn LED xanh dương chạy dọc chính giữa.' },
  { stt: 29, id: 'dev_29', brand: 'HPE',          cat: 'storage', name: 'HPE Alletra 9000',               u: 4, kw: 2.5, depth: 'deep',
    chassis: '#0F172A', bezel: '#090D14', accent: '#10B981', pattern: 'led_bar_minimal', badge: 'ALLETRA', led: '#10B981',
    desc: 'Mặt nạ đen tuyền, dải đèn LED xanh ngọc chạy ngang, thiết kế tối giản.' },
  { stt: 32, id: 'dev_32', brand: 'Huawei',       cat: 'storage', name: 'Huawei OceanStor Dorado 5000',   u: 2, kw: 1.2, depth: 'deep',
    chassis: '#64748B', bezel: '#475569', accent: '#EF4444', pattern: 'dorado_slash', badge: 'DORADO', led: '#38BDF8',
    desc: 'Mặt nạ xám bạc, đường cắt chéo tinh tế, logo đỏ góc trái.' },
  { stt: 33, id: 'dev_33', brand: 'IBM',          cat: 'storage', name: 'IBM FlashSystem 5200',           u: 1, kw: 0.6, depth: 'deep',
    chassis: '#1E293B', bezel: '#0F172A', accent: '#3B82F6', pattern: 'bays_10_1u', badge: 'IBM FLASH', led: '#3B82F6',
    desc: 'Dáng siêu mỏng 1U, mặt nạ đen nhám, dải xanh dương IBM, 12 khay NVMe.' },
  { stt: 34, id: 'dev_34', brand: 'JBOD',         cat: 'storage', name: 'JBOD Expansion Shelf 60-Bay',    u: 4, kw: 1.8, depth: 'deep',
    chassis: '#94A3B8', bezel: '#64748B', accent: '#0F172A', pattern: 'jbod_heavy', badge: 'JBOD 60B', led: '#22C55E',
    desc: 'Khối kim loại bạc lớn, mặt trước kín với khe hút gió nhỏ và tay nắm chắc chắn.' },
  { stt: 26, id: 'dev_26', brand: 'NetApp',       cat: 'storage', name: 'NetApp FAS2750',                 u: 2, kw: 0.9, depth: 'deep',
    chassis: '#1E293B', bezel: '#1D4ED8', accent: '#93C5FD', pattern: 'netapp_wave', badge: 'FAS2750', led: '#FFFFFF',
    desc: 'Mặt nạ xanh dương nhám, 24 khay ổ 2.5" ẩn sau mặt nạ lưới.' },
  { stt: 25, id: 'dev_25', brand: 'NetApp',       cat: 'storage', name: 'NetApp AFF A900',                u: 4, kw: 2.8, depth: 'deep',
    chassis: '#1E293B', bezel: '#1E3A8A', accent: '#60A5FA', pattern: 'netapp_wave', badge: 'NETAPP', led: '#FFFFFF',
    desc: 'Mặt nạ xanh dương đậm đặc trưng NetApp, họa tiết sóng, đèn LED trắng.' },
  { stt: 30, id: 'dev_30', brand: 'Pure Storage', cat: 'storage', name: 'Pure Storage FlashArray//X',     u: 3, kw: 1.6, depth: 'deep',
    chassis: '#1C1917', bezel: '#EA580C', accent: '#FFFFFF', pattern: 'pure_orange', badge: 'PURE //X', led: '#FFFFFF',
    desc: 'Mặt nạ màu cam rực rỡ đặc trưng Pure Storage, họa tiết lưới tam giác.' },
  { stt: 31, id: 'dev_31', brand: 'Synology',     cat: 'storage', name: 'Synology RackStation RS3621xs+', u: 2, kw: 0.5, depth: 'deep',
    chassis: '#27272A', bezel: '#18181B', accent: '#22C55E', pattern: 'perf_12bays', badge: 'SYNOLOGY', led: '#22C55E',
    desc: '12 khay ổ cứng 3.5" đen nhám, không bezel, đèn LED xanh lá nhỏ góc phải.' },

  // ===================== NHÓM 4: NETWORK SWITCH & SECURITY (Full Arista 1U–4U Small Wattage Lineup!) =====================
  // --- ARISTA 1U (0.1 kW, 0.2 kW, 0.4 kW, 0.5 kW) ---
  { stt: 51, id: 'dev_51', brand: 'Arista',      cat: 'network', name: 'Arista 7010TX-48 Mgmt',         u: 1, kw: 0.1, depth: 'mid',
    chassis: '#475569', bezel: '#1E293B', accent: '#2563EB', pattern: 'arista_switch', badge: 'ARISTA 1U', led: '#22C55E',
    desc: 'Switch quản trị OOB 1U siêu tiết kiệm 0.1 kW, 48 cổng đồng + 4 SFP+, viền xanh Arista.' },
  { stt: 52, id: 'dev_52', brand: 'Arista',      cat: 'network', name: 'Arista 720XP-48Y6 Leaf',        u: 1, kw: 0.2, depth: 'mid',
    chassis: '#475569', bezel: '#1E293B', accent: '#2563EB', pattern: 'arista_switch', badge: 'ARISTA 1U', led: '#22C55E',
    desc: 'Switch Access/Leaf 1U công suất nhỏ 0.2 kW, 48 cổng 1G/2.5G + 6 cổng SFP28.' },
  { stt: 53, id: 'dev_53', brand: 'Arista',      cat: 'network', name: 'Arista 7050SX3-48YC8',          u: 1, kw: 0.4, depth: 'mid',
    chassis: '#475569', bezel: '#1E293B', accent: '#2563EB', pattern: 'arista_switch', badge: 'ARISTA 1U', led: '#22C55E',
    desc: 'ToR Leaf Switch 1U 25G/100G công suất 0.4 kW, vỏ bạc viền xanh Arista.' },
  { stt: 39, id: 'dev_39', brand: 'Arista',      cat: 'network', name: 'Arista 7050X3-48YC12',          u: 1, kw: 0.5, depth: 'mid',
    chassis: '#475569', bezel: '#1E293B', accent: '#2563EB', pattern: 'arista_switch', badge: 'ARISTA 1U', led: '#22C55E',
    desc: 'Vỏ xám bạc, viền xanh dương đặc trưng Arista, 48 cổng quang + 12 cổng 100G.' },

  // --- ARISTA 2U (0.3 kW, 0.6 kW, 0.9 kW) ---
  { stt: 54, id: 'dev_54', brand: 'Arista',      cat: 'network', name: 'Arista 7020TR-48 2U',           u: 2, kw: 0.3, depth: 'mid',
    chassis: '#475569', bezel: '#1E293B', accent: '#2563EB', pattern: 'arista_switch', badge: 'ARISTA 2U', led: '#22C55E',
    desc: 'Switch 2U Deep-Buffer công suất thấp 0.3 kW, tối ưu bù khe 2U và tinh chỉnh tải nhỏ.' },
  { stt: 55, id: 'dev_55', brand: 'Arista',      cat: 'network', name: 'Arista 7280R3-32C 2U',          u: 2, kw: 0.6, depth: 'mid',
    chassis: '#475569', bezel: '#182438', accent: '#2563EB', pattern: 'arista_switch', badge: 'ARISTA 2U', led: '#22C55E',
    desc: 'Router/Switch 2U 32 cổng 100G QSFP28 công suất 0.6 kW, mặt lưới xám-xanh Arista.' },
  { stt: 56, id: 'dev_56', brand: 'Arista',      cat: 'network', name: 'Arista 7060DX5-64S 2U',         u: 2, kw: 0.9, depth: 'mid',
    chassis: '#334155', bezel: '#152033', accent: '#3B82F6', pattern: 'arista_switch', badge: 'ARISTA 2U', led: '#22C55E',
    desc: 'Switch 2U tốc độ cao 64 cổng quang công suất 0.9 kW, viền xanh dương Arista.' },

  // --- ARISTA 3U (0.4 kW, 0.7 kW) ---
  { stt: 57, id: 'dev_57', brand: 'Arista',      cat: 'network', name: 'Arista 7304X3 Compact 3U',      u: 3, kw: 0.4, depth: 'deep',
    chassis: '#475569', bezel: '#172236', accent: '#2563EB', pattern: 'arista_chassis', badge: 'ARISTA 3U', led: '#22C55E',
    desc: 'Khung Switch Modular 3U tiết kiệm điện 0.4 kW, lấp đẹp khe 3U với tải nhẹ.' },
  { stt: 58, id: 'dev_58', brand: 'Arista',      cat: 'network', name: 'Arista 7368X4 Series 3U',       u: 3, kw: 0.7, depth: 'deep',
    chassis: '#334155', bezel: '#141E30', accent: '#2563EB', pattern: 'arista_chassis', badge: 'ARISTA 3U', led: '#22C55E',
    desc: 'Chassis 3U Modular 100G/400G công suất 0.7 kW, khe cắm card ngang viền xanh Arista.' },

  // --- ARISTA 4U (0.5 kW, 0.8 kW, 1.1 kW) ---
  { stt: 59, id: 'dev_59', brand: 'Arista',      cat: 'network', name: 'Arista 7300X3-4U Eco',          u: 4, kw: 0.5, depth: 'deep',
    chassis: '#475569', bezel: '#182438', accent: '#2563EB', pattern: 'arista_chassis', badge: 'ARISTA 4U', led: '#22C55E',
    desc: 'Chassis Arista 4U cấu hình Eco 0.5 kW, lý tưởng để lấp 4U khi dư ít công suất.' },
  { stt: 60, id: 'dev_60', brand: 'Arista',      cat: 'network', name: 'Arista 7504R3 Spine 4U',        u: 4, kw: 0.8, depth: 'deep',
    chassis: '#334155', bezel: '#141E30', accent: '#2563EB', pattern: 'arista_chassis', badge: 'ARISTA 4U', led: '#22C55E',
    desc: 'Spine Chassis 4U 4 khe cắm linecard quang công suất 0.8 kW, thiết kế chuẩn Arista.' },
  { stt: 61, id: 'dev_61', brand: 'Arista',      cat: 'network', name: 'Arista 7804R3 Fabric 4U',       u: 4, kw: 1.1, depth: 'deep',
    chassis: '#334155', bezel: '#0F172A', accent: '#3B82F6', pattern: 'arista_chassis', badge: 'ARISTA 4U', led: '#22C55E',
    desc: 'Chassis 4U AI Spine 400G công suất 1.1 kW, 4 khe card quang mật độ cao.' },

  // --- OTHER NETWORK BRANDS (C -> F -> J -> M -> N -> P) ---
  { stt: 44, id: 'dev_44', brand: 'Check Point', cat: 'network', name: 'Check Point Quantum 6900',      u: 1, kw: 0.3, depth: 'mid',
    chassis: '#18181B', bezel: '#111118', accent: '#EC4899', pattern: 'checkpoint', badge: 'QUANTUM', led: '#EC4899',
    desc: 'Vỏ đen/hồng tím đặc trưng, màn hình LCD nhỏ, 10 cổng mạng.' },
  { stt: 36, id: 'dev_36', brand: 'Cisco',       cat: 'network', name: 'Cisco Catalyst 9300-48P',       u: 1, kw: 0.4, depth: 'mid',
    chassis: '#64748B', bezel: '#334155', accent: '#0EA5E9', pattern: 'ports_48_rj45', badge: 'CAT 9300', led: '#22C55E',
    desc: 'Vỏ xám bạc, 48 cổng mạng đồng RJ45 bên trái, 4 cổng quang uplink bên phải.' },
  { stt: 35, id: 'dev_35', brand: 'Cisco',       cat: 'network', name: 'Cisco Nexus 9336C-FX2',         u: 1, kw: 0.6, depth: 'mid',
    chassis: '#475569', bezel: '#1E293B', accent: '#38BDF8', pattern: 'ports_36_qsfp', badge: 'NEXUS 9K', led: '#22C55E',
    desc: 'Vỏ xanh dương nhạt/bạc, 36 cổng quang QSFP28 xếp 2 hàng dày đặc.' },
  { stt: 45, id: 'dev_45', brand: 'Cisco',       cat: 'network', name: 'Cisco Nexus 9504 Core Switch',  u: 7, kw: 4.5, depth: 'deep', highDensityBoost: true,
    chassis: '#334155', bezel: '#162032', accent: '#38BDF8', pattern: 'core_chassis_4', badge: 'NEXUS 9504', led: '#22C55E',
    desc: 'Khung Chassis khổng lồ, 4 khe cắm card mạng ngang chứa hàng trăm cổng quang.' },
  { stt: 42, id: 'dev_42', brand: 'Fortinet',    cat: 'network', name: 'Fortinet FortiGate 600F',       u: 1, kw: 0.2, depth: 'mid',
    chassis: '#CBD5E1', bezel: '#E2E8F0', accent: '#DC2626', pattern: 'fortigate', badge: 'FORTIGATE', led: '#22C55E',
    desc: 'Vỏ trắng/bạc đặc trưng Fortinet, 24 cổng mạng, logo khiên đỏ góc trái.' },
  { stt: 38, id: 'dev_38', brand: 'Juniper',     cat: 'network', name: 'Juniper MX204 Router',          u: 1, kw: 0.3, depth: 'mid',
    chassis: '#334155', bezel: '#1E293B', accent: '#22C55E', pattern: 'router_mx204', badge: 'MX204', led: '#22C55E',
    desc: 'Vỏ xám đậm, ít cổng hơn (4 cổng 100G + 8 cổng 10G), có khe gió lớn.' },
  { stt: 37, id: 'dev_37', brand: 'Juniper',     cat: 'network', name: 'Juniper QFX5120-48Y',           u: 1, kw: 0.5, depth: 'mid',
    chassis: '#1E293B', bezel: '#111827', accent: '#84CC16', pattern: 'ports_48_rj45', badge: 'JUNIPER', led: '#84CC16',
    desc: 'Vỏ đen/xám, 48 cổng SFP28, 8 cổng QSFP28, logo Juniper xanh lá góc trái.' },
  { stt: 46, id: 'dev_46', brand: 'Juniper',     cat: 'network', name: 'Juniper PTX10008 Core Router',  u: 13, kw: 8.0, depth: 'deep', highDensityBoost: true,
    chassis: '#1E293B', bezel: '#0D1524', accent: '#22D3EE', pattern: 'core_chassis_8', badge: 'PTX10008', led: '#22C55E',
    desc: 'Khung Chassis siêu lớn (dùng cho Rack 100kW+), 8 khe cắm dọc/ngang, quạt lớn.' },
  { stt: 41, id: 'dev_41', brand: 'Mellanox',    cat: 'network', name: 'Mellanox Spectrum-3 Switch',    u: 1, kw: 0.8, depth: 'mid',
    chassis: '#18181B', bezel: '#0F172A', accent: '#3B82F6', pattern: 'ports_36_qsfp', badge: 'SPECTRUM3', led: '#38BDF8',
    desc: 'Vỏ đen, 32 cổng QSFP-DD, tay nắm tai rack màu xanh dương.' },
  { stt: 40, id: 'dev_40', brand: 'NVIDIA',      cat: 'network', name: 'NVIDIA Quantum-2 InfiniBand',   u: 1, kw: 1.2, depth: 'mid', highDensityBoost: true,
    chassis: '#111827', bezel: '#090D16', accent: '#84CC16', pattern: 'ports_64_osfp', badge: 'QUANTUM-2', led: '#22C55E',
    desc: 'Vỏ đen nhám, 64 cổng OSFP tốc độ cao (cho AI Cluster), đèn LED xanh lá.' },
  { stt: 43, id: 'dev_43', brand: 'Palo Alto',   cat: 'network', name: 'Palo Alto PA-3410 Firewall',    u: 1, kw: 0.3, depth: 'mid',
    chassis: '#334155', bezel: '#1E293B', accent: '#F97316', pattern: 'paloalto', badge: 'PA-3410', led: '#22C55E',
    desc: 'Vỏ xám đậm, dải cam đặc trưng Palo Alto, 12 cổng đồng + 8 cổng quang.' },

  // ===================== NHÓM 5: PHỤ TRỢ & CHE GIÓ (A -> B -> P) =====================
  { stt: 47, id: 'dev_47', brand: 'APC',            cat: 'aux', name: 'APC Smart-UPS 5kVA',              u: 3, kw: 0.5, depth: 'deep', unlimited: true,
    chassis: '#111827', bezel: '#0B0F17', accent: '#0EA5E9', pattern: 'apc_ups', badge: 'APC 5kVA', led: '#38BDF8',
    desc: 'Mặt đen nhám, màn hình LCD hiển thị % pin màu xanh dương, nút nguồn lớn.' },
  { stt: 49, id: 'dev_49', brand: 'Blanking Panel', cat: 'aux', name: 'Blanking Panel 1U (Tấm che gió)', u: 1, kw: 0.0, depth: 'panel', unlimited: true,
    chassis: '#111827', bezel: '#171F2E', accent: '#475569', pattern: 'blanking', badge: 'BLANK 1U', led: null,
    desc: 'Tấm nhựa/kim loại đen trơn có tay cầm nhỏ — Dùng để lấp kín khe hở 1U.' },
  { stt: 50, id: 'dev_50', brand: 'Blanking Panel', cat: 'aux', name: 'Blanking Panel 2U (Tấm che gió)', u: 2, kw: 0.0, depth: 'panel', unlimited: true,
    chassis: '#111827', bezel: '#171F2E', accent: '#475569', pattern: 'blanking', badge: 'BLANK 2U', led: null,
    desc: 'Tấm nhựa/kim loại đen trơn bản rộng — Dùng để lấp kín khe hở 2U.' },
  { stt: 48, id: 'dev_48', brand: 'Patch Panel',    cat: 'aux', name: 'Patch Panel Cáp quang 24-Port',   u: 1, kw: 0.0, depth: 'panel', unlimited: true,
    chassis: '#0F172A', bezel: '#111827', accent: '#06B6D4', pattern: 'fiber_patch_24', badge: 'FIBER 24P', led: '#06B6D4',
    desc: 'Thanh kim loại đen có 24 đầu nối quang màu xanh dương/xanh lá (giúp lấp chỗ trống).' }
];

// Dynamically compute exact device counts per category
window.DCM.CATEGORIES = [
  { id: 'ai_gpu',  index: 1, name: 'AI & GPU', accent: '#E30613' },
  { id: 'compute', index: 2, name: 'Compute',  accent: '#0284C7' },
  { id: 'storage', index: 3, name: 'Storage',  accent: '#2563EB' },
  { id: 'network', index: 4, name: 'Network',  accent: '#0369A1' },
  { id: 'aux',     index: 5, name: 'Phụ trợ',  accent: '#0EA5E9' }
].map(c => Object.assign({}, c, {
  count: window.DCM.CATALOG_50.filter(d => d.cat === c.id).length
}));

window.DCM.getEffectiveKw = function (device, targetKw, powerMode) {
  if (!device || device.kw === 0) return 0;
  if (powerMode === 'exhibition_boost' && targetKw >= 50 && device.highDensityBoost) {
    let mult = 1.0;
    if (targetKw === 50) mult = 2.0;
    else if (targetKw === 100) mult = 3.5;
    else if (targetKw >= 120) mult = 4.2;
    else mult = targetKw / 30;
    return Math.round(device.kw * mult * 10) / 10;
  }
  return device.kw;
};
