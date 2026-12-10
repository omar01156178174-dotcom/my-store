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
  $('sticky-price').textContent = formatPrice(product.price);
  $('pdp-note').textContent = product.category === 'sets'
    ? 'الشحن مجاني · بتوفّر 99 ج.م عن شرا القطعتين لوحدهم'
    : 'الشحن 50 ج.م · أو خده في طقم بـ1,399 والشحن مجاني';

  const gallery = $('pdp-gallery');
  function renderGallery(first) {
    const imgs = [first].concat(product.images.filter(i => i !== first)).slice(0, 5);
    gallery.innerHTML = imgs.map((src, i) => `<img src="${src}" alt="${product.name}" ${i ? 'loading="lazy"' : ''} onclick="openLightbox('${src}')">`).join('');
    gallery.scrollLeft = 0;
  }
  renderGallery(product.image);

  $('sizes-container').innerHTML = product.sizes.map((s, i) =>
    `<button type="button" class="size-option${i === 1 ? ' selected' : ''}" data-v="${s}">${s}</button>`).join('');
  $('colors-container').innerHTML = product.colors.map((c, i) =>
    `<button type="button" class="color-option${i === 0 ? ' selected' : ''}" data-color="${c}">${swatchHtml(c)}<span>${c}</span></button>`).join('');
  $('selected-size-label').textContent = product.sizes[1] || product.sizes[0];
  $('selected-color-label').textContent = product.colors[0];

  $('sizes-container').addEventListener('click', e => {
    const b = e.target.closest('.size-option'); if (!b) return;
    document.querySelectorAll('.size-option').forEach(o => o.classList.toggle('selected', o === b));
    $('selected-size-label').textContent = b.dataset.v;
  });
  $('colors-container').addEventListener('click', e => {
    const b = e.target.closest('.color-option'); if (!b) return;
    document.querySelectorAll('.color-option').forEach(o => o.classList.toggle('selected', o === b));
    $('selected-color-label').textContent = b.dataset.color;
    const img = product.colorImages && product.colorImages[b.dataset.color];
    if (img) renderGallery(img);
  });

  function sel() {
    return {
      size: document.querySelector('.size-option.selected').dataset.v,
      color: document.querySelector('.color-option.selected').dataset.color,
      qty: Math.max(1, parseInt($('qty-input').value, 10) || 1)
    };
  }
  const add = () => { const o = sel(); addToCart(product.id, o.qty, o.size, o.color); };
  $('add-to-cart-btn').addEventListener('click', add);
  $('sticky-add').addEventListener('click', add);
  $('buy-now-btn').addEventListener('click', () => {
    const o = sel(); addToCart(product.id, o.qty, o.size, o.color, { silent: true }); location.href = 'checkout.html';
  });

  // Sticky buy bar on mobile
  const bar = $('sticky-buy');
  const target = $('add-to-cart-btn');
  if ('IntersectionObserver' in window && bar) {
    new IntersectionObserver(([en]) => bar.classList.toggle('show', !en.isIntersecting && en.boundingClientRect.top < 0))
      .observe(target);
  }

  // Complete the look
  const rel = $('related-grid');
  if (rel) rel.innerHTML = products.filter(p => p.id !== product.id).map(createProductCard).join('');
}

function changeQty(delta) {
  const input = document.getElementById('qty-input');
  if (input) input.value = Math.max(1, Math.min(10, (parseInt(input.value, 10) || 1) + delta));
}

function openLightbox(src) {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  lb.querySelector('img').src = src;
  lb.classList.add('open');
}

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
    form.innerHTML = '<p style="font-size:15px">تمام! هنبعتلك على واتساب أول ما الدروب الجاي ينزل.</p>';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => openDrawer(b.dataset.open)));
  document.querySelectorAll('[data-close], .scrim').forEach(b => b.addEventListener('click', closeDrawers));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawers(); const lb = document.getElementById('lightbox'); if (lb) lb.classList.remove('open'); } });
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.hdr-nav a').forEach(a => { if (a.getAttribute('href') === page + location.search) a.classList.add('active'); });
  const featured = document.getElementById('featured-grid');
  if (featured) featured.innerHTML = getFeaturedProducts().map(createProductCard).join('');
  initShop();
  initProductPage();
  initSignup();
  initReveal();
});
