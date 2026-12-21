# Nhật ký thay đổi

## v47
- HVAC: thêm tab **Cầu dẫn FLB** (`js/flb.js`, `data/flb.json`, `hvac/flb/`): mặt bằng 32 cầu, 101 bản vẽ thi công ACMV (hồ sơ LTIA-5.10-PMU-80000-ABE-SDS-0227E), danh sách AHU, FCU, EAF, miệng gió, ống gió, hộp gió, ống nước, van của từng cầu.
- Bấm thiết bị trong danh sách thì bản vẽ mở đúng tờ, phóng tới và khoanh vị trí; bấm điểm trên bản vẽ thì mở thông tin thiết bị.
- Ghi kết quả kiểm tra (Đạt / Cần xử lý, ghi chú), lưu trên trình duyệt của máy đang dùng. Xuất hồ sơ từng cầu kèm bản vẽ (in hoặc lưu PDF), tải bảng CSV.
- Trang chi tiết HVAC: mã AHU/FCU/EAF thuộc cầu dẫn có nút mở bản vẽ FLB.
- Sửa lỗi: bấm bất kỳ đâu trong một hệ thống làm trang nhảy về đầu (`js/app.js`).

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
