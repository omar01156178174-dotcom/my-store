/**
 * Driply — Google Apps Script للشيت
 * بيستقبل: الطلبات (type=order)، التسجيل للدروب الجاي (type=signup)،
 * وبيتأكد من أكواد خصم "الطلب الجاي" (GET ?action=check&code=...&callback=...).
 *
 * التركيب: افتح الشيت > Extensions > Apps Script > الصق الملف ده مكان الكود القديم >
 * Deploy > Manage deployments > (القلم) Edit > Version: New version > Deploy.
 * كده اللينك نفسه بيفضل زي ما هو والموقع مش محتاج يتغير.
 */
const DISCOUNT_VALUE = 100;
const DISCOUNT_MIN = 1200;
const CODE_DAYS = 30;
const PROOF_FOLDER = 'Driply payment proofs';

function sheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(headers); sh.setFrozenRows(1); }
  return sh;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.type === 'signup') {
      sheet_('Signups', ['التاريخ', 'الموبايل', 'المصدر']).appendRow([new Date(), "'" + d.phone, d.source || '']);
      return out_({ ok: true });
    }
    // طلب
    let proofUrl = '';
    if (d.proofBase64) {
      const it = DriveApp.getFoldersByName(PROOF_FOLDER);
      const folder = it.hasNext() ? it.next() : DriveApp.createFolder(PROOF_FOLDER);
      const blob = Utilities.newBlob(Utilities.base64Decode(d.proofBase64), d.proofMime || 'image/jpeg', d.orderNum + '.jpg');
      proofUrl = folder.createFile(blob).getUrl();
    }
    let codeStatus = '';
    if (d.discountCode) codeStatus = useCode_(String(d.discountCode).toUpperCase(), d.orderNum) ? 'اتستخدم' : 'مش صالح - راجع';
    sheet_('Orders', ['التاريخ', 'رقم الطلب', 'الاسم', 'الموبايل', 'الإيميل', 'المحافظة/المدينة', 'العنوان', 'المنتجات',
      'المجموع', 'الشحن', 'الخصم', 'كود الخصم', 'حالة الكود', 'الإجمالي', 'الدفع', 'محوّل من', 'صورة التحويل', 'ملاحظات', 'كود الطلب الجاي', 'الحالة'])
      .appendRow([new Date(), d.orderNum, d.name, "'" + d.phone, d.email, d.city, d.address, d.products,
        d.subtotal, d.shipping, d.discount, d.discountCode || '', codeStatus, d.total, d.payment, d.senderRef || '', proofUrl, d.notes || '', d.nextCode || '', 'جديد']);
    notify_(d, proofUrl, codeStatus);
    if (d.nextCode) {
      const exp = new Date(Date.now() + CODE_DAYS * 864e5);
      sheet_('Codes', ['الكود', 'الموبايل', 'من طلب', 'اتعمل', 'ينتهي', 'اتستخدم في'])
        .appendRow([d.nextCode, "'" + d.phone, d.orderNum, new Date(), exp, '']);
    }
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// إشعار على الموبايل عن طريق بوت Telegram
// حط هنا التوكن اللي BotFather بعتهولك (بين العلامتين '')
const TELEGRAM_TOKEN = '';
// ولو الكود القديم كان فيه chat id، حطه هنا (لو سبته فاضي هنجيبه لوحدنا)
const TELEGRAM_CHAT_ID = '';

function tgChatId_() {
  if (TELEGRAM_CHAT_ID) return TELEGRAM_CHAT_ID;
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('TG_CHAT_ID');
  if (id) return id;
  // أول مرة: بنجيب الـ chat id من آخر رسالة إنت بعتها للبوت (اضغط Start في البوت)
  const r = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/getUpdates').getContentText());
  const msgs = (r.result || []).filter(function (u) { return u.message && u.message.chat; });
  if (!msgs.length) throw new Error('ابعت أي رسالة للبوت على Telegram الأول');
  id = String(msgs[msgs.length - 1].message.chat.id);
  props.setProperty('TG_CHAT_ID', id);
  return id;
}

function sendTelegram_(text) {
  if (!TELEGRAM_TOKEN) return;
  UrlFetchApp.fetch('https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/sendMessage', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ chat_id: tgChatId_(), text: text, disable_web_page_preview: true })
  });
}

function notify_(d, proofUrl, codeStatus) {
  try {
    const lines = [
      '🛍️ أوردر جديد #' + d.orderNum,
      '━━━━━━━━━━━━━━',
      '👤 العميل: ' + d.name,
      '📞 الموبايل: ' + d.phone,
      '📍 العنوان: ' + d.city + ' - ' + d.address,
      '📦 المنتجات:',
      d.products,
      '🚚 الشحن: ' + (Number(d.shipping) === 0 ? 'مجاني' : d.shipping + ' ج.م'),
      d.discountCode ? '🏷️ كود الخصم: ' + d.discountCode + ' (' + codeStatus + ')' : '',
      '💰 الإجمالي: ' + d.total,
      '💳 الدفع: ' + d.payment + (d.senderRef ? ' (من: ' + d.senderRef + ')' : ''),
      d.notes ? '📝 ملاحظات: ' + d.notes : '',
      '💬 واتساب العميل: https://wa.me/2' + String(d.phone)
    ];
    sendTelegram_(lines.filter(function (x) { return x !== ''; }).join('\n'));
    if (d.proofBase64) sendTelegramPhoto_(d, '🧾 إثبات دفع أوردر #' + d.orderNum + (d.senderRef ? ' (من: ' + d.senderRef + ')' : ''));
  } catch (err) {
    console.error('notify failed', err);
  }
}

function sendTelegramPhoto_(d, caption) {
  if (!TELEGRAM_TOKEN) return;
  const blob = Utilities.newBlob(Utilities.base64Decode(d.proofBase64), d.proofMime || 'image/jpeg', d.orderNum + '.jpg');
  UrlFetchApp.fetch('https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/sendPhoto', {
    method: 'post', muteHttpExceptions: true,
    payload: { chat_id: tgChatId_(), caption: caption, photo: blob }
  });
}

// شغّل الدالة دي مرة من Apps Script عشان تجرب الإشعار
function testNotify() {
  sendTelegram_('✅ إشعارات طلبات Driply شغالة');
}

function findCode_(code) {
  const sh = sheet_('Codes', ['الكود', 'الموبايل', 'من طلب', 'اتعمل', 'ينتهي', 'اتستخدم في']);
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) if (String(rows[i][0]).toUpperCase() === code) return { sh, row: i + 1, r: rows[i] };
  return null;
}

function checkCode_(code) {
  const f = findCode_(code);
  if (!f) return { valid: false, reason: 'الكود ده مش موجود.' };
  if (f.r[5]) return { valid: false, reason: 'الكود ده اتستخدم قبل كده.' };
  if (new Date(f.r[4]) < new Date()) return { valid: false, reason: 'الكود ده خلصت مدته.' };
  return { valid: true, amount: DISCOUNT_VALUE, min: DISCOUNT_MIN };
}

function useCode_(code, orderNum) {
  const c = checkCode_(code);
  if (!c.valid) return false;
  const f = findCode_(code);
  f.sh.getRange(f.row, 6).setValue(orderNum);
  return true;
}

function doGet(e) {
  const p = e.parameter || {};
  let res = { ok: true };
  if (p.action === 'check') res = checkCode_(String(p.code || '').toUpperCase().trim());
  const cb = String(p.callback || '').replace(/[^\w$]/g, '');
  if (cb) return ContentService.createTextOutput(cb + '(' + JSON.stringify(res) + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  return out_(res);
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
