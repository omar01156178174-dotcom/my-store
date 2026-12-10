// منتجات Driply — الأسعار الرسمية لأول دفعة
// ملاحظة: الصور الحالية مؤقتة لحد ما تتصور القطع الحقيقية.
const CATEGORY_NAMES = {
  tops: 'هوديز وسويت شيرت',
  pants: 'سويت بانتس',
  sets: 'أطقم'
};

const products = [
  {
    id: 1, name: 'هودي Driply أوفرسايز', category: 'tops', categoryName: CATEGORY_NAMES.tops,
    price: 799,
    image: 'images/hoodie-black.jpg',
    images: ['images/hoodie-black.jpg', 'images/hoodie-grey.jpg', 'images/hoodie-navy.jpg'],
    colorImages: {
      'أسود': 'images/hoodie-black.jpg',
      'رمادي': 'images/hoodie-grey.jpg',
      'كحلي': 'images/hoodie-navy.jpg'
    },
    sizes: ['M','L','XL','XXL'], colors: ['أسود','رمادي','كحلي'],
    description: 'هودي سادة بقصة أوفرسايز وخامة تقيلة للشتا، بهود وجيب كنغر. البراند على التيكيت والتغليف.',
    badge: 'جديد', badgeType: 'new', featured: true, isNew: true
  },
  {
    id: 2, name: 'سويت بانتس Driply', category: 'pants', categoryName: CATEGORY_NAMES.pants,
    price: 699,
    image: 'images/sweatpants-placeholder.svg',
    images: ['images/sweatpants-placeholder.svg'],
    sizes: ['M','L','XL','XXL'], colors: ['أسود','رمادي'],
    description: 'سويت بانتس سادة بخامة تقيلة ووسط أستك ورباط، مريح طول اليوم.',
    badge: 'جديد', badgeType: 'new', featured: true, isNew: true
  },
  {
    id: 3, name: 'طقم Driply (هودي + سويت بانتس)', category: 'sets', categoryName: CATEGORY_NAMES.sets,
    price: 1399,
    image: 'images/hero-streetwear.jpg',
    images: ['images/hero-streetwear.jpg', 'images/hoodie-black.jpg', 'images/sweatpants-placeholder.svg'],
    sizes: ['M','L','XL','XXL'], colors: ['أسود','رمادي'],
    description: 'الطقم الكامل: هودي أوفرسايز + سويت بانتس. أوفر من شرا القطعتين لوحدهم (1,498 ج.م) والشحن عليه مجاني.',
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
