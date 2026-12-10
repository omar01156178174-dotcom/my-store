// منتجات Driply — الأسعار الرسمية لأول دفعة
// ملاحظة: الصور الحالية مؤقتة لحد ما تتصور القطع الحقيقية.
const CATEGORY_NAMES = {
  tops: 'سويت شيرت',
  pants: 'سويت بانتس',
  sets: 'أطقم'
};

const products = [
  {
    id: 1, name: 'سويت شيرت Driply كرو نيك', category: 'tops', categoryName: CATEGORY_NAMES.tops,
    price: 799,
    image: 'images/crew-black.jpg',
    images: ['images/crew-black.jpg', 'images/crew-gray.jpg', 'images/crew-burgundy.jpg'],
    colorImages: {
      'أسود': 'images/crew-black.jpg',
      'رمادي': 'images/crew-gray.jpg',
      'نبيتي': 'images/crew-burgundy.jpg'
    },
    sizes: ['M','L','XL','XXL'], colors: ['أسود','رمادي','نبيتي'],
    description: 'سويت شيرت سادة رقبة كرو نيك بقصة أوفرسايز وخامة تقيلة للشتا. البراند على التيكيت والتغليف.',
    badge: 'جديد', badgeType: 'new', featured: true, isNew: true
  },
  {
    id: 2, name: 'سويت بانتس Driply', category: 'pants', categoryName: CATEGORY_NAMES.pants,
    price: 699,
    image: 'images/pants-gray.jpg',
    images: ['images/pants-gray.jpg', 'images/pants-black.jpg'],
    colorImages: {
      'رمادي': 'images/pants-gray.jpg',
      'أسود': 'images/pants-black.jpg'
    },
    sizes: ['M','L','XL','XXL'], colors: ['رمادي','أسود'],
    description: 'سويت بانتس سادة بقصة واسعة وخامة تقيلة، وسط أستك ورباط وجيوب جانبية.',
    badge: 'جديد', badgeType: 'new', featured: true, isNew: true
  },
  {
    id: 3, name: 'طقم Driply (سويت شيرت + سويت بانتس)', category: 'sets', categoryName: CATEGORY_NAMES.sets,
    price: 1399,
    image: 'images/look-black-gray.jpg',
    images: ['images/look-black-gray.jpg', 'images/look-gray-gray.jpg', 'images/look-black-black.jpg', 'images/look-gray-black.jpg', 'images/look-burgundy-gray.jpg', 'images/look-burgundy-black.jpg'],
    colorImages: {
      'أسود + رمادي': 'images/look-black-gray.jpg',
      'رمادي + رمادي': 'images/look-gray-gray.jpg',
      'أسود + أسود': 'images/look-black-black.jpg',
      'رمادي + أسود': 'images/look-gray-black.jpg',
      'نبيتي + رمادي': 'images/look-burgundy-gray.jpg',
      'نبيتي + أسود': 'images/look-burgundy-black.jpg'
    },
    sizes: ['M','L','XL','XXL'],
    colors: ['أسود + رمادي','رمادي + رمادي','أسود + أسود','رمادي + أسود','نبيتي + رمادي','نبيتي + أسود'],
    description: 'الطقم الكامل: سويت شيرت كرو نيك + سويت بانتس، اختار لون التوب + لون البنطلون. أوفر من شرا القطعتين لوحدهم (1,498 ج.م) والشحن عليه مجاني.',
    badge: 'شحن مجاني', badgeType: 'best', featured: true, isNew: true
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
  return price.toLocaleString('ar-EG') + ' ج.م';
}

function createProductCard(product) {
  const badgeHtml = product.badge
    ? `<span class="product-badge ${product.badgeType === 'new' ? 'new' : product.badgeType === 'best' ? 'best' : ''}">${product.badge}</span>`
    : '';
  return `
    <div class="product-card" data-id="${product.id}">
      <div class="product-img-wrap">
        ${badgeHtml}
        <a href="product.html?id=${product.id}" class="product-img-link" aria-label="${product.name}">
          <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy">
        </a>
        <div class="product-actions">
          <a href="product.html?id=${product.id}" class="btn btn-primary"><i class="fas fa-ruler"></i> اختار المقاس</a>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category">${product.categoryName}</span>
        <a href="product.html?id=${product.id}" class="product-name">${product.name}</a>
        <div class="product-price">
          <span class="price-current">${formatPrice(product.price)}</span>
        </div>
      </div>
    </div>
  `;
}
