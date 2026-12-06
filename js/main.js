document.addEventListener('DOMContentLoaded', function() {
  // Mobile Menu
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileOverlay = document.querySelector('.mobile-menu-overlay');
  const mobileClose = document.querySelector('.mobile-menu-close');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      mobileMenu && mobileMenu.classList.add('open');
      mobileOverlay && mobileOverlay.classList.add('open');
      mobileMenu && (mobileMenu.style.display = 'block');
    });
  }
  function closeMenu() {
    mobileMenu && mobileMenu.classList.remove('open');
    mobileOverlay && mobileOverlay.classList.remove('open');
  }
  mobileClose && mobileClose.addEventListener('click', closeMenu);
  mobileOverlay && mobileOverlay.addEventListener('click', closeMenu);

  // Active Nav
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-nav a, .mobile-menu nav a').forEach(link => {
    if (link.getAttribute('href') === currentPage) link.classList.add('active');
  });

  // Countdown Timer
  function updateCountdown() {
    const now = new Date();
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const diff = end - now;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const fmt = n => String(n).padStart(2, '0');
    const elH = document.getElementById('countdown-h');
    const elM = document.getElementById('countdown-m');
    const elS = document.getElementById('countdown-s');
    if (elH) elH.textContent = fmt(h);
    if (elM) elM.textContent = fmt(m);
    if (elS) elS.textContent = fmt(s);
  }
  if (document.getElementById('countdown-h')) {
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // Coupon
  const couponBtn = document.getElementById('apply-coupon');
  if (couponBtn) {
    couponBtn.addEventListener('click', () => {
      const val = document.getElementById('coupon-input').value.trim().toUpperCase();
      if (val === 'SALE20') {
        showToast('<i class="fas fa-tag"></i> تم تطبيق كود الخصم! خصم 20%');
      } else {
        showToast('<i class="fas fa-times-circle"></i> كود الخصم غير صحيح');
      }
    });
  }

  // Payment methods
  document.querySelectorAll('.payment-method').forEach(method => {
    method.addEventListener('click', function() {
      document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('selected'));
      this.classList.add('selected');
      const radio = this.querySelector('input[type=radio]');
      if (radio) radio.checked = true;
    });
  });



  // Scroll to top button
  const scrollBtn = document.createElement('button');
  scrollBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
  scrollBtn.style.cssText = 'position:fixed;bottom:25px;right:25px;width:45px;height:45px;background:#111111;color:#ffffff;border:1px solid rgba(255,255,255,0.2);border-radius:50%;cursor:pointer;font-size:1rem;display:none;align-items:center;justify-content:center;z-index:999;box-shadow:0 4px 15px rgba(0,0,0,0.25);transition:all 0.3s;';
  document.body.appendChild(scrollBtn);
  window.addEventListener('scroll', () => {
    scrollBtn.style.display = window.scrollY > 300 ? 'flex' : 'none';
  });
  scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
});

// Shop page filtering
function initShopFilters() {
  const container = document.getElementById('products-container');
  if (!container) return;
  let filtered = [...products];

  // Update dynamic category counts
  document.querySelectorAll('[data-cat-count]').forEach(el => {
    const cat = el.dataset.catCount;
    el.textContent = products.filter(p => p.category === cat).length;
  });

  // Read category from URL (?cat=...)
  const urlParams = new URLSearchParams(window.location.search);
  const initialCat = urlParams.get('cat');
  if (initialCat) {
    const cb = document.querySelector(`.filter-option input[data-cat="${initialCat}"]`);
    if (cb) cb.checked = true;
  }

  function render() {
    const countEl = document.getElementById('products-count');
    if (countEl) countEl.textContent = filtered.length;
    if (filtered.length === 0) {
      container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:50px 20px;color:#777">لا توجد منتجات مطابقة للتصفية الحالية.</div>';
      return;
    }
    container.innerHTML = filtered.map(p => createProductCard(p)).join('');
  }

  // Category filter checkboxes
  document.querySelectorAll('.filter-option input[type=checkbox]').forEach(cb => {
    cb.addEventListener('change', applyFilters);
  });

  // Price range slider
  const priceSlider = document.getElementById('price-range');
  const maxInput = document.getElementById('price-max');
  const priceLabel = document.getElementById('price-label');
  if (priceSlider) {
    priceSlider.addEventListener('input', function() {
      const val = parseInt(this.value, 10);
      if (maxInput) maxInput.value = val;
      if (priceLabel) priceLabel.textContent = '0 - ' + val.toLocaleString('ar-EG') + ' ج.م';
      applyFilters();
    });
  }

  // Sort
  const sortSel = document.getElementById('sort-select');
  if (sortSel) sortSel.addEventListener('change', applyFilters);

  // Size buttons
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      this.classList.toggle('active');
      applyFilters();
    });
  });

  // View toggle
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const view = this.dataset.view;
      container.className = view === 'list' ? 'list-view' : '';
      container.id = 'products-container';
    });
  });

  // Filter clear
  const clearBtn = document.querySelector('.filter-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      document.querySelectorAll('.filter-option input').forEach(cb => cb.checked = false);
      document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      if (priceSlider) {
        priceSlider.value = priceSlider.max || 2000;
        if (maxInput) maxInput.value = priceSlider.value;
        if (priceLabel) priceLabel.textContent = '0 - ' + parseInt(priceSlider.value, 10).toLocaleString('ar-EG') + ' ج.م';
      }
      if (sortSel) sortSel.value = 'default';
      applyFilters();
    });
  }

  function applyFilters() {
    const checkedCats = [...document.querySelectorAll('.filter-option input[data-cat]:checked')].map(c => c.dataset.cat);
    const activeSizes = [...document.querySelectorAll('.size-btn.active')].map(b => b.textContent.trim());
    const maxPrice = priceSlider ? parseInt(priceSlider.value, 10) : Infinity;

    filtered = products.filter(p => {
      if (checkedCats.length > 0 && !checkedCats.includes(p.category)) return false;
      if (p.price > maxPrice) return false;
      if (activeSizes.length > 0 && (!p.sizes || !activeSizes.some(s => p.sizes.includes(s)))) return false;
      return true;
    });

    const sort = sortSel ? sortSel.value : 'default';
    if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    else if (sort === 'newest') filtered.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    else if (sort === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    render();
  }

  applyFilters();
}

const COLOR_SWATCH_MAP = {
  'أسود': '#111111',
  'رمادي': '#9ca3af',
  'رمادي فاتح': '#cbd5e1',
  'كحلي': '#13223b',
  'أبيض': '#ffffff',
  'أزرق داكن': '#1e3a5f',
  'بيج': '#d6c7b2',
  'كاكي': '#8f8362',
  'نبيتي': '#6b1d2f'
};

// Product detail page
function initProductPage() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id') || 1;
  const product = getProductById(id) || products[0];
  if (!product) return;
  window.currentProduct = product;

  document.title = product.name + ' - Driply';

  // Preload colorway images for instant color switching
  if (product.colorImages) {
    Object.values(product.colorImages).forEach(src => {
      const preload = new Image();
      preload.src = src;
    });
  }

  const mainImg = document.getElementById('main-product-img');
  if (mainImg) mainImg.src = product.image;

  const thumbsContainer = document.getElementById('product-thumbs');
  if (thumbsContainer) {
    thumbsContainer.innerHTML = product.images.map((img, i) =>
      `<img src="${img}" data-src="${img}" alt="" class="${i === 0 ? 'active' : ''}" onclick="changeMainImg(this, '${img}')">`
    ).join('');
  }

  document.getElementById('product-header-name') && (document.getElementById('product-header-name').textContent = product.name);
  document.getElementById('product-detail-name') && (document.getElementById('product-detail-name').textContent = product.name);
  document.getElementById('product-detail-category') && (document.getElementById('product-detail-category').textContent = product.categoryName);
  document.getElementById('product-detail-rating-stars') && (document.getElementById('product-detail-rating-stars').innerHTML = generateStars(product.rating));
  document.getElementById('product-detail-rating-count') && (document.getElementById('product-detail-rating-count').textContent = `(${product.reviews} تقييم)`);
  document.getElementById('product-detail-price') && (document.getElementById('product-detail-price').textContent = formatPrice(product.price));
  document.getElementById('product-detail-desc') && (document.getElementById('product-detail-desc').textContent = product.description);

  const oldPriceEl = document.getElementById('product-detail-oldprice');
  const discountEl = document.getElementById('product-detail-discount');
  if (product.oldPrice) {
    if (oldPriceEl) { oldPriceEl.textContent = formatPrice(product.oldPrice); oldPriceEl.style.display = 'inline'; }
    if (discountEl) { const d = Math.round((1 - product.price / product.oldPrice) * 100); discountEl.textContent = 'خصم ' + d + '%'; discountEl.style.display = 'inline'; }
  }

  const sizesContainer = document.getElementById('sizes-container');
  if (sizesContainer) {
    sizesContainer.innerHTML = product.sizes.map((s, i) =>
      `<button type="button" class="size-option ${i === 0 ? 'selected' : ''}" onclick="selectOption(this, 'size')">${s}</button>`
    ).join('');
    const sizeLbl = document.getElementById('selected-size-label');
    if (sizeLbl && product.sizes.length) sizeLbl.textContent = product.sizes[0];
  }

  const colorsContainer = document.getElementById('colors-container');
  if (colorsContainer) {
    colorsContainer.innerHTML = product.colors.map((c, i) => {
      const hex = COLOR_SWATCH_MAP[c];
      const swatch = hex ? `<span class="color-swatch" style="background:${hex}"></span>` : '';
      return `<button type="button" class="color-option ${i === 0 ? 'selected' : ''}" data-color="${c}" onclick="selectOption(this, 'color')">${swatch}<span>${c}</span></button>`;
    }).join('');
    const colorLbl = document.getElementById('selected-color-label');
    if (colorLbl && product.colors.length) colorLbl.textContent = product.colors[0];
  }

  function getSelectedOptions() {
    const size = document.querySelector('.size-option.selected') ? document.querySelector('.size-option.selected').textContent.trim() : null;
    const color = document.querySelector('.color-option.selected') ? document.querySelector('.color-option.selected').textContent.trim() : null;
    const qty = parseInt(document.getElementById('qty-input') ? document.getElementById('qty-input').value : 1, 10) || 1;
    return { size, color, qty };
  }

  const addBtn = document.getElementById('add-to-cart-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const { size, color, qty } = getSelectedOptions();
      addToCart(product.id, qty, size, color);
    });
  }

  const buyNowBtn = document.getElementById('buy-now-btn');
  if (buyNowBtn) {
    buyNowBtn.addEventListener('click', () => {
      const { size, color, qty } = getSelectedOptions();
      addToCart(product.id, qty, size, color);
      window.location.href = 'checkout.html';
    });
  }
}

function changeMainImg(el, src) {
  const mainImg = document.getElementById('main-product-img');
  if (mainImg) mainImg.src = src;
  document.querySelectorAll('#product-thumbs img').forEach(i => i.classList.remove('active'));
  el.classList.add('active');

  if (window.currentProduct && window.currentProduct.colorImages) {
    const matchedColor = Object.keys(window.currentProduct.colorImages).find(
      c => window.currentProduct.colorImages[c] === src
    );
    if (matchedColor) {
      document.querySelectorAll('#colors-container .color-option').forEach(opt => {
        const val = (opt.dataset.color || opt.textContent).trim();
        opt.classList.toggle('selected', val === matchedColor);
      });
      const label = document.getElementById('selected-color-label');
      if (label) label.textContent = matchedColor;
    }
  }
}

function selectOption(el, type) {
  el.parentElement.querySelectorAll('.' + (type === 'size' ? 'size-option' : 'color-option')).forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  const value = (el.dataset.color || el.textContent).trim();
  const label = document.getElementById(type === 'size' ? 'selected-size-label' : 'selected-color-label');
  if (label) label.textContent = value;

  if (type === 'color' && window.currentProduct && window.currentProduct.colorImages) {
    const colorImg = window.currentProduct.colorImages[value];
    if (colorImg) {
      const mainImg = document.getElementById('main-product-img');
      if (mainImg) mainImg.src = colorImg;
      document.querySelectorAll('#product-thumbs img').forEach(thumb => {
        thumb.classList.toggle('active', thumb.dataset.src === colorImg || thumb.getAttribute('src') === colorImg);
      });
    }
  }
}

function changeQty(delta) {
  const input = document.getElementById('qty-input');
  if (input) {
    const val = Math.max(1, parseInt(input.value) + delta);
    input.value = val;
  }
}

const DRIPLY_WHATSAPP_URL = 'https://wa.me/message/FAYCQLNKMCLCD1';

function initSupportWidget() {
  if (document.getElementById('driply-support-widget')) return;
  const widget = document.createElement('div');
  widget.id = 'driply-support-widget';
  widget.className = 'support-widget';
  widget.innerHTML = `
    <div class="support-card" id="support-card" role="dialog" aria-label="الدعم الفني Driply">
      <div class="support-card-header">
        <div class="support-card-title">
          <div class="support-card-avatar"><i class="fas fa-headset"></i></div>
          <div>
            <strong>الدعم الفني — Driply</strong>
            <span>رد سريع عبر واتساب لخدمتك</span>
          </div>
        </div>
        <button type="button" class="support-card-close" id="support-close-btn" aria-label="إغلاق">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="support-card-body">
        <div class="support-greeting">
          أهلاً بيك في Driply! اختر موضوع استفسارك وهنحولك فوراً للدعم الفني على واتساب:
        </div>
        <div class="support-topics">
          <a href="${DRIPLY_WHATSAPP_URL}" target="_blank" rel="noopener noreferrer" class="support-topic-btn">
            <span class="support-topic-main"><i class="fas fa-ruler-combined"></i><span>استفسار عن المقاسات والخامات</span></span>
            <i class="fas fa-arrow-left"></i>
          </a>
          <a href="${DRIPLY_WHATSAPP_URL}" target="_blank" rel="noopener noreferrer" class="support-topic-btn">
            <span class="support-topic-main"><i class="fas fa-shipping-fast"></i><span>متابعة أو تعديل طلب حالي</span></span>
            <i class="fas fa-arrow-left"></i>
          </a>
          <a href="${DRIPLY_WHATSAPP_URL}" target="_blank" rel="noopener noreferrer" class="support-topic-btn">
            <span class="support-topic-main"><i class="fas fa-exchange-alt"></i><span>الاستبدال أو المساعدة في الدفع</span></span>
            <i class="fas fa-arrow-left"></i>
          </a>
        </div>
        <a href="${DRIPLY_WHATSAPP_URL}" target="_blank" rel="noopener noreferrer" class="support-wa-cta">
          <i class="fab fa-whatsapp"></i> تواصل مباشرة عبر واتساب
        </a>
      </div>
    </div>
    <button type="button" class="support-fab" id="support-fab" aria-expanded="false" aria-controls="support-card">
      <span class="support-fab-dot" aria-hidden="true"></span>
      <i class="fab fa-whatsapp"></i>
      <span>الدعم الفني</span>
    </button>
  `;
  document.body.appendChild(widget);

  const fab = document.getElementById('support-fab');
  const card = document.getElementById('support-card');
  const closeBtn = document.getElementById('support-close-btn');

  function setOpen(open) {
    card.classList.toggle('open', open);
    fab.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  fab.addEventListener('click', () => setOpen(!card.classList.contains('open')));
  closeBtn.addEventListener('click', () => setOpen(false));
  document.addEventListener('click', (e) => {
    if (card.classList.contains('open') && !widget.contains(e.target)) {
      setOpen(false);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && card.classList.contains('open')) {
      setOpen(false);
    }
  });
}

document.addEventListener('DOMContentLoaded', function() {
  initSupportWidget();
  if (document.getElementById('products-container')) initShopFilters();
  if (document.getElementById('product-detail-name')) initProductPage();
});
