// السلة + الشحن + كود الخصم + الدرج الجانبي
const SHIPPING_FEE = 50;
const DISCOUNT_MIN = 1200;   // أقل إجمالي لاستخدام كود "الطلب الجاي"
const DISCOUNT_VALUE = 100;  // قيمة الخصم

let cart = [];
try { cart = JSON.parse(localStorage.getItem('store-cart')) || []; } catch (e) { cart = []; }
// نشيل المنتجات اللي مبقتش موجودة ونحدّث الأسعار من الكتالوج
const OLD_COLORS = { 'أسود': 'Black', 'رمادي': 'Gray', 'نبيتي': 'Burgundy' };
cart = cart.filter(item => getProductById(item.id)).map(item => {
  const p = getProductById(item.id);
  item.color = String(item.color || '').split('+').map(c => OLD_COLORS[c.trim()] || c.trim()).join(' + ');
  if (!p.colors.includes(item.color)) item.color = p.colors[0];
  item.key = `${item.id}-${item.size}-${item.color}`;
  const image = (p.colorImages && p.colorImages[item.color]) || p.image;
  return Object.assign({}, item, { name: p.name, price: p.price, image });
});
localStorage.setItem('store-cart', JSON.stringify(cart));

function saveCart() {
  localStorage.setItem('store-cart', JSON.stringify(cart));
  updateCartBadge();
  renderCart();
  renderMiniCart();
}

function updateCartBadge() {
  const total = getCartCount();
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = total;
    el.style.display = total > 0 ? 'block' : 'none';
  });
}

function cartHasSet(items) {
  return (items || cart).some(item => {
    const p = getProductById(item.id);
    return p && p.category === 'sets';
  });
}

function getShippingCost(items) {
  items = items || cart;
  if (!items.length) return 0;
  return cartHasSet(items) ? 0 : SHIPPING_FEE;
}

function getCartTotal(items) {
  return (items || cart).reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

// كود الخصم المتطبق (بيتأكد منه السيرفر في صفحة الدفع)
function getAppliedDiscount(subtotal) {
  let d = null;
  try { d = JSON.parse(localStorage.getItem('driply-discount')); } catch (e) {}
  if (!d || !d.code) return null;
  if ((subtotal == null ? getCartTotal() : subtotal) < DISCOUNT_MIN) return Object.assign({}, d, { amount: 0, blocked: true });
  return Object.assign({}, d, { amount: DISCOUNT_VALUE });
}

function addToCart(productId, qty = 1, size = null, color = null, opts = {}) {
  const product = getProductById(productId);
  if (!product) return;
  const selectedSize = size || product.sizes[0];
  const selectedColor = color || product.colors[0];
  const key = `${productId}-${selectedSize}-${selectedColor}`;
  const existing = cart.find(item => item.key === key);
  if (existing) existing.qty += qty;
  else {
    const image = (product.colorImages && product.colorImages[selectedColor]) || product.image;
    cart.push({ key, id: product.id, name: product.name, price: product.price, image, size: selectedSize, color: selectedColor, qty });
  }
  saveCart();
  if (typeof dTrack === 'function') dTrack('AddToCart', { value: product.price * qty, content_ids: [String(product.id)], content_name: product.name, content_type: 'product' });
  if (opts.silent) return;
  if (typeof openDrawer === 'function' && document.getElementById('cart-drawer')) openDrawer('cart-drawer');
  else showToast(`اتضاف "${product.name}" للسلة`);
}

function removeFromCart(key) {
  cart = cart.filter(item => item.key !== key);
  saveCart();
}

function updateQty(key, delta) {
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty = Math.max(1, Math.min(10, item.qty + delta));
  saveCart();
}

// "كمّل الطقم": لو معاه كرو نيك من غير بنطلون (أو العكس) نقترح الطقم
function getUpsell() {
  const hasTop = cart.find(i => (getProductById(i.id) || {}).category === 'tops');
  const hasPants = cart.find(i => (getProductById(i.id) || {}).category === 'pants');
  if (cartHasSet() || (!hasTop && !hasPants)) return null;
  if (hasTop && hasPants && hasTop.qty === 1 && hasPants.qty === 1 && hasTop.size === hasPants.size) {
    return { text: 'معاك Crewneck و Sweatpants، يعني Set! حوّلهم لطقم بـ1,399 ووفّر 99 ج.م والشحن مجاني.', action: 'merge', top: hasTop, pants: hasPants };
  }
  if (hasTop && hasPants) return null;
  return { text: hasTop ? 'كمّل الطقم بـ Sweatpants: الطقم بـ1,399 بدل 1,498 والشحن مجاني.' : 'كمّل الطقم بـ Crewneck: الطقم بـ1,399 بدل 1,498 والشحن مجاني.', action: 'link' };
}

function applyUpsell() {
  const u = getUpsell();
  if (!u || u.action !== 'merge') return;
  cart = cart.filter(i => i.key !== u.top.key && i.key !== u.pants.key);
  const set = getProductById(3);
  let combo = `${u.top.color} + ${u.pants.color}`;
  if (!set.colors.includes(combo)) combo = set.colors[0];
  addToCart(3, 1, u.top.size, combo, { silent: true });
  showToast('اتحولوا لطقم: وفّرت 99 ج.م والشحن مجاني');
}

function lineHtml(item) {
  return `
    <div class="line">
      <img src="${item.image}" alt="${item.name}">
      <div>
        <div class="n">${item.name}</div>
        <div class="m">${item.color} · Size ${item.size}</div>
        <div class="ctl">
          <div class="qty"><button type="button" onclick="updateQty('${item.key}', -1)" aria-label="أقل">−</button><span>${item.qty}</span><button type="button" onclick="updateQty('${item.key}', 1)" aria-label="أكتر">+</button></div>
          <button type="button" class="rm" onclick="removeFromCart('${item.key}')">شيل</button>
        </div>
      </div>
      <div class="p">${formatPrice(item.price * item.qty)}</div>
    </div>`;
}

function summaryHtml() {
  const subtotal = getCartTotal();
  const shipping = getShippingCost();
  const d = getAppliedDiscount(subtotal);
  const disc = d && d.amount ? d.amount : 0;
  return `
    <div class="sum-row"><span>المجموع</span><span>${formatPrice(subtotal)}</span></div>
    <div class="sum-row"><span>الشحن</span><span>${shipping === 0 ? 'مجاني' : formatPrice(shipping)}</span></div>
    ${disc ? `<div class="sum-row"><span>خصم (${d.code})</span><span>−${formatPrice(disc)}</span></div>` : ''}
    <div class="sum-row total"><span>الإجمالي</span><span>${formatPrice(Math.max(0, subtotal + shipping - disc))}</span></div>`;
}

function upsellHtml() {
  const u = getUpsell();
  if (!u) return shipHint();
  return `<div style="border:1px solid var(--ink);padding:14px;margin:14px 0;font-size:13px">
      <div style="margin-bottom:10px">${u.text}</div>
      ${u.action === 'merge'
        ? `<button type="button" class="btn block" style="height:42px" onclick="applyUpsell()">حوّلهم لطقم</button>`
        : `<a class="btn block ghost" style="height:42px" href="product.html?id=3">اختار الطقم</a>`}
    </div>`;
}

function shipHint() {
  if (!cart.length) return '';
  return cartHasSet()
    ? '<p class="ship-hint">✓ الشحن مجاني لأن طلبك فيه طقم.</p>'
    : '<p class="ship-hint">الشحن 50 ج.م لأي محافظة، ومجاني لو طلبك فيه طقم.</p>';
}

function emptyHtml() {
  return `<div class="empty"><p>سلتك فاضية.</p><a href="shop.html" class="btn">تسوق الكولكشن</a></div>`;
}

function renderMiniCart() {
  const b = document.getElementById('mini-cart-body');
  const f = document.getElementById('mini-cart-foot');
  const c = document.getElementById('mini-cart-count');
  if (!b) return;
  if (c) c.textContent = getCartCount();
  if (!cart.length) { b.innerHTML = emptyHtml(); if (f) f.style.display = 'none'; return; }
  b.innerHTML = cart.map(lineHtml).join('') + upsellHtml();
  if (f) {
    f.style.display = 'block';
    f.innerHTML = summaryHtml() + `<a href="checkout.html" class="btn block" style="margin-top:14px">إتمام الطلب</a><a href="cart.html" class="link" style="display:block;text-align:center;font-size:13px;margin-top:12px">عرض السلة</a>`;
  }
}

function renderCart() {
  const container = document.getElementById('cart-items-list');
  if (!container) return;
  const panel = document.getElementById('cart-summary');
  if (!cart.length) {
    container.innerHTML = emptyHtml();
    if (panel) panel.style.display = 'none';
    return;
  }
  container.innerHTML = cart.map(lineHtml).join('') + upsellHtml();
  if (panel) {
    panel.style.display = 'block';
    document.getElementById('cart-summary-rows').innerHTML = summaryHtml();
  }
}

function showToast(message, duration = 2800) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  renderCart();
  renderMiniCart();
});
