// منتجات Driply — الأسعار الرسمية لأول دفعة
// ملاحظة: الصور الحالية مؤقتة لحد ما تتصور القطع الحقيقية.
const CATEGORY_NAMES = {
  tops: 'Crewneck',
  pants: 'Sweatpants',
  sets: 'Sets'
};

// قياسات الكرو نيك الحقيقية بالسنتي، والقطعة مفرودة (من غير شد):
// width = من الباط للباط · length = من الكتف جنب الرقبة لآخر الأستك · sleeve = من تحت الباط لآخر الكم
// height / weight = اقتراح تقريبي للي بيلبس المقاس. قياسات البنطلون لسه متاخدتش.
const CREW_SIZES = [
  { size: 'M',   width: 56, length: 64, sleeve: 50,   height: 'لحد 175', weight: 'لحد 72' },
  { size: 'L',   width: 61, length: 65, sleeve: 52.5, height: '170–181', weight: '72–84' },
  { size: 'XL',  width: 63, length: 66, sleeve: 53.5, height: '175–188', weight: '84–95' },
  { size: 'XXL', width: 68.5, length: 66.5, sleeve: 56,   height: '175–190', weight: '95–118' }
];

const products = [
  {
    id: 1, name: 'Driply Crewneck', category: 'tops', categoryName: CATEGORY_NAMES.tops,
    price: 700,
    image: 'images/crew-black.jpg',
    images: ['images/crew-black.jpg', 'images/look-black-gray.jpg', 'images/crew-gray.jpg', 'images/crew-burgundy.jpg', 'images/look-burgundy-black.jpg'],
    colorImages: {
      'Black': 'images/crew-black.jpg',
      'Gray': 'images/crew-gray.jpg',
      'Burgundy': 'images/crew-burgundy.jpg'
    },
    // صور صفحة المنتج (1024px) لكل لون
    looks: { 'Black': 'images/look-black-gray.jpg', 'Gray': 'images/look-gray-black.jpg', 'Burgundy': 'images/look-burgundy-black.jpg' },
    sizes: ['M','L','XL','XXL'], colors: ['Black','Gray','Burgundy'],
    description: 'كرو نيك (راوند) سادة بقصة أوفرسايز وخامة تقيلة للشتا. البراند على التيكيت والتغليف.',
    badge: 'New', featured: true, isNew: true
  },
  {
    id: 2, name: 'Driply Sweatpants', category: 'pants', categoryName: CATEGORY_NAMES.pants,
    price: 699,
    image: 'images/pants-gray.jpg',
    images: ['images/pants-gray.jpg', 'images/look-black-gray.jpg', 'images/pants-black.jpg', 'images/look-gray-black.jpg'],
    colorImages: {
      'Gray': 'images/pants-gray.jpg',
      'Black': 'images/pants-black.jpg'
    },
    looks: { 'Gray': 'images/look-black-gray.jpg', 'Black': 'images/look-gray-black.jpg' },
    sizes: ['M','L','XL','XXL'], colors: ['Gray','Black'],
    description: 'سويت بانتس سادة بقصة واسعة وخامة تقيلة، وسط أستك ورباط وجيوب جانبية.',
    badge: 'New', featured: true, isNew: true
  },
  {
    id: 3, name: 'Driply Set (Crewneck + Sweatpants)', category: 'sets', categoryName: CATEGORY_NAMES.sets,
    price: 1299,
    image: 'images/look-black-gray.jpg',
    images: ['images/look-black-gray.jpg', 'images/look-gray-gray.jpg', 'images/look-black-black.jpg', 'images/look-gray-black.jpg', 'images/look-burgundy-gray.jpg', 'images/look-burgundy-black.jpg'],
    colorImages: {
      'Black + Gray': 'images/look-black-gray.jpg',
      'Gray + Gray': 'images/look-gray-gray.jpg',
      'Black + Black': 'images/look-black-black.jpg',
      'Gray + Black': 'images/look-gray-black.jpg',
      'Burgundy + Gray': 'images/look-burgundy-gray.jpg',
      'Burgundy + Black': 'images/look-burgundy-black.jpg'
    },
    sizes: ['M','L','XL','XXL'],
    colors: ['Black + Gray','Gray + Gray','Black + Black','Gray + Black','Burgundy + Gray','Burgundy + Black'],
    description: 'الطقم الكامل: كرو نيك + سويت بانتس، اختار لون التوب + لون البنطلون. أوفر من شرا القطعتين لوحدهم (1,399 ج.م) والشحن عليه مجاني.',
    badge: 'شحن مجاني · وفّر 100', featured: true, isNew: true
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
