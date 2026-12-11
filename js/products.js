// منتجات Driply — الأسعار الرسمية لأول دفعة
// ملاحظة: الصور الحالية مؤقتة لحد ما تتصور القطع الحقيقية.
const CATEGORY_NAMES = {
  tops: 'Crewneck',
  pants: 'Sweatpants',
  sets: 'Sets'
};

const products = [
  {
    id: 1, name: 'Driply Crewneck', category: 'tops', categoryName: CATEGORY_NAMES.tops,
    price: 749,
    image: 'images/crew-black.jpg',
    images: ['images/crew-black.jpg', 'images/look-black-gray.jpg', 'images/crew-gray.jpg', 'images/crew-burgundy-real.jpg', 'images/real-bb-1.jpg'],
    colorImages: {
      'Black': 'images/crew-black.jpg',
      'Gray': 'images/crew-gray.jpg',
      'Burgundy': 'images/crew-burgundy-real.jpg'
    },
    // صور صفحة المنتج (1024px) لكل لون
    looks: { 'Black': 'images/look-black-gray.jpg', 'Gray': 'images/look-gray-black.jpg', 'Burgundy': 'images/real-bb-1.jpg' },
    // صور حقيقية إضافية بتظهر بعد الصورة الأولى للون ده
    extra: { 'Burgundy': ['images/crew-burgundy-fleece.jpg', 'images/real-bb-2.jpg', 'images/real-bb-3.jpg'] },
    detail: { src: 'images/crew-burgundy-fleece.jpg', caption: 'من جوه: بطانة فليس تقيلة وخياطة أوفرلوك على الأطراف.' },
    sizes: ['M','L','XL','XXL'], colors: ['Black','Gray','Burgundy'],
    description: 'كرو نيك (راوند) سادة بقصة أوفرسايز وخامة تقيلة للشتا. البراند على التيكيت والتغليف.',
    badge: 'New', featured: true, isNew: true
  },
  {
    id: 2, name: 'Driply Sweatpants', category: 'pants', categoryName: CATEGORY_NAMES.pants,
    price: 749,
    image: 'images/pants-gray.jpg',
    images: ['images/pants-gray.jpg', 'images/look-black-gray.jpg', 'images/pants-black-real.jpg', 'images/real-bb-2.jpg'],
    colorImages: {
      'Gray': 'images/pants-gray.jpg',
      'Black': 'images/pants-black-real.jpg'
    },
    looks: { 'Gray': 'images/look-black-gray.jpg', 'Black': 'images/real-bb-2.jpg' },
    extra: { 'Black': ['images/real-bb-1.jpg', 'images/real-bb-3.jpg'] },
    sizes: ['M','L','XL','XXL'], colors: ['Gray','Black'],
    description: 'سويت بانتس سادة بقصة واسعة وخامة تقيلة، وسط أستك ورباط وجيوب جانبية.',
    badge: 'New', featured: true, isNew: true
  },
  {
    id: 3, name: 'Driply Set (Crewneck + Sweatpants)', category: 'sets', categoryName: CATEGORY_NAMES.sets,
    price: 1399,
    image: 'images/look-black-gray.jpg',
    images: ['images/look-black-gray.jpg', 'images/look-gray-gray.jpg', 'images/look-black-black.jpg', 'images/look-gray-black.jpg', 'images/look-burgundy-gray.jpg', 'images/real-bb-1.jpg'],
    colorImages: {
      'Black + Gray': 'images/look-black-gray.jpg',
      'Gray + Gray': 'images/look-gray-gray.jpg',
      'Black + Black': 'images/look-black-black.jpg',
      'Gray + Black': 'images/look-gray-black.jpg',
      'Burgundy + Gray': 'images/look-burgundy-gray.jpg',
      'Burgundy + Black': 'images/real-bb-1.jpg'
    },
    extra: { 'Burgundy + Black': ['images/real-bb-2.jpg', 'images/real-bb-3.jpg', 'images/crew-burgundy-fleece.jpg'] },
    sizes: ['M','L','XL','XXL'],
    colors: ['Black + Gray','Gray + Gray','Black + Black','Gray + Black','Burgundy + Gray','Burgundy + Black'],
    description: 'الطقم الكامل: كرو نيك + سويت بانتس، اختار لون التوب + لون البنطلون. أوفر من شرا القطعتين لوحدهم (1,498 ج.م) والشحن عليه مجاني.',
    badge: 'شحن مجاني · وفّر 99', featured: true, isNew: true
  }
];

function getProductById(id) {
  return products.find(p => p.id === parseInt(id));
}

function getProductsByCategory(cat) {
  if (!cat || cat === 'all') return products;
  return products.filter(p => p.category === cat);
}

function getFeaturedProducts() {
  return products.filter(p => p.featured);
}

function formatPrice(price) {
  return Number(price).toLocaleString('en-US') + ' ج.م';
}

const COLOR_HEX = { 'Black': '#0a0a0a', 'Gray': '#b9b9b9', 'Burgundy': '#5e1222' };

function swatchHtml(color) {
  const parts = String(color).split('+').map(c => c.trim());
  const dots = parts.map(c => `<span class="color-swatch" style="background:${COLOR_HEX[c] || '#ddd'}"></span>`).join('');
  return parts.length > 1 ? `<span class="swatch-duo">${dots}</span>` : dots;
}

function createProductCard(product) {
  const alt = product.images[1] || product.image;
  const sw = product.category === 'sets'
    ? `<span style="font-size:12px;color:var(--mute)">${product.colors.length} color combos</span>`
    : product.colors.map(c => `<i style="background:${COLOR_HEX[c] || '#ddd'}" title="${c}"></i>`).join('');
  return `
    <a class="card rv" href="product.html?id=${product.id}">
      <div class="card-media">
        ${product.badge ? `<span class="card-tag">${product.badge}</span>` : ''}
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <img class="alt" src="${alt}" alt="" loading="lazy">
      </div>
      <div class="card-info">
        <span class="name">${product.name}</span>
        <span class="price">${formatPrice(product.price)}</span>
      </div>
      <div class="card-sw">${sw}</div>
    </a>`;
}
