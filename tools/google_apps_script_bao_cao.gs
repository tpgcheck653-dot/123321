/* Nhận báo cáo từ web "Tra cứu thiết bị Long Thành" và ghi vào bảng "BÁO CÁO CÔNG VIỆC HÀNG NGÀY".
   Cách cài: mở Google Sheet > Tiện ích mở rộng > Apps Script > dán toàn bộ đoạn này > Lưu.
   Triển khai > Tùy chọn triển khai mới > Loại: Ứng dụng web > Thực thi với tư cách: Tôi > Người có quyền truy cập: Bất kỳ ai > Triển khai.
   Sao chép địa chỉ kết thúc bằng /exec, dán vào web (Quản lý > Báo cáo công việc hàng ngày > Cài địa chỉ Google Sheet). */
const SHEET_NAME = 'BÁO CÁO';      // để trống = dùng tab đang mở; hoặc ghi đúng tên tab, ví dụ 'BÁO CÁO'
const HEADER_ROW = 4;       // dòng chứa các ngày (dd/mm/yyyy)
const NAME_COL   = 2;       // cột B: họ tên
const FROM_ROW   = 5;      // chỉ tìm tên từ dòng này trở xuống (dòng "ĐỘI CƠ - ĐIỆN LẠNH")

function doGet() { return out({ ok: true, msg: 'Apps Script hoạt động. Dùng POST để gửi báo cáo.' }); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActive() || SpreadsheetApp.openById('DÁN_ID_SHEET_VÀO_ĐÂY_NẾU_SCRIPT_KHÔNG_GẮN_VỚI_SHEET');
    const sh = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getActiveSheet();
    const hdr = sh.getRange(HEADER_ROW, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
    const col = hdr.findIndex(v => String(v).trim() === d.date) + 1;
    if (!sh) return out({ ok: false, error: 'Không thấy tab ' + SHEET_NAME });
    if (!col) return out({ ok: false, error: 'Không thấy cột ngày ' + d.date });
    const n = sh.getLastRow() - FROM_ROW + 1;
    const names = sh.getRange(FROM_ROW, NAME_COL, n, 1).getValues().map(r => String(r[0]).trim());
    let done = 0, miss = [];
    d.items.forEach(it => {
      const i = names.indexOf(String(it.name).trim());
      if (i < 0) { miss.push(it.name); return; }
      sh.getRange(FROM_ROW + i, col).setValue(it.text);
      done++;
    });
    return out({ ok: true, done: done, missing: miss });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
