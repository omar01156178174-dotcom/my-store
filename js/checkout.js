// صفحة الدفع: الطلب بيتبعت للـ Google Sheet + نسخة على واتساب
const WALLET_NUMBER = '01017535072';
const INSTAPAY_ADDRESS = 'omar5072mohamed@instapay';
const ORDER_WHATSAPP_NUMBER = '201130816332'; // بصيغة دولية من غير +
let uploadedProof = null;
let verifiedDiscount = null; // {code, amount}

const $ = id => document.getElementById(id);

function readCart() {
  return loadCart();
}

function totals(items) {
  const subtotal = getCartTotal(items);
  const shipping = getShippingCost(items);
  const discount = verifiedDiscount && subtotal >= DISCOUNT_MIN ? verifiedDiscount.amount : 0;
  return { subtotal, shipping, discount, total: Math.max(0, subtotal + shipping - discount) };
}

function renderCheckoutSummary() {
  const items = readCart();
  const list = $('checkout-items-list');
  if (!items.length) {
    list.innerHTML = '<div class="empty"><p>سلتك فاضية.</p><a href="shop.html" class="btn">تسوق الكولكشن</a></div>';
    $('checkout-form').style.display = 'none';
    return;
  }
  list.innerHTML = items.map(i => `
    <div class="line">
      <img src="${i.image}" alt="${i.name}">
      <div><div class="n">${i.name}</div><div class="m">${i.color} · مقاس ${i.size} · ×${i.qty}</div></div>
      <div class="p">${formatPrice(i.price * i.qty)}</div>
    </div>`).join('');
  const t = totals(items);
  $('summary-rows').innerHTML = `
    <div class="sum-row"><span>المنتجات</span><span>${formatPrice(t.subtotal)}</span></div>
    <div class="sum-row"><span>الشحن${t.shipping === 0 ? '<span class="hint">مجاني لأن طلبك فيه طقم</span>' : '<span class="hint">مجاني لو طلبت طقم</span>'}</span><span>${t.shipping === 0 ? 'مجاني' : formatPrice(t.shipping)}</span></div>
    ${t.discount ? `<div class="sum-row"><span>خصم (${verifiedDiscount.code})</span><span>−${formatPrice(t.discount)}</span></div>` : ''}
    <div class="sum-row total"><span>الإجمالي</span><span>${formatPrice(t.total)}</span></div>`;
  $('mobile-total').textContent = formatPrice(t.total);
  const btn = $('place-order-btn');
  if (btn && !btn.disabled) btn.textContent = 'تأكيد الطلب · ' + formatPrice(t.total);
}

// ===== كود الخصم: بيتأكد منه الشيت (JSONP عشان الموقع static) =====
function checkCodeRemote(code) {
  return new Promise(resolve => {
    const cb = 'drcb' + Date.now();
    const s = document.createElement('script');
    const done = r => { delete window[cb]; s.remove(); resolve(r); };
    window[cb] = r => done(r);
    s.onerror = () => done(null);
    setTimeout(() => done(null), 4000);
    s.src = `${SHEETS_URL}?action=check&code=${encodeURIComponent(code)}&callback=${cb}`;
    document.head.appendChild(s);
  });
}

async function applyCode() {
  const inp = $('inp-code');
  const msg = $('code-msg');
  const code = inp.value.trim().toUpperCase();
  verifiedDiscount = null;
  if (!code) { msg.textContent = ''; renderCheckoutSummary(); return; }
  const sub = getCartTotal(readCart());
  if (sub < DISCOUNT_MIN) { msg.textContent = `الكود بيشتغل على طلبات من ${formatPrice(DISCOUNT_MIN)}.`; renderCheckoutSummary(); return; }
  $('apply-code').disabled = true;
  msg.textContent = 'بنتأكد من الكود...';
  const r = await checkCodeRemote(code);
  $('apply-code').disabled = false;
  if (r && r.valid) {
    verifiedDiscount = { code, amount: Number(r.amount) || DISCOUNT_VALUE };
    msg.textContent = `✓ اتطبق خصم ${formatPrice(verifiedDiscount.amount)}`;
  } else if (r) {
    msg.textContent = r.reason || 'الكود ده مش صالح أو اتستخدم قبل كده.';
  } else if (isWellFormedCode(code)) {
    // الشيت مش بيرد على التحقق: نطبق الخصم ونكتب الكود في الطلب، وعمر بيراجعه وهو بيأكد
    verifiedDiscount = { code, amount: DISCOUNT_VALUE, manual: true };
    msg.textContent = `✓ اتطبق خصم ${formatPrice(DISCOUNT_VALUE)} (هنأكد الكود لما نكلمك)`;
  } else {
    msg.textContent = 'الكود ده مش صحيح.';
  }
  renderCheckoutSummary();
}

// الكود: DR- + 4 حروف عشوائية + حرف تحقق (عشان الأكواد المتألفة تترفض)
const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function codeCheckChar(body) {
  let h = 7;
  for (const ch of 'DRP' + body) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return CODE_ABC[h % CODE_ABC.length];
}
function isWellFormedCode(code) {
  const m = /^DR-([A-Z2-9]{4})([A-Z2-9])$/.exec(code);
  return !!m && codeCheckChar(m[1]) === m[2];
}
function makeNextCode() {
  let body = '';
  const arr = new Uint32Array(4);
  (window.crypto || window.msCrypto).getRandomValues(arr);
  arr.forEach(n => { body += CODE_ABC[n % CODE_ABC.length]; });
  return 'DR-' + body + codeCheckChar(body);
}

function compressProofImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const max = 800;
        let w = img.width, h = img.height;
        if (w > max || h > max) { if (w >= h) { h = Math.round(h * max / w); w = max; } else { w = Math.round(w * max / h); h = max; } }
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        const dataUrl = c.toDataURL('image/jpeg', 0.65);
        resolve({ dataUrl, base64: dataUrl.split(',')[1], mimeType: 'image/jpeg', name: file.name || 'receipt.jpg' });
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function initPayment() {
  $('instapay-info-banner').innerHTML = `
    <div style="margin-bottom:6px">حوّل إجمالي الطلب على واحد من دول، وبعدين ارفع صورة التحويل:</div>
    <div style="font-size:12px;opacity:.75;margin-top:10px">فودافون كاش / محفظة</div>
    <div class="copy-row"><strong>${WALLET_NUMBER}</strong><button type="button" class="copy-pay-btn" data-copy="${WALLET_NUMBER}">نسخ</button></div>
    <div style="font-size:12px;opacity:.75;margin-top:10px">إنستاباي</div>
    <div class="copy-row"><strong>${INSTAPAY_ADDRESS}</strong><button type="button" class="copy-pay-btn" data-copy="${INSTAPAY_ADDRESS}">نسخ</button></div>`;
  document.querySelectorAll('.copy-pay-btn').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (e) {}
    b.textContent = 'اتنسخ ✓';
    setTimeout(() => { b.textContent = 'نسخ'; }, 1800);
  }));
  const sync = () => {
    const sel = document.querySelector('input[name="payment"]:checked');
    document.querySelectorAll('.payment-method').forEach(m => m.classList.toggle('selected', m.contains(sel)));
    $('payment-proof-box').style.display = sel.value !== 'الدفع عند الاستلام' ? 'block' : 'none';
  };
  document.querySelectorAll('input[name="payment"]').forEach(r => r.addEventListener('change', sync));
  sync();

  $('proof-upload-btn').addEventListener('click', () => $('inp-proof-file').click());
  $('inp-proof-file').addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      uploadedProof = await compressProofImage(f);
      $('proof-preview-img').src = uploadedProof.dataUrl;
      $('proof-preview-wrap').style.display = 'block';
      $('proof-upload-btn').style.display = 'none';
    } catch (err) { showToast('مقدرناش نقرا الصورة، جرّب صورة تانية.'); uploadedProof = null; }
  });
  $('proof-remove-btn').addEventListener('click', () => {
    uploadedProof = null;
    $('inp-proof-file').value = '';
    $('proof-preview-wrap').style.display = 'none';
    $('proof-upload-btn').style.display = 'flex';
  });
}

function fail(msg, el) {
  showToast(msg);
  if (el) { el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  return false;
}

async function submitOrder(e) {
  e.preventDefault();
  const items = readCart();
  if (!items.length) { location.href = 'shop.html'; return; }
  const v = id => $(id).value.trim();
  const phone = toLatinDigits(v('inp-phone')).replace(/\s|-/g, '');
  if (v('inp-name').length < 2) return fail('اكتب اسمك', $('inp-name'));
  if (!/^01[0125][0-9]{8}$/.test(phone)) return fail('اكتب رقم موبايل مصري صح (11 رقم يبدأ بـ01)', $('inp-phone'));
  if (!$('inp-gov').value) return fail('اختار المحافظة', $('inp-gov'));
  if (v('inp-address').length < 5) return fail('اكتب العنوان بالتفصيل', $('inp-address'));
  const payment = document.querySelector('input[name="payment"]:checked').value;
  const senderRef = v('inp-sender-ref');
  if (payment !== 'الدفع عند الاستلام') {
    if (!senderRef) return fail('اكتب الرقم أو الحساب اللي حوّلت منه', $('inp-sender-ref'));
    if (!uploadedProof) return fail('ارفع صورة التحويل عشان نأكد الطلب', $('proof-upload-btn'));
  }
  const btn = $('place-order-btn');
  btn.disabled = true;
  btn.textContent = 'بنبعت طلبك...';

  const t = totals(items);
  const typedCode = t.subtotal >= DISCOUNT_MIN ? v('inp-code').toUpperCase() : '';
  const orderNum = 'DR' + Date.now().toString().slice(-6);
  const nextCode = makeNextCode();
  const productsStr = items.map((i, n) => `${n + 1}- ${i.name} (مقاس: ${i.size} - لون: ${i.color}) [الكمية: ${i.qty}] = ${formatPrice(i.price * i.qty)}`).join('\n');
  const gov = $('inp-gov').value;
  const payload = {
    type: 'order',
    name: v('inp-name'),
    phone, email: '', address: v('inp-address'),
    city: gov,
    products: productsStr,
    subtotal: t.subtotal, shipping: t.shipping, discount: t.discount,
    discountCode: typedCode, discountVerified: !!verifiedDiscount,
    total: formatPrice(t.total), payment, orderNum, senderRef,
    // بيانات الكود بتتكتب في الملاحظات عشان تظهر في الشيت والبوت مع الـ Apps Script الحالي
    notes: [
      t.shipping === 0 ? 'الشحن: مجاني' : 'الشحن: ' + formatPrice(t.shipping),
      typedCode ? `كود خصم: ${typedCode}${t.discount ? ' (−' + formatPrice(t.discount) + (verifiedDiscount && verifiedDiscount.manual ? '، راجع إنه متستخدمش قبل كده' : '') + ')' : ' (مش متطبق)'}` : '',
      'كود الطلب الجاي اللي اتدى للعميل: ' + nextCode
    ].filter(Boolean).join(' | '),
    nextCode,
    proofBase64: uploadedProof ? uploadedProof.base64 : '', proofMime: uploadedProof ? uploadedProof.mimeType : ''
  };
  try {
    const body = JSON.stringify(payload);
    const opts = { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body };
    if (body.length < 55000) opts.keepalive = true;
    await Promise.race([fetch(SHEETS_URL, opts), new Promise(r => setTimeout(r, uploadedProof ? 8000 : 2500))]);
  } catch (err) { console.warn('Sheets:', err); }

  const waText = [
    'طلب جديد من موقع Driply',
    'رقم الطلب: ' + orderNum,
    'الاسم: ' + payload.name,
    'الموبايل: ' + phone,
    'العنوان: ' + payload.city + ' - ' + payload.address,
    '',
    productsStr,
    '',
    'الشحن: ' + (t.shipping === 0 ? 'مجاني' : formatPrice(t.shipping)),
    typedCode ? 'كود الخصم: ' + typedCode + (verifiedDiscount ? ' (−' + formatPrice(t.discount) + ')' : ' (محتاج مراجعة)') : '',
    'الإجمالي: ' + payload.total,
    'الدفع: ' + payment + (senderRef ? ' (من: ' + senderRef + ')' : ''),
    payload.notes ? 'ملاحظات: ' + payload.notes : ''
  ].filter(Boolean).join('\n');

  $('order-number-display').textContent = '#' + orderNum;
  $('next-code').textContent = nextCode;
  $('success-wa-btn').href = 'https://wa.me/' + ORDER_WHATSAPP_NUMBER + '?text=' + encodeURIComponent(waText);
  $('success-modal').classList.add('active');
  if (typeof dTrack === 'function') dTrack('Purchase', { value: t.total, content_ids: items.map(i => String(i.id)), num_items: items.reduce((n, i) => n + i.qty, 0), content_type: 'product' });
  try { localStorage.setItem('driply-next-code', JSON.stringify({ code: nextCode, at: Date.now() })); } catch (e) {}
  storeRemove(CART_KEY);
  cart = [];
  try { localStorage.removeItem('driply-discount'); } catch (e) {}
  updateCartBadge();
  btn.disabled = false;
  btn.textContent = 'تأكيد الطلب';
}

// أرقام عربي (٠١٢) → إنجليزي، عشان الموبايلات اللي كيبوردها عربي
function toLatinDigits(s) {
  return String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
}

// "اطلب على واتساب": بيفتح واتساب برسالة فيها الطلب (ومن غير ما يملا الفورم)
function orderOnWhatsApp() {
  const items = readCart();
  if (!items.length) return;
  const t = totals(items);
  const v = id => $(id).value.trim();
  const lines = [
    'أهلاً Driply، عايز أطلب:',
    ...items.map(i => `- ${i.name} (${i.color} · مقاس ${i.size}) ×${i.qty} = ${formatPrice(i.price * i.qty)}`),
    'الشحن: ' + (t.shipping === 0 ? 'مجاني' : formatPrice(t.shipping)),
    'الإجمالي: ' + formatPrice(t.total),
    v('inp-name') ? 'الاسم: ' + v('inp-name') : '',
    v('inp-phone') ? 'الموبايل: ' + toLatinDigits(v('inp-phone')) : '',
    ($('inp-gov').value || v('inp-address')) ? 'العنوان: ' + [$('inp-gov').value, v('inp-address')].filter(Boolean).join(' - ') : ''
  ].filter(Boolean).join('\n');
  if (typeof dTrack === 'function') dTrack('Contact', { value: t.total });
  window.open('https://wa.me/' + ORDER_WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines), '_blank');
}

document.addEventListener('DOMContentLoaded', () => {
  renderCheckoutSummary();
  try { const its = readCart(); if (its.length && typeof dTrack === 'function') dTrack('InitiateCheckout', { value: totals(its).total, num_items: its.reduce((n, i) => n + i.qty, 0) }); } catch (e) {}
  initPayment();
  // لو عنده كود من طلب قبل كده نكتبهوله
  try {
    const saved = JSON.parse(localStorage.getItem('driply-next-code'));
    if (saved && saved.code && Date.now() - saved.at < 30 * 864e5) { $('inp-code').value = saved.code; $('code-box').open = true; }
  } catch (e) {}
  $('apply-code').addEventListener('click', applyCode);
  $('checkout-form').addEventListener('submit', submitOrder);
  $('wa-order-btn').addEventListener('click', orderOnWhatsApp);
  $('wa-order-top').addEventListener('click', orderOnWhatsApp);
  $('success-btn').addEventListener('click', () => { location.href = 'index.html'; });
  $('copy-next').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('next-code').textContent); } catch (e) {}
    $('copy-next').textContent = 'اتنسخ ✓';
  });
});
