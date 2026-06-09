// Mock data for Saigon Motor Record Management System

export const SERVICES = [
  {
    id: "sang_ten_thong_thuong",
    name: "Sang tên đổi chủ thông thường",
    categories: {
      "Xe máy": { serviceFee: 3000000, stateFee: "1% trước bạ + lệ phí biển mới" },
      "Ô tô": { serviceFee: 5000000, stateFee: "2% trước bạ + lệ phí biển mới" }
    },
    checklist: [
      "Hợp đồng mua bán công chứng",
      "Đăng ký xe gốc (Cà vẹt gốc)",
      "Biển số xe cũ",
      "CCCD bên bán & bên mua",
      "05 bộ bản chà số khung/số máy"
    ],
    description: "Mua xe cũ, 2 bên hợp tác, có đủ hợp đồng mua bán công chứng."
  },
  {
    id: "sang_ten_nhieu_doi_chu",
    name: "Sang tên qua nhiều đời chủ",
    categories: {
      "Xe máy": { serviceFee: 8000000, stateFee: "Trước bạ + phí biển mới + phạt chậm sang tên" },
      "Ô tô": { serviceFee: 20000000, stateFee: "Trước bạ + phí biển mới + phạt chậm sang tên" }
    },
    checklist: [
      "Đăng ký gốc & biển số xe",
      "Giấy mua bán viết tay (nếu có)",
      "CCCD người đang sử dụng xe",
      "Bản cam kết nguồn gốc xe hợp pháp"
    ],
    description: "Mua qua giấy tay, mất liên lạc với chủ cũ đứng tên trên đăng ký."
  },
  {
    id: "rut_ho_so_goc",
    name: "Rút hồ sơ gốc / Đổi đăng ký (chuyển vùng)",
    categories: {
      "Xe máy": { serviceFee: 1700000, stateFee: "Miễn phí lệ phí thu hồi" },
      "Ô tô": { serviceFee: 2800000, stateFee: "Miễn phí lệ phí thu hồi" }
    },
    checklist: [
      "Giấy khai thu hồi đăng ký, biển số",
      "Đăng ký xe gốc (Cà vẹt gốc)",
      "Biển số xe cũ",
      "CCCD chủ sở hữu",
      "02 bản chà số khung/số máy"
    ],
    description: "Đổi tỉnh cư trú (chỉ làm khi có nhu cầu đổi biển) hoặc rút cho người khác."
  },
  {
    id: "dang_ky_xe_moi",
    name: "Đăng ký xe mới xuất xưởng",
    categories: {
      "Xe máy": { serviceFee: 500000, stateFee: "Lệ phí trước bạ (2%-12%) + phí cấp biển" },
      "Ô tô": { serviceFee: 500000, stateFee: "Lệ phí trước bạ (2%-12%) + phí cấp biển" }
    },
    checklist: [
      "Hóa đơn VAT từ đại lý",
      "Phiếu kiểm tra chất lượng xuất xưởng (KCS)",
      "Bản chà số khung số máy từ hãng",
      "CCCD chủ xe"
    ],
    description: "Xe mới đập hộp, cần lo trọn gói từ nộp thuế đến bấm biển."
  },
  {
    id: "thu_hoi_xe",
    name: "Thu hồi xe hết niên hạn/hư hỏng",
    categories: {
      "Xe máy": { serviceFee: 2000000, stateFee: "Miễn phí" },
      "Ô tô": { serviceFee: 3000000, stateFee: "Miễn phí" }
    },
    checklist: [
      "Đăng ký xe gốc (Cà vẹt)",
      "Biển số xe",
      "Giấy khai thu hồi"
    ],
    description: "Xe quá đát, tai nạn hỏng nặng, vứt bỏ cần thu hồi để tránh bị phạt."
  },
  {
    id: "doi_mau_son",
    name: "Xin đổi màu sơn xe",
    categories: {
      "Xe máy": { serviceFee: 1500000, stateFee: "Phí cấp lại cà vẹt mới (30.000đ - 50.000đ)" },
      "Ô tô": { serviceFee: 3000000, stateFee: "Phí cấp lại cà vẹt mới (30.000đ - 50.000đ)" }
    },
    checklist: [
      "Cà vẹt gốc",
      "CCCD chủ xe",
      "Giấy khai đăng ký xe (tích đổi màu sơn)"
    ],
    description: "Thay đổi màu sơn, dán decal toàn bộ xe hợp phong thủy."
  },
  {
    id: "bien_so_dau_gia",
    name: "Đăng ký biển số trúng đấu giá",
    categories: {
      "Xe máy": { serviceFee: 2000000, stateFee: "Lệ phí cấp biển số" },
      "Ô tô": { serviceFee: 3500000, stateFee: "Lệ phí cấp biển số" }
    },
    checklist: [
      "Giấy xác nhận trúng đấu giá biển số",
      "Hồ sơ gốc của xe / Hóa đơn mua bán",
      "Chứng từ nộp lệ phí trước bạ"
    ],
    description: "Gắn biển số VIP vừa trúng đấu giá lên xe mới hoặc xe cũ."
  },
  {
    id: "xoa_the_chap",
    name: "Xóa thế chấp (Giải chấp) Ngân hàng",
    categories: {
      "Xe máy": { serviceFee: 500000, stateFee: "Miễn phí" },
      "Ô tô": { serviceFee: 700000, stateFee: "Miễn phí" }
    },
    checklist: [
      "Đơn xóa thế chấp (Ngân hàng cấp)",
      "Cà vẹt gốc (Ngân hàng trả sau tất toán)",
      "CCCD chủ xe"
    ],
    description: "Tất toán xong khoản vay mua xe, cần rút cà vẹt gốc và xóa thế chấp."
  },
  {
    id: "cap_lai_cavet",
    name: "Cấp lại Đăng ký xe (Cà vẹt) bị mất",
    categories: {
      "Xe máy": { serviceFee: 1200000, stateFee: "Phí cấp lại cà vẹt mới (30.000đ - 50.000đ)" },
      "Ô tô": { serviceFee: 2000000, stateFee: "Phí cấp lại cà vẹt mới (30.000đ - 50.000đ)" }
    },
    checklist: [
      "Giấy khai cớ mất (có xác nhận Công an hoặc cam kết tự chịu trách nhiệm)",
      "CCCD chủ xe"
    ],
    description: "Mất ví, rơi giấy tờ, hoặc cà vẹt cũ rách nát cần xin cấp lại."
  },
  {
    id: "doi_bien_vang",
    name: "Đổi biển số Vàng (Kinh doanh VT)",
    categories: {
      "Ô tô": { serviceFee: 2500000, stateFee: "Phí đổi biển (150.000đ)" }
    },
    checklist: [
      "Cà vẹt gốc & biển số cũ",
      "CCCD chủ xe hoặc Giấy phép KD vận tải",
      "Quyết định thu hồi phù hiệu (nếu đổi từ vàng về trắng)"
    ],
    description: "Chạy dịch vụ (grab, taxi) hoặc nghỉ chạy muốn đổi về biển trắng."
  },
  {
    id: "hoan_cai_xe",
    name: "Hoán cải / Cải tạo xe",
    categories: {
      "Ô tô": { serviceFee: 4000000, stateFee: "Phí thẩm định + Lệ phí cấp đổi cà vẹt" }
    },
    checklist: [
      "Cà vẹt & Sổ đăng kiểm gốc",
      "Hồ sơ thiết kế cải tạo xe (đã được duyệt)",
      "Biên bản nghiệm thu từ Gara cải tạo"
    ],
    description: "Thay đổi kết cấu (thêm bửng nâng, tháo ghế, làm mobihome)."
  },
  {
    id: "thay_khung_may",
    name: "Thay tổng thành Máy / Khung",
    categories: {
      "Ô tô": { serviceFee: 7000000, stateFee: "Phí cấp đổi cà vẹt mới (30.000đ - 50.000đ)" }
    },
    checklist: [
      "Cà vẹt gốc",
      "Hóa đơn VAT máy mới / Tờ khai HQ máy nhập HOẶC Giấy thu hồi từ xe bãi"
    ],
    description: "Xe hỏng máy/khung, mua đồ mới hoặc tháo xe bãi lắp ráp sang."
  }
];

export const INITIAL_RECORDS = [
  {
    id: "HS-20260428-114338",
    createdAt: "2026-04-28",
    category: "Xe",
    customerName: "Phan Trường Vinh",
    phone: "79077004005",
    source: "Zalo",
    vehicleType: "Ô tô",
    vehicleInfo: {
      brand: "TOYOTA",
      model: "YARIS E",
      plateNumber: "51G-520.53",
      inspectionNo: "5002S-111533",
      engineNo: "2NR5139425",
      frameNo: "MR2K29F31H1091853",
      year: 2017,
      origin: "Thái Lan (Nhập khẩu)",
      capacity: "1496cc",
      color: "Trắng",
      registeredAt: "2017-05-12",
      inspectionExpiry: "2026-06-09",
      ownersCount: 2,
      isOwner: false,
      notes: "Sang tên thừa kế từ mẹ qua con, đã quá hạn đăng ký sang tên 30 ngày."
    },
    serviceId: "sang_ten_thong_thuong",
    serviceName: "Sang tên thừa kế + Cà số + Hỗ trợ phạt nhanh",
    priceQuote: 11000000,
    stateFee: 200000,
    serviceFee: 5000000,
    penalties: 5300000,
    extraCosts: 500000, // Cà số khung số máy
    discount: 0,
    paidAmount: 5500000, // 50% deposit
    status: "Tư vấn báo giá",
    risk: "Vàng",
    riskReasons: ["Sang tên thừa kế cần xác minh chứng từ thụ hưởng", "Đã quá hạn đăng ký 30 ngày phát sinh phạt"],
    assignee: "Định",
    completedAt: null,
    notes: "Cơ cấu giá: Dịch vụ sang tên 5.000.000 + Cà số 500.000 + Lệ phí biển 200.000 + Phạt chậm sang tên + hỗ trợ phạt nhanh 5.300.000đ.",
    checklist: [
      { label: "CCCD người nhận thừa kế (bản gốc đối chiếu)", checked: true },
      { label: "Văn bản khai nhận di sản thừa kế (công chứng)", checked: true },
      { label: "Giấy chứng nhận đăng ký xe bản gốc (Cà vẹt)", checked: true },
      { label: "Biển số xe cũ", checked: false },
      { label: "Bản chà số khung, số máy (05 bộ)", checked: false }
    ],
    documents: [
      { type: "cavet", name: "Đăng ký xe Toyota Yaris 51G-520.53.jpg", url: "https://images.unsplash.com/photo-1558441719-ff34b0524a24?w=500&auto=format&fit=crop" },
      { type: "cccd", name: "CCCD Phan Truong Vinh.jpg", url: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500&auto=format&fit=crop" }
    ]
  },
  {
    id: "HS-20260510-029381",
    createdAt: "2026-05-10",
    category: "Xe",
    customerName: "Nguyễn Văn Hùng",
    phone: "0912345678",
    source: "Facebook",
    vehicleType: "Xe máy",
    vehicleInfo: {
      brand: "HONDA",
      model: "VISION",
      plateNumber: "60AL-076.90",
      inspectionNo: "N/A",
      engineNo: "JF68E-0129384",
      frameNo: "RLHJF680-G029348",
      year: 2021,
      origin: "Việt Nam",
      capacity: "110cc",
      color: "Đỏ Đen",
      registeredAt: "2021-08-15",
      inspectionExpiry: "N/A",
      ownersCount: 1,
      isOwner: true,
      notes: "Mua lại chính chủ, đầy đủ hợp đồng mua bán công chứng, xe Biên Hòa."
    },
    serviceId: "sang_ten_thong_thuong",
    serviceName: "Sang tên đổi chủ thông thường - Xe máy",
    priceQuote: 3000000,
    stateFee: 150000, // Lệ phí biển
    serviceFee: 3000000,
    penalties: 0,
    extraCosts: 0,
    discount: 200000,
    paidAmount: 2800000,
    status: "Hoàn thành",
    risk: "Xanh",
    riskReasons: [],
    assignee: "NV Sale 1",
    completedAt: "2026-05-15",
    notes: "Hồ sơ sạch, khách được chiết khấu 200k do là khách quen.",
    checklist: [
      { label: "Hợp đồng mua bán công chứng", checked: true },
      { label: "Đăng ký xe gốc (Cà vẹt gốc)", checked: true },
      { label: "Biển số xe cũ", checked: true },
      { label: "CCCD bên bán & bên mua", checked: true },
      { label: "05 bộ bản chà số khung/số máy", checked: true }
    ],
    documents: [
      { type: "cavet", name: "Cavet Vision 60AL-076.90.jpg", url: "https://images.unsplash.com/photo-1558441719-ff34b0524a24?w=500&auto=format&fit=crop" },
      { type: "contract", name: "HDMB Cong Chung vision.pdf", url: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500&auto=format&fit=crop" }
    ]
  },
  {
    id: "HS-20260601-081734",
    createdAt: "2026-06-01",
    category: "Xe",
    customerName: "Trần Thị Thu Phương",
    phone: "0988776655",
    source: "Khách giới thiệu",
    vehicleType: "Ô tô",
    vehicleInfo: {
      brand: "MERCEDES-BENZ",
      model: "C200",
      plateNumber: "30F-992.38",
      inspectionNo: "2903S-992384",
      engineNo: "274920-3029482",
      frameNo: "WDD205042-1F293849",
      year: 2018,
      origin: "Việt Nam (Lắp ráp)",
      capacity: "1991cc",
      color: "Đen",
      registeredAt: "2018-11-20",
      inspectionExpiry: "2027-02-15",
      ownersCount: 4,
      isOwner: false,
      notes: "Mua qua tay 3 đời không hợp đồng công chứng, mất đăng ký xe gốc, xe đang đăng ký biển Hà Nội, chủ hiện tại ở Biên Hòa."
    },
    serviceId: "sang_ten_nhieu_doi_chu",
    serviceName: "Sang tên nhiều đời + Cấp lại cavet + Rút hồ sơ HN",
    priceQuote: 25000000,
    stateFee: 1200000,
    serviceFee: 20000000,
    penalties: 3800000,
    extraCosts: 0,
    discount: 0,
    paidAmount: 12500000,
    status: "Tiếp nhận xử lý",
    risk: "Đỏ",
    riskReasons: [
      "Không có Cà vẹt gốc (mất đăng ký)",
      "Mua bán qua nhiều đời chủ bằng giấy tay không công chứng",
      "Rút hồ sơ gốc ngoại tỉnh (Hà Nội về Đồng Nai) có nguy cơ vướng tranh chấp"
    ],
    assignee: "NV Sale 2",
    completedAt: null,
    notes: "Đang tiến hành xác minh lịch sử sang tay và làm cớ mất cà vẹt tại CA phường nơi đăng ký cũ.",
    checklist: [
      { label: "Giấy cớ mất Cà vẹt có xác nhận Công an", checked: false },
      { label: "Đăng ký gốc & biển số cũ (Chỉ có biển số, thiếu đăng ký)", checked: false },
      { label: "Giấy tờ mua bán viết tay của các đời chủ trước", checked: true },
      { label: "CCCD người đang sử dụng xe hiện tại", checked: true },
      { label: "Bản cam kết nguồn gốc xe (Saigon Motor soạn)", checked: true },
      { label: "Bản chà số khung, số máy", checked: false }
    ],
    documents: [
      { type: "handwritten_paper", name: "Giấy mua bán tay đời 3.jpg", url: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500&auto=format&fit=crop" },
      { type: "cccd", name: "CCCD Thu Phuong.jpg", url: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=500&auto=format&fit=crop" }
    ]
  },
  {
    id: "HS-20260605-092138",
    createdAt: "2026-06-05",
    category: "Xe",
    customerName: "Lê Hoàng Nam",
    phone: "0903332211",
    source: "Zalo",
    vehicleType: "Xe máy",
    vehicleInfo: {
      brand: "YAMAHA",
      model: "EXCITER 150",
      plateNumber: "59T1-998.43",
      inspectionNo: "N/A",
      engineNo: "G3D4E-092384",
      frameNo: "RLCSG3D4-098234",
      year: 2019,
      origin: "Việt Nam",
      capacity: "150cc",
      color: "Xanh GP",
      registeredAt: "2019-06-18",
      inspectionExpiry: "N/A",
      ownersCount: 2,
      isOwner: false,
      notes: "Rút hồ sơ gốc từ TP.HCM về Biên Hòa, Đồng Nai. Đã có hợp đồng ủy quyền công chứng."
    },
    serviceId: "rut_ho_so_goc",
    serviceName: "Rút hồ sơ gốc - Xe máy (TP.HCM -> Đồng Nai)",
    priceQuote: 1700000,
    stateFee: 0,
    serviceFee: 1700000,
    penalties: 0,
    extraCosts: 0,
    discount: 0,
    paidAmount: 850000,
    status: "Chờ cơ quan Công an",
    risk: "Vàng",
    riskReasons: ["Hồ sơ gốc tại TP.HCM cần rút trực tiếp tại PC08 Nơ Trang Long"],
    assignee: "Định",
    completedAt: null,
    notes: "Đã nộp giấy thu hồi biển số/đăng ký tại Công an Quận 1, chờ ngày hẹn trả hồ sơ gốc (thường là 2-3 ngày làm việc).",
    checklist: [
      { label: "Giấy khai thu hồi đăng ký, biển số", checked: true },
      { label: "Đăng ký xe gốc (Cà vẹt gốc)", checked: true },
      { label: "Biển số xe cũ (Đã nộp lại)", checked: true },
      { label: "Hợp đồng ủy quyền/CCCD", checked: true },
      { label: "02 bản chà số khung/số máy", checked: true }
    ],
    documents: [
      { type: "receipt", name: "Giấy hẹn trả hồ sơ CAQ1.jpg", url: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500&auto=format&fit=crop" }
    ]
  },
  {
    id: "HS-20260608-102934",
    createdAt: "2026-06-08",
    category: "Xe",
    customerName: "Công ty CP Newtecons",
    phone: "02835140888",
    source: "Điện thoại",
    vehicleType: "Ô tô",
    vehicleInfo: {
      brand: "FORD",
      model: "RANGER WILDTRAK",
      plateNumber: "51D-991.11",
      inspectionNo: "5003S-092834",
      engineNo: "P5AT-0928349",
      frameNo: "MNBUMFF4-092834",
      year: 2020,
      origin: "Thái Lan",
      capacity: "3198cc",
      color: "Cam",
      registeredAt: "2020-03-24",
      inspectionExpiry: "2026-09-24",
      ownersCount: 1,
      isOwner: true,
      notes: "Tất toán vay mua xe tại BIDV, cần xóa thế chấp gấp trên hệ thống Đăng ký giao dịch bảo đảm (Nghị định 99/2022) để sang tên cho bên mua mới."
    },
    serviceId: "xoa_the_chap",
    serviceName: "Xóa thế chấp (Giải chấp) Ngân hàng - Ô tô",
    priceQuote: 700000,
    stateFee: 0,
    serviceFee: 700000,
    penalties: 0,
    extraCosts: 0,
    discount: 0,
    paidAmount: 700000,
    status: "Tiếp nhận xử lý",
    risk: "Xanh",
    riskReasons: [],
    assignee: "NV Sale 1",
    completedAt: null,
    notes: "Ngân hàng đã trả cà vẹt gốc và thông báo giải chấp điện tử, cần nộp hồ sơ giấy xóa đăng ký bảo đảm để lấy kết quả sau 4h.",
    checklist: [
      { label: "Đơn xóa đăng ký biện pháp bảo đảm (mẫu 03a)", checked: true },
      { label: "Thông báo xóa thế chấp của Ngân hàng BIDV", checked: true },
      { label: "Cà vẹt gốc của xe", checked: true },
      { label: "CCCD/Giấy giới thiệu công ty", checked: true }
    ],
    documents: [
      { type: "cavet", name: "Cà vẹt gốc Ranger 51D-991.11.jpg", url: "https://images.unsplash.com/photo-1558441719-ff34b0524a24?w=500&auto=format&fit=crop" },
      { type: "bank_doc", name: "Thong bao giai chap BIDV.pdf", url: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=500&auto=format&fit=crop" }
    ]
  }
];
