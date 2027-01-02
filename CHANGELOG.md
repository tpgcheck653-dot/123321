## v83 — Khay rỗng từ kho chạy ra, gặp hành lý tại Loader (2D)
- Sơ đồ MFD 2D: khay rỗng xuất phát từ kho khay trống, qua bộ tách chồng khay, chạy tới Loader đồng thời với hành lý và hai bên gặp nhau tại Loader.

## v82 — Khay chờ tại Loader trên sơ đồ 2D
- Sơ đồ MFD 2D: trước khi hành lý tới Loader có một khay rỗng từ bộ tách chồng khay chạy tới Loader và chờ, kèm nhãn "Khay chờ đến Loader".

## v81 — Khay trống đi thẳng, bỏ khúc cua chưa có
- Sơ đồ MFD 2D: bỏ đoạn nối chữ U ở cuối đường Upper Loop West (chưa xây), khay trống đi thẳng tiếp rồi tới kho khay.

## v80 — Khay chờ tại Loader
- Trước khi hành lý được nạp, thêm một khay rỗng chạy từ bộ tách chồng khay (khu khay trống) tới Loader và chờ nhận hành lý, có dòng chú thích trên thanh thông báo.

## v79 — ICS 3D dựng lại từ file IFC
- Hình khối 3D lấy từ file IFC (khoảng 148 nghìn đối tượng), có màu thật theo file gốc, đủ băng tải, thiết bị, sàn, cầu thang; bỏ phần chữ mô hình để nhẹ.
- Chia 88 ô nhỏ (khoảng 20 MB), tải dần từ gần ra xa, đã giảm số tam giác còn khoảng 1,9 triệu.
- Nhãn, đường vẽ, tìm kiếm và luồng hành lý giữ nguyên; nếu không tải được IFC thì dùng lại mô hình cũ.


## v78 — Khay trống về kho theo đảo xuất phát
- Khay của đảo phía West (A đến E) luôn về kho West, đảo phía East (F đến J) luôn về kho East, dù hành lý dỡ ở băng chuyền nào. Nối chuyến tính theo Loader. Riêng J 1, J 2 và Reconciliation Domestic về kho nằm sát bên. Áp dụng cho cả 2D và 3D.

## v77 — Khay trống rẽ tắt sau C10 và C14
- Trang 2D nối hai đoạn rẽ tắt: khay trống từ C8, C9, C10 rẽ xuống sau C10 rồi về thẳng cụm xếp khay West; C14, C15, C16 đối xứng về East. Đoạn này có trong mô hình 3D NWD, MFD chỉ vẽ nét đứt.

## v76 — Khay trống về đúng kho từng bên
- Mỗi bên có kho chứa khay riêng: khay dỡ ở phía West về kho West, phía East về kho East (cả 2D và 3D). Trước đó trang chọn kho theo đường ngắn nhất nên có khay chạy sang bên kia.

## v75 — Luồng hành lý theo MFD BHS Revised 10/12/2026
- Sơ đồ 2D cập nhật theo bản mới: cụm C5 đến C7, đường ra MES, nối chuyến soi CIS, hành lý đến bỏ soi cấp 2, đảo trả 1 và 2 không có CIS, bỏ OOG nối chuyến nội địa.
- Đảo hành lý mang tên A đến J, chọn được từng quầy A1 đến J14 (4 quầy đầu mỗi dãy là Self Bag Drop), ở cả trang 2D và 3D.
- Sau khi dỡ hành lý, khay trống chạy tiếp về kho chứa khay; có thể chọn dừng, hoặc về kho rồi cấp lại cho Loader.
- Tình huống CIS nghi ngờ: kiểm tại BIT, đối chiếu với khách, đạt mới cho đi tiếp.

## v74 — ICS 3D: hiển thị liền mạch, đủ kịch bản như bản 2D
- Chế độ mặc định "Hiển thị: liền mạch": ẩn khối bao trắng và chi tiết rời, nối kín khe giữa các đoạn băng, chỉ giữ nhãn mã đoạn. Nút này đổi được về "như file gốc" hoặc "hiện mọi khối bao".
- Luồng 3D có đủ kịch bản như trang 2D: hành lý đi, nối chuyến, đến, OOG; BIT, H/L/W, LC/ME, MES, EDS L3, BIS L4, Reconciliation, Destruction; thêm điểm đến J 1.1 đến J 5, Reconciliation Domestic và vòng khay rỗng.
- Tuyến 3D tìm trực tiếp trên mạng băng tải của mô hình (`ics/route3d.js`), thay các đoạn nối gần đúng của v72. Chặng không có trong NWD chạy trên sơ đồ MFD ngay trong khung.

## v73 — Luồng hành lý 2D theo MFD
- Trang mới `ics/luong-2d/`: hành lý chạy trên sơ đồ MFD (check-in, nối chuyến, hành lý đến, OOG), hiện từng thiết bị đi qua kèm mã trạm và khu vực, có các tình huống soi chiếu và vòng khay rỗng.
- Thêm thẻ "Luồng hành lý 2D" trong mục BHS và nút chuyển "Mô hình 3D / Luồng 2D (MFD)" ở trang ICS.

## v72 — Luồng hành lý ICS: tình huống đặc biệt
- Luồng hành lý có thêm nhánh MES (không đọc được nhãn, chọn đảo MES West hoặc East) và nhánh EDS L3, hành lý rẽ khỏi loop rồi nhập lại và đi tiếp tới đảo chất.
- Thêm các trường hợp H/L/W, Rush Bag, OOG, FLS theo MFD.
- Chặng trước Loader có hình đảo check-in CI01 đến CI08 cắt từ MFD để minh họa.
- Giảm độ phân giải khi xoay trên máy cảm ứng để bớt giật.

## v71 — Quản lý FDR trong ASE
- Hệ thống ASE có thêm thẻ "Quản lý FDR" chứa toàn bộ phần quản lý 32 FDR (hồ sơ tủ, cổng mạng, dây cáp, mô phỏng đấu dây, báo cáo PDF) tại `ase/fdr/`.

## v70 — Trang ICS cùng bố cục web chính
- Trang ics/ dùng cùng bố cục web chính: ảnh nhà ga, logo ACV, tên Trung tâm và Đội ở giữa, khung trắng bo góc đè lên ảnh (nút quay về BHS, ô tìm, nút lọc cao độ, khung mô hình 3D và bảng thông tin), chân trang. Mô hình 3D giữ nguyên.

## v69 — Mục ICS trong BHS
- Thêm thẻ "Định vị băng tải ICS" vào mục BHS, mở trang ics/ (mô hình 3D, luồng hành lý).

## v68 — Mèo tổng hợp câu trả lời
- Mèo trả lời bằng một đoạn "Trả lời nhanh" tổng hợp từ dữ liệu (thiết bị HVAC, phòng AHU/bơm/FLB, thiết bị BHS, thiết bị điện) trước phần thẻ chi tiết.
- Nút Claude gửi kèm dữ liệu tra cứu để Mèo AI tổng hợp, không trích nguyên văn.
- Sửa vị trí ảnh cắt phòng FLB trên bản đồ stand.

## v67 — Phòng FLB trên bản đồ stand
- 20 phòng AHU cầu ống lồng (FLB-01..09, FLB-22..32) có vị trí trên bản đồ stand 01-32 (theo tọa độ VDGS của từng stand).

## v66 — Mô hình 3D bơm
- Trang phòng bơm: mô hình 3D xoay được cho từng nhóm bơm SCWP (theo kW, cỡ cửa hút/đẩy), chế độ cặp chạy + dự phòng. Three.js nằm trong js/lib (chạy offline).

## v65 — Phòng bơm + bản vẽ rõ hơn (MVAC-VOLUME_02)
- Bản vẽ 11 tờ PHÂN VÙNG HVAC dựng lại từ file vector, nhãn thiết bị định vị chính xác.
- Thêm bản vẽ phòng kỹ thuật (mặt bằng, 3D, mặt cắt) vào từng phòng AHU.
- Mục mới Phòng bơm (M-GF-L03 SCWP-2, M-GF-R02 SCWP-1): vị trí từng bơm, thông số, bản scan hồ sơ.

## v64
- Bỏ hẳn cuộn về đầu trang khi bấm: chặn mọi cuộn tự động, chỉ đưa phần chi tiết vừa mở vào khung nhìn khi nó nằm ngoài màn hình. Giữ nguyên vị trí cuộn khi mở/đóng mục.

## v63b
- Sửa gốc lỗi bấm chuột nhảy lên đầu trang (mọi tab): sự kiện click trên body gọi lại sysgo() làm cuộn lên đầu.

## v63
- HVAC: thêm khung 'Vị trí thực tế' (1.420 phòng/khu vực từ bản vẽ kiến trúc Architecture-2), tìm theo tên hoặc mã phòng, bấm ra tờ phân vùng HVAC của tầng. Phân vùng AHU vẫn theo bản vẽ phân vùng cũ.

## v62
- HVAC: gõ vào ô tìm hiện danh sách tên thiết bị xổ xuống (mũi tên, Enter, bấm chọn).
- Bấm vào thiết bị/kết quả không còn cuộn trang lên đầu (HVAC, BHS, thang, điện).

## v61
- Gắn 66 AHU/PAU vào các tờ PHÂN VÙNG HVAC (2:5–2:15) kèm vị trí nhãn, ví dụ AHU-205; tờ phân vùng được xếp lên đầu.
- Sửa vị trí 8 phòng AHU trên bản vẽ tổng thể.

# Nhật ký thay đổi

## v60 - Phòng kỹ thuật AHU và thiết bị trong phòng
- Nguồn: danh sách "Thiết bị trong phòng AHU" (26.10.04) và bản vẽ HVAC_ROOM (LTIA1-PTB-M-ME-GF/1F/2F/3F-00-2100).
- 511 dòng thiết bị gắn với 55 phòng (M-GF-xxx, M-1F-xxx, M-2F-xxx, M-3F-xxx, FLB-xx), kèm Zone, nhà thầu xây dựng, tồn tại cần xử lý. Thêm 83 thiết bị chưa có trong bảng kê HVAC (SEF, LPF, SPF, FAF...).
- HVAC: chi tiết thiết bị có thêm Phòng AHU, Zone/nhà thầu, tồn tại; bản vẽ phòng AHU xếp đầu tiên, khoanh vị trí phòng (đầu mũi tên chỉ từ nhãn phòng). Mới: mục "Phòng kỹ thuật AHU" liệt kê phòng theo tầng, bấm để xem thiết bị trong phòng và bản vẽ.
- Mèo: gõ mã thiết bị hiện phòng AHU và ảnh cắt bản vẽ có khoanh; gõ mã phòng (ví dụ M-GF-C01) hiện thẻ phòng và danh sách thiết bị.

## v59 - Màn chào của Mèo gọn
- Giữ ảnh Mèo, bỏ đoạn hướng dẫn dài; còn 1 câu chào, 4 mã gợi ý và 2 câu hỏi dự án.

## v58 - Mèo AI gọn hơn
- Câu trả lời chỉ hiện 1 thẻ chính, các kết quả khác thành nút gợi ý để bấm.
- Mỗi thẻ chỉ hiện 2 mục đầu, phần còn lại thu vào nút "Xem thêm"; dòng nguồn ẩn khi thu gọn.
- Sửa lỗi bấm trong Bản đồ GPU bị nhảy lên đầu trang: giữ nguyên vị trí cuộn. Đổi tab trong hệ ASE cũng không còn kéo trang lên đầu.
- Khi tài liệu không có hoặc chỉ có đoạn trích, Mèo thêm nút "Hỏi Claude, có tra internet" mở trang Mèo LTIA AI (dùng Claude của chính bạn, có nguồn).
- Câu hỏi tự do: 2 đoạn trích sổ tay thay vì 3-4, mỗi đoạn ngắn hơn.

## v57 - Vị trí gắn GPU trên 32 FLB
- Quy cách: các bãi MARS (2, 4, 5, 8, 13, 19, 24, 27, 28, 31) và FLB 15, 17 mỗi nhánh PBB gắn 1 GPU (GPU L1 trên PBB L1, GPU L2 #1 trên PBB L2); 20 bãi còn lại gắn 2 GPU trên PBB L2. Tổng 64 vị trí GPU.
- Tình trạng từng GPU lấy theo báo cáo ASE FLB 25/11/2026.
- Tab PBB: thêm cột "GPU gắn" và mục "GPU gắn trên cầu này" trong hộp thông tin từng cầu.
- Tab GPU: thêm "Bản đồ GPU" (mặt bằng 32 FLB, chấm màu theo tình trạng, lọc L1 / L2 #1 / L2 #2) và trang "Vị trí gắn (32 FLB)".

## v56 - GPU 3D chi tiết hơn
- Bảng điện sau cửa và hộp điều khiển cuộn cáp dựng đúng bố cục ảnh trang 27, 29 của O&M (phủ ảnh thật, linh kiện nổi khối).
- Thêm vít, gioăng, bản lề, khóa cam, nhãn; trống cáp có các vòng cáp và bánh răng; module PM90-4 có cánh tản nhiệt và 6 cáp đánh số; màn hình, nhãn bo mạch; góc nhìn riêng cho từng bộ phận; sửa làm mờ bộ phận không chọn.

## v55 - Tab ASE "Cấp điện GPU 400 Hz" (Skywinder Power)
- ase/gpu: mô hình 3D (vỏ, cửa điện, cầu dao, module PM90-4, bo điều khiển, trống cáp, động cơ, cáp và phích, quạt, lọc), thông số, vận hành, hồ sơ gói 5.10, lịch bảo trì, quy trình thay lọc/cáp/module/quạt, 45 mã lỗi, 13 trang hình trích từ O&M.

## v54 - Ghép cập nhật BHS (21/12/2026)
- devices.json: 8.253 mã (thêm 3.374 mã mới), giữ nguyên tình trạng nghiệm thu `st`/`tg` của 4.879 mã cũ; mã mới đặt "Chưa cập nhật".
- Thêm Network Device Plan (np.json + np/p11-p15.jpg), vị trí tủ điện trên bản vẽ EM (elpos.json), sơ đồ SDS (sds.json).
- Giao diện: bảng thông tin Network Device Plan, danh sách tủ CCC theo khu, điểm đánh dấu trên bản vẽ Plan / SDS / EM; tìm kiếm theo ký hiệu bản vẽ (ka).
- positions.json, electrical.json cập nhật.

## v53
- PWS: thiết bị bên hông làm lại theo ảnh (ống inox dọc vách phải, cút, tri-clamp, van bi, thân RPZ/PRV, đồng hồ áp, thẻ, đầu bầu lọc, hộp nút nhấn, nắp đen đúc ở đầu trục); thêm nút ẩn vách phải và nắp để xem; bố cục tổng thể chỉnh theo ảnh chính diện (hộp điện DANGER giữa phía trên, cuộn thấp sau autowinder, ống đi xuống rồi vòng sang trái).

## v52
- PWS: ống đi xuyên ô cửa autowinder giữa 4 con lăn; autowinder chạy qua lại khi xoay cuộn; thêm động cơ 24VDC + khớp nước + ống bện về đầu trục; đầu nối máy bay làm lại (tấm chắn nylon, van 316, đầu ép); thêm 5 bản vẽ gốc, sơ đồ điện, hồ sơ pháp lý.

## v51
- PWS: quả chặn ống cam làm lại theo ảnh thật (cầu dẹt kẹp quanh ống, có đường ghép và bu lông bên hông, màu cam đậm mờ, nằm trên ống ngay trước khung dẫn hướng).

## v50
- PWS: mô hình 3D chi tiết hơn theo kích thước trong tài liệu O&M (tủ 1030x905x980, trống 578/271/394, quả chặn 5 inch); thêm tab Thông số và vận hành (chuỗi dòng nước, lịch bảo trì, xử lý sự cố, an toàn).

## v49
- ASE: tab Cấp nước PWS: mô hình 3D tủ PWS (13 bộ phận, mở tách rời, kéo ống, xoay cuộn) + thư viện 21 ảnh thực tế (ase/pws).
- Kèm v48: hồ sơ ACMV và cảm biến LBMS ở HVAC, Mèo tra cứu nội dung ACMV.

## v36
- PCA: bo cau, GPU, PWS khoi mo hinh; dung ben trong tu dien theo IPL (mo cua duoc); cuon Air Coil lam lai theo anh thuc te.
- PCA: bam thiet bi hien thong so, anh thuc te tu tai lieu va so do di day (ase/pca/img).
- Dien thoai: sua nut Quan ly de logo, bo loc HVAC tran, tab PCA don chu; the ASE doi thu tu PBB, PCA, VDGS, GPU, PWS.
- Bao ve: js/guard.js (chan copy, khoa ten mien), _headers, robots.txt, noindex, BAN_QUYEN.txt.

## v35
- Hệ ASE thêm tab thứ ba **Cấp khí lạnh PCA** (`ase/pca/index.html`): thông số ITW GSE 3500 và Air Coil AHR-150, tìm mã lỗi (28 nhóm, sổ tay 572.610CB), bảo trì (hằng ngày, hằng tháng, trước mùa làm lạnh/sưởi, đo cách điện RCM), biên bản nghiệm thu T&C, thư viện 24 tài liệu có tìm trong nội dung.
- Vị trí lắp đặt: 44 bộ PCA (32 nhánh L2, 12 nhánh L1) trên mặt bằng, tô màu theo trạng thái báo cáo 20/11/2026; bảng cấu hình theo bản vẽ SDS-0134 (loại PCA, GPU, Air Coil, PWS, cao rotunda, số bản vẽ); bảng tiến độ.
- Mô hình 3D PCA đầy đủ (`ase/pca/model.html`): PCA 210/3, 210/4, 150/2 với module làm lạnh, quạt chính, ống gió, sưởi, tủ điện, cầu, Air Coil, GPU, PWS; rút module, tách rời, kích thước theo bản vẽ.
- Mô hình 3D chỉnh lại theo bản vẽ 10049/10050 và sổ tay hình 3.1: PCA ở đầu thân cầu C, trụ đỡ cách 7,3 m, Air Coil cách 11,4 m, GPU dưới cabin, cửa hút gió ở đầu -X, module ở bốn góc; có thanh chỉnh độ cao cầu.
- Trợ lý hỏi đáp: thẻ PCA theo vị trí, mã lỗi và loại PCA; sửa lỗi nút "Mở trang hệ thống" không bấm được; cải thiện tìm trong sổ tay khi câu hỏi có từ không khớp.
- Tài liệu mới trong `docs/pca/` (~76 MB, mỗi tệp dưới 25 MiB). Chưa đưa bộ cài Service Tool (.msi, setup.exe) lên web.

## v34
- PBB: thêm xem 3D kết cấu thép từ tệp IFC của nhà chế tạo (mã hiệu A2-383 và A3-431), trong cửa sổ chi tiết từng PBB (nút "Kết cấu thép") và trang `ase/pbb/steel.html`.
- Phân loại chi tiết tự động theo hình dạng và kích thước: dầm/cột chính, thanh giằng, bản mã, tấm sàn/vách, chi tiết khối, bu lông/đai ốc. Có thống kê số lượng, khối lượng ước tính, ẩn/hiện từng nhóm, tô màu theo lớp màu Tekla, cắt dọc, độ trong suốt, bấm chi tiết để xem kích thước.
- Hai tệp IFC gốc (~530 MB mỗi tệp) được nhẹ hóa còn ~3 MB mỗi mô hình (`ase/pbb/steel/*.bin.gz`).

## v33
- **Trợ lý hỏi đáp** (`js/chat.js`, linh vật Mèo LTIA (ảnh `assets/mascot.webp`) ở góc phải dưới): gõ mã thiết bị (BHS, tủ điện, thang, VDGS, PBB, HVAC, bãi đỗ) hoặc hỏi tự do; trả về toàn bộ thông tin kèm nguồn trích (file Excel và dòng, bản vẽ, giấy chứng nhận kiểm định, sổ tay O&M có số trang). Chạy trên trình duyệt, không gửi dữ liệu ra ngoài.
- Mở rộng khung nội dung trang ASE và HVAC cho cân đối với màn hình rộng.
- HVAC viết lại thành module riêng của web (`js/hvac.js`, `data/hvac.json`), cùng giao diện với hệ thang: tìm mã/model/hồ sơ, lọc theo loại, tầng, vị trí; chi tiết thiết bị; xem bản vẽ có kéo, phóng to và vòng sáng nhấp nháy tại vị trí. Bỏ trang HVAC nhúng cũ (`hvac/index.html`, `hvac/data`, `hvac/img`, `hvac/photos`); giữ `hvac/pages/` (282 bản vẽ WebP).
- Sửa lỗi lệch vị trí trên bản đồ VDGS: khôi phục ảnh nền gốc 2100x1350 (trang này định vị bằng điểm ảnh nên không được thu nhỏ ảnh).
- Sơ đồ tổ chức: chữ trong ô nền sáng đậm hơn, đọc rõ ở chế độ tối.
- Gộp VDGS và PBB lại thành một hệ **ASE** gồm hai thẻ (VDGS, PBB). HVAC vẫn là hệ riêng.

## v32
- Sơ đồ tổ chức: ghi chức danh "Tạm giao quyền đội trưởng" và "Tạm giao quyền đội phó" (đặt `"tamgiao": false` trong `data/orgchart.json` để trở về chức danh chính thức).
- Thêm **Hệ thống HVAC** (`hvac/`): 1.409 thiết bị AHU, FCU, quạt, lọc theo loại và tầng, vị trí trên 282 bản vẽ mặt bằng và sơ đồ nguyên lý (WebP 3200 px, `hvac/pages/`). Nhúng trong ô HVAC ở màn hình chính, có nút Mở toàn màn hình.
- PBB: cập nhật bản mới (mô hình 3D, thông số), ảnh nén lại.

## v31
- Quản lý → Sơ đồ tổ chức đội: sơ đồ cây gồm đội trưởng, 3 đội phó, nhóm Cơ khí (5 kỹ sư, 6 nhân viên) và Điện lạnh (3 kỹ sư, 3 nhân viên); dữ liệu ở `data/orgchart.json`, ô trống hiện nét đứt; đội trưởng kiêm đội phó 1.
- Tách hệ ASE thành hai hệ riêng trên màn hình chính: **Hệ thống VDGS** và **Hệ thống PBB**, mỗi hệ có trang, tiêu đề và nút "Mở toàn màn hình" riêng (`index.html`, `js/app.js`, `js/ase.js`).

## v30 (bản nhẹ)
- Tổng dung lượng giảm từ khoảng 446 MB xuống khoảng 270 MB.
- Bản vẽ: đổi sang WebP (chất lượng 70, rộng tối đa 3000 px), gom lại còn 5 gói `maps/pack_01..05.bin` (trước là 11 gói, 238 MB; nay khoảng 110 MB). `data/maps.json` có thêm trường `t` (loại ảnh); `js/pack.js` và `tools/pack_maps.py` nhận biết loại ảnh.
- Thang: ảnh thiết bị và mặt bằng nén lại (JPEG chất lượng 70-72, cạnh rộng tối đa 2400/3000 px), tên file giữ nguyên.
- Kiểm định: các bản scan PDF cũ nén lại; PDF sổ tay O&M nén nhẹ.
- ASE: ảnh nhúng trong `ase/vdgs.html` và ảnh PBB nén lại; JSON trong `data/` được rút gọn khoảng trắng.

## v29
- ASE: thêm tab **Cầu dẫn PBB** (`ase/pbb/`): danh sách 64 cầu ShinMaywa trên 32 vị trí đỗ, ô tra cứu (gõ `PBB 1L1`), bản đồ mặt bằng có chấm từng cầu, thông số kỹ thuật và mô hình 3D cầu 2 hoặc 3 ống dựng theo độ vươn thực tế, danh mục linh kiện theo các Fig.
- ASE: thanh tab chuyển giữa VDGS và PBB, mỗi tab nạp khi bấm lần đầu, nút "Mở toàn màn hình" mở đúng trang đang xem.

## v28
- Thang: thêm kết quả kiểm định lần đầu của 49 thiết bị (12 thang máy, 16 thang cuốn, 21 băng tải hành khách) từ INCOSAF: số biên bản, tem, ngày kiểm định, số giấy chứng nhận, ngày cấp, hạn hiệu lực, hạn kiểm định định kỳ, số chế tạo, thông số kỹ thuật; kèm PDF giấy chứng nhận tách riêng cho từng thiết bị (`docs/kiemdinh/`).
- Thang: trang chi tiết hiển thị đúng thông số cho thang cuốn và băng tải; tìm kiếm theo số giấy chứng nhận.

## v27
- ASE: thêm bản đồ 42 vị trí VDGS (gõ vị trí để sáng đèn trên bản vẽ), mô hình 3D, S/N, loại giá treo, toạ độ VN2000 và WGS84 (`ase/vdgs.html`, `js/ase.js`).
- ASE: giá Gantry xếp biển R, biển số, LED, đầu cảm biến từ trên xuống; Facade Type 4 có biển số phía trên đầu cảm biến.
- Gom 555 ảnh bản vẽ `maps/map_NNN.jpg` thành 11 gói `maps/pack_NN.bin` (đọc bằng `js/pack.js`), thêm `tools/pack_maps.py`.
- Cấu trúc repo GitHub: README, .gitignore, .gitattributes, workflow GitHub Pages.

## v25
- Bản gốc: BHS, thang, O&M, quản lý.

## v37
- Mèo LTIA đổi giao diện theo mùa / ngày lễ: Tết, Trung thu, 1/6, 30/4-1/5, 2/9, Giáng sinh, Tết Dương lịch, 8/3, 20/10, 20/11; mặc định mùa mưa / mùa khô. Xem thử: thêm `?theme=tet|trungthu|thieunhi|giangsinh|quockhanh|nam|phunu|mua|kho` vào URL.
- Ảnh Mèo chào theo dịp: đặt ảnh vào `assets/meo/<mã>.webp` (tet, nam, phunu, le304, thieunhi, mua, quockhanh, trungthu, phunuvn, nhagiao, giangsinh, kho). Thiếu ảnh thì dùng ảnh mặc định. Đã có `trungthu.webp`.
- Ảnh Mèo theo tháng: `assets/meo/m01..m12.webp` (cắt từ bộ ảnh 12 tháng), Tết = m02, Năm mới = m01, Giáng sinh = m12, Trung thu = trungthu.webp; ảnh lắc nhẹ trong lời chào.
- Gỡ toàn bộ lớp bảo vệ (guard.js, _headers, robots.txt, BAN_QUYEN.txt, meta noindex).
- Ứng dụng cài được (PWA): manifest.webmanifest, sw.js (offline), js/pwa.js (nút Cài ứng dụng, hướng dẫn iPhone), icons/, _headers chỉ cho sw.js.
- Sửa bản vẽ mặt bằng không hiện trên iPhone/Zalo: kiểm tra dữ liệu ảnh, tự tải cả gói khi Range lỗi, báo lỗi rõ khi không tải được.
- Cập nhật mô hình PBB 3D (kích thước theo file IFC: ống A/B/C, rotunda, khung cổng, mái) và ảnh Fig mới.
- Sơ đồ tổ chức: Phạm Văn Phúc ghi "Tạm giao quyền quản lý đội"; 4 ô đội phó để trống (điền tên trong data/orgchart.json, mảng "doipho").
- Bản vẽ mặt bằng: hiện "Đang tải bản vẽ NN%", tự thoát khi mạng treo (15 giây với Range, 150 giây với cả gói).
- Mèo LTIA học Báo cáo Thiết kế kỹ thuật (1404 trang): data/tdr_text.json + js/kb.js; trả lời tiếng Việt kèm số trang; thẻ tổng quan nhà ga; dịch từ khóa Việt sang Anh để tìm trong sổ tay O&M.
- Báo cáo công việc hàng ngày (Quản lý > Báo cáo công việc hàng ngày): mỗi người nhập, sao chép tin Zalo / cột ngày dán Google Sheet, tải bảng tháng CSV, gửi lên Google Sheet qua tools/google_apps_script_bao_cao.gs.

## v48
- HVAC: thêm mục "Cảm biến LBMS" (18 hạng mục, lọc theo tên/model/hãng) và mục lục "Hướng dẫn vận hành ACMV" (theo trang PDF).
- Mèo đọc thêm hồ sơ ACMV (RFA 0851, 190 trang) và cảm biến LBMS (RFA 0160, 335 trang): `data/acmv_text.json`; PDF gốc chưa đưa lên web (quá lớn).
