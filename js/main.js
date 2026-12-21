// إعدادات عامة
const DRIPLY_WHATSAPP_URL = 'https://wa.me/message/FAYCQLNKMCLCD1';
const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbz2zuzyjpkHQtUc_-jSHu1WLaxb9txTqATGe_-eRVXTfEoWowcll7FALwx4di-w_gbF/exec';

// ===== Drawers =====
function openDrawer(id) {
  document.querySelectorAll('.drawer.open').forEach(d => d.classList.remove('open'));
  const d = document.getElementById(id);
  if (!d) return;
  d.classList.add('open');
  document.querySelector('.scrim').classList.add('open');
  document.body.style.overflow = 'hidden';
  if (id === 'cart-drawer') renderMiniCart();
}
function closeDrawers() {
  document.querySelectorAll('.drawer.open').forEach(d => d.classList.remove('open'));
  const s = document.querySelector('.scrim');
  if (s) s.classList.remove('open');
  document.body.style.overflow = '';
}

// ===== Reveal on scroll =====
function initReveal() {
  const els = document.querySelectorAll('.rv:not(.in)');
  if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(e => io.observe(e));
}

// ===== Shop =====
function initShop() {
  const container = document.getElementById('products-container');
  if (!container) return;
  const params = new URLSearchParams(location.search);
  let cat = params.get('cat') || 'all';
  let sort = 'default';
  const chips = document.querySelectorAll('.chip[data-cat]');
  const title = document.getElementById('shop-title');
  function render() {
    let list = getProductsByCategory(cat).slice();
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    container.innerHTML = list.map(createProductCard).join('');
    document.getElementById('products-count').textContent = list.length + (list.length === 1 ? ' منتج' : ' منتجات');
    chips.forEach(c => c.classList.toggle('on', c.dataset.cat === cat));
    if (title) title.textContent = cat === 'all' ? 'كل المنتجات' : CATEGORY_NAMES[cat];
    initReveal();
  }
  chips.forEach(c => c.addEventListener('click', () => {
    cat = c.dataset.cat;
    history.replaceState(null, '', cat === 'all' ? 'shop.html' : 'shop.html?cat=' + cat);
    render();
  }));
  const sel = document.getElementById('sort-select');
  if (sel) sel.addEventListener('change', () => { sort = sel.value; render(); });
  render();
}

// ===== Product page =====
function initProductPage() {
  if (!document.getElementById('product-detail-name')) return;
  const product = getProductById(new URLSearchParams(location.search).get('id')) || products[0];
  window.currentProduct = product;
  document.title = product.name + ' — Driply';
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', product.name + ' بـ' + formatPrice(product.price) + '. ' + product.description);

  const $ = id => document.getElementById(id);
  $('product-detail-name').textContent = product.name;
  $('product-detail-category').textContent = product.categoryName;
  $('product-detail-price').textContent = formatPrice(product.price);
  $('product-detail-desc').textContent = product.description;
  if (typeof dTrack === 'function') dTrack('ViewContent', { value: product.price, content_ids: [String(product.id)], content_name: product.name, content_type: 'product' });
  $('sticky-price').textContent = formatPrice(product.price);
  $('pdp-note').textContent = product.category === 'sets'
    ? 'الشحن مجاني · بتوفّر 99 ج.م عن شرا القطعتين لوحدهم'
    : 'الشحن 50 ج.م · أو خده في طقم بـ1,399 والشحن مجاني';

  const gallery = $('pdp-gallery');
  // صفحة المنتج بتعرض الصور الكبيرة (1024px) بس، عشان متبانش مبكسلة
  // صفحة المنتج بتعرض الصور الكبيرة (1024px) بس، عشان متبانش مبكسلة
  const pdpImages = product.looks ? Object.values(product.looks).concat(product.images.filter(i => i.indexOf('look-') > -1)) : product.images;
  // الصور بتتعمل مرة واحدة وبتتحمّل كلها، ولما تدوس على لون بنرتبها بس (من غير تحميل تاني)
  const imgEls = {};
  function imgEl(src) {
    if (!imgEls[src]) {
      const el = document.createElement('img');
      el.src = src; el.decoding = 'async';
      if (!Object.keys(imgEls).length) el.setAttribute('fetchpriority', 'high');
      el.alt = product.name + ' ' + src.replace(/^.*look-|\.jpg$/g, '').replace('-', ' + ');
      el.addEventListener('click', () => openLightbox(src));
      imgEls[src] = el;
    }
    return imgEls[src];
  }
  function renderGallery(color) {
    // صورة اللون اللي اخترته تيجي قدامك على طول
    const first = (product.looks && product.looks[color]) || (product.colorImages && product.colorImages[color]) || product.image;
    const srcs = [...new Set([first].concat(pdpImages))].slice(0, 6);
    gallery.replaceChildren(...srcs.map(imgEl));
    gallery.scrollLeft = 0;
    let dots = document.getElementById('pdp-dots');
    if (!dots) { dots = document.createElement('div'); dots.id = 'pdp-dots'; dots.className = 'pdp-dots'; gallery.after(dots); }
    dots.innerHTML = srcs.map((_, i) => `<span${i ? '' : ' class="on"'}></span>`).join('');
  }
  gallery.addEventListener('scroll', () => {
    const imgsEl = gallery.querySelectorAll('img'); if (!imgsEl.length) return;
    const w = imgsEl[0].getBoundingClientRect().width || 1;
    const i = Math.min(imgsEl.length - 1, Math.round(Math.abs(gallery.scrollLeft) / w));
    document.querySelectorAll('#pdp-dots span').forEach((d, k) => d.classList.toggle('on', k === i));
  }, { passive: true });
  const urlColor = new URLSearchParams(location.search).get('color');
  const startColor = product.colors.indexOf(urlColor) > -1 ? urlColor : product.colors[0];
  renderGallery(startColor);

  $('sizes-container').innerHTML = product.sizes.map((s, i) =>
    `<button type="button" class="size-option${i === 1 ? ' selected' : ''}" data-v="${s}">${s}</button>`).join('');
  $('colors-container').innerHTML = product.colors.map((c, i) =>
    `<button type="button" class="color-option${c === startColor ? ' selected' : ''}" data-color="${c}">${swatchHtml(c)}<span>${c}</span></button>`).join('');
  $('selected-size-label').textContent = product.sizes[1] || product.sizes[0];
  $('selected-color-label').textContent = startColor;
  // شريط الشراء تحت بيوضح اللون والمقاس المختارين
  function syncSticky() {
    $('sticky-sel').textContent = $('selected-color-label').textContent + ' · ' + $('selected-size-label').textContent;
  }
  syncSticky();
  // قياسات المقاس المختار بالسنتي تحت الزراير على طول (البنطلون لسه من غير قياسات)
  const isPants = product.category === 'pants';
  $('size-chart').hidden = isPants;
  function syncSize() {
    const size = $('selected-size-label').textContent, c = crewSize(size);
    $('size-cm').textContent = isPants || !c ? ''
      : `${product.category === 'sets' ? 'الكرو نيك ' : ''}${size}: عرض ${c.width} · طول ${c.length} · كم ${c.sleeve} سم`;
    document.querySelectorAll('.size-table tr[data-size]').forEach(t => t.classList.toggle('on', t.dataset.size === size));
  }
  syncSize();

  $('sizes-container').addEventListener('click', e => {
    const b = e.target.closest('.size-option'); if (!b) return;
    document.querySelectorAll('.size-option').forEach(o => o.classList.toggle('selected', o === b));
    $('selected-size-label').textContent = b.dataset.v;
    syncSticky();
    syncSize();
  });
  $('colors-container').addEventListener('click', e => {
    const b = e.target.closest('.color-option'); if (!b) return;
    document.querySelectorAll('.color-option').forEach(o => o.classList.toggle('selected', o === b));
    $('selected-color-label').textContent = b.dataset.color;
    renderGallery(b.dataset.color);
    syncSticky();
  });

  function sel() {
    return {
      size: document.querySelector('.size-option.selected').dataset.v,
      color: document.querySelector('.color-option.selected').dataset.color,
      qty: Math.max(1, parseInt($('qty-input').value, 10) || 1)
    };
  }
  const add = () => { const o = sel(); addToCart(product.id, o.qty, o.size, o.color); };
  window.pdpAdd = add;
  window.pdpColor = () => sel().color;
  $('add-to-cart-btn').addEventListener('click', add);
  $('sticky-add').addEventListener('click', add);
  const buyNow = () => {
    const o = sel(); addToCart(product.id, o.qty, o.size, o.color, { silent: true }); location.href = 'checkout.html';
  };
  $('buy-now-btn').addEventListener('click', buyNow);
  $('sticky-now').addEventListener('click', buyNow);

  // شريط الشراء ظاهر على الموبايل من أول ما الصفحة تفتح (الزوار مكانوش بينزلوا لحد الزرار)
  const bar = $('sticky-buy');
  if (bar) { bar.classList.add('show'); document.body.classList.add('has-sticky'); }

  // Complete the look
  const rel = $('related-grid');
  if (rel) rel.innerHTML = products.filter(p => p.id !== product.id).map(createProductCard).join('');
}

function changeQty(delta) {
  const input = document.getElementById('qty-input');
  if (input) input.value = Math.max(1, Math.min(10, (parseInt(input.value, 10) || 1) + delta));
}

// ===== النوافذ اللي بتفتح فوق الصفحة (الصورة المكبّرة + حاسبة المقاس) =====
// بنضيف خطوة في الـ history، فزرار Back في الموبايل يقفل النافذة بس ومايخرجش من الصفحة
const OVERLAYS = { lightbox: 'open', 'size-calc': 'active' };
function openOverlay(id) {
  const el = document.getElementById(id);
  if (!el || el.classList.contains(OVERLAYS[id])) return;
  el.classList.add(OVERLAYS[id]);
  try { history.pushState({ overlay: id }, ''); } catch (e) {}
}
function closeOverlay(id) {
  const el = document.getElementById(id);
  if (!el || !el.classList.contains(OVERLAYS[id])) return;
  if (history.state && history.state.overlay === id) history.back(); // popstate هيقفلها
  else el.classList.remove(OVERLAYS[id]);
}
window.addEventListener('popstate', () => {
  Object.keys(OVERLAYS).forEach(id => {
    const el = document.getElementById(id);
    if (el && (!history.state || history.state.overlay !== id)) el.classList.remove(OVERLAYS[id]);
  });
});

function openLightbox(src) {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.querySelector('img').src = src;
  openOverlay('lightbox');
}
function closeLightbox() { closeOverlay('lightbox'); }

// ===== New drop signup (بيتسجل في الشيت) =====
function initSignup() {
  const form = document.getElementById('signup-form');
  if (!form) return;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const phone = form.querySelector('input[name=phone]').value.trim();
    if (!/^01[0125][0-9]{8}$/.test(phone)) { showToast('اكتب رقم موبايل مصري صح (11 رقم)'); return; }
    const btn = form.querySelector('button');
    btn.disabled = true;
    try {
      await fetch(SHEETS_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        // بيتبعت بنفس شكل الطلب عشان يوصل الشيت والبوت من غير تعديل في Apps Script
        body: JSON.stringify({ type: 'signup', orderNum: 'تسجيل', name: '🔔 تسجيل للدروب الجاي', phone, email: '', city: '-', address: '-',
          products: '(مش طلب) عايز يعرف لما الدروب الجاي ينزل', total: '-', payment: '-', notes: 'ابعتله واتساب أول ما الدروب ينزل', senderRef: '', proofBase64: '', proofMime: '' }) });
    } catch (err) {}
    localStorage.setItem('driply-signed-up', '1');
    if (typeof dTrack === 'function') dTrack('Lead');
    form.innerHTML = '<p style="font-size:15px">تمام! هنبعتلك على واتساب أول ما الدروب الجاي ينزل.</p>';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => openDrawer(b.dataset.open)));
  document.querySelectorAll('[data-close], .scrim').forEach(b => b.addEventListener('click', closeDrawers));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawers(); closeOverlay('lightbox'); closeOverlay('size-calc'); } });
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.hdr-nav a').forEach(a => { if (a.getAttribute('href') === page + location.search) a.classList.add('active'); });
  const featured = document.getElementById('featured-grid');
  if (featured) featured.innerHTML = getFeaturedProducts().map(createProductCard).join('');
  initShop();
  renderSizeTables();
  initProductPage();
  initSignup();
  initReveal();
});

// ===== جدول المقاسات (الأرقام في CREW_SIZES جوه products.js) =====
function crewSize(size) { return CREW_SIZES.find(r => r.size === size); }

function renderSizeTables() {
  document.querySelectorAll('[data-size-table]').forEach(box => {
    box.innerHTML = `
      <img class="size-fig" src="images/crew-measure.svg" alt="مكان قياس العرض والطول والكم" width="660" height="410" loading="lazy">
      <table class="size-table">
        <thead><tr><th>المقاس</th><th><b class="lat">A</b> العرض</th><th><b class="lat">B</b> الطول</th><th><b class="lat">C</b> الكم</th></tr></thead>
        <tbody>${CREW_SIZES.map(r => `<tr data-size="${r.size}"><th class="lat">${r.size}</th><td>${r.width}</td><td>${r.length}</td><td>${r.sleeve}</td></tr>`).join('')}</tbody>
      </table>
      <table class="size-table">
        <thead><tr><th>المقاس</th><th>طولك (سم)</th><th>وزنك (كجم)</th></tr></thead>
        <tbody>${CREW_SIZES.map(r => `<tr data-size="${r.size}"><th class="lat">${r.size}</th><td><bdi>${r.height}</bdi></td><td><bdi>${r.weight}</bdi></td></tr>`).join('')}</tbody>
      </table>
      <p class="size-note">قياسات الكرو نيك بالسنتي والقطعة مفرودة، وممكن تفرق لحد 2 سم. العرض من الباط للباط، والكم من تحت الباط. الطول والوزن اقتراح تقريبي.</p>`;
  });
}

// ===== حاسبة المقاس (تقريبية، من غير AI) =====
// الوزن محسوب على عرض القطعة الحقيقي مع سايب وسعة للأوفرسايز.
// الطول بيرفع المقاس لحد XL بس، عشان XL هو أطول قطعة (67 سم) وXXL أوسع مش أطول.
const SIZE_RULES = [
  { size: 'M',   maxWeight: 72,  maxHeight: 175 },
  { size: 'L',   maxWeight: 84,  maxHeight: 181 },
  { size: 'XL',  maxWeight: 95,  maxHeight: 999 },
  { size: 'XXL', maxWeight: 118, maxHeight: 999 }
];
const TALL_FROM = 189; // من أول الطول ده بننبه إن القطعة ممكن تطلع قصيرة

function recommendSize(height, weight, fit) {
  const last = SIZE_RULES.length - 1;
  const tooBig = weight > SIZE_RULES[last].maxWeight;
  const byW = tooBig ? last : SIZE_RULES.findIndex(r => weight <= r.maxWeight);
  const byH = SIZE_RULES.findIndex(r => height <= r.maxHeight);
  const base = Math.max(byW, byH);
  let i = base;
  if (fit === 'bigger') i += 1;
  // «أظبط» بينزل مقاس، بس مش لو الوزن أعلى بكتير من المقاس الأصغر
  if (fit === 'closer' && i > 0 && weight <= SIZE_RULES[i - 1].maxWeight + 8) i -= 1;
  i = Math.max(0, Math.min(last, i));
  const edge = (byW === base && byW < last && weight > SIZE_RULES[byW].maxWeight - 3) || (byH === base && byH < 2 && height > SIZE_RULES[byH].maxHeight - 2);
  return { size: SIZE_RULES[i].size, edge, tooBig, tall: height >= TALL_FROM };
}

function initSizeCalc() {
  document.querySelectorAll('[data-size-calc]').forEach(b => b.addEventListener('click', () => {
    openOverlay('size-calc');
  }));
  const form = document.getElementById('size-calc-form');
  if (!form) return;
  const out = document.getElementById('size-calc-out');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const h = parseInt(form.height.value, 10), w = parseInt(form.weight.value, 10);
    if (!(h >= 140 && h <= 215) || !(w >= 40 && w <= 180)) { out.innerHTML = '<p style="color:var(--err)">اكتب طولك بالسنتي (140–215) ووزنك بالكيلو (40–180).</p>'; return; }
    const r = recommendSize(h, w, form.fit.value);
    const c = crewSize(r.size);
    const isPants = window.currentProduct && window.currentProduct.category === 'pants';
    const msg = r.tooBig ? 'ده أكبر مقاس عندنا وممكن ميبقاش واسع عليك. كلمنا واتساب قبل ما تطلب.'
      : r.tall ? `القطعة طولها ${c.length} سم، فممكن تبقى قصيرة عليك. قارنها بقطعة عندك.`
      : r.edge ? 'إنت على الحد بين مقاسين، فلو شاكك كلمنا واتساب.' : 'بالقصة الواسعة زي الصور.';
    out.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;border:1px solid var(--ink);padding:16px;margin-top:16px">
        <div><div style="font-size:12px;color:var(--mute)">المقاس المقترح</div><div style="font-size:13px;margin-top:4px">${msg}</div></div>
        <strong class="lat" style="font-size:34px">${r.size}</strong>
      </div>
      <p style="font-size:13px;margin-top:8px">${isPants ? 'الاقتراح ده محسوب على قياسات الكرو نيك. قياسات البنطلون لسه هتتضاف.' : `الكرو نيك ${r.size}: عرض ${c.width} · طول ${c.length} · كم ${c.sleeve} سم`}</p>
      ${document.getElementById('sizes-container') ? `<button type="button" class="btn block" style="margin-top:10px" id="calc-add">أضف مقاس ${r.size} للسلة</button>
      <div style="font-size:12px;color:var(--mute);margin-top:6px;text-align:center">اللون: ${window.pdpColor ? window.pdpColor() : ''} · <button type="button" class="link" id="use-size" style="font-size:12px">اختار المقاس بس</button></div>` : ''}
      <p style="font-size:12px;color:var(--mute);margin-top:10px">ده اقتراح تقريبي حسب الطول والوزن. ولو المقاس طلع مش مظبوط، بنستبدله خلال 7 أيام.</p>`;
    const pick = () => {
      const btn = document.querySelector(`.size-option[data-v="${r.size}"]`);
      if (btn) btn.click();
    };
    const use = document.getElementById('use-size');
    if (use) use.addEventListener('click', () => { pick(); closeOverlay('size-calc'); });
    const addBtn = document.getElementById('calc-add');
    if (addBtn) addBtn.addEventListener('click', () => {
      pick();
      // نقفل الحاسبة الأول وبعدين نضيف، عشان درج السلة يفتح فوق الصفحة
      const done = () => { if (window.pdpAdd) window.pdpAdd(); };
      if (history.state && history.state.overlay === 'size-calc') {
        window.addEventListener('popstate', done, { once: true });
        history.back();
      } else { document.getElementById('size-calc').classList.remove('active'); done(); }
    });
  });
}
document.addEventListener('DOMContentLoaded', initSizeCalc);
