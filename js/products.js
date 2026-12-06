const products = [
  {
    id: 1, name: 'تيشيرت كلاسيك بريميوم', category: 'tshirts', categoryName: 'تيشيرتات',
    price: 299, oldPrice: 399,
    image: 'images/tee-white.jpg',
    images: ['images/tee-white.jpg', 'images/tee-black.jpg', 'images/tee-grey.jpg'],
    colorImages: {
      'أبيض': 'images/tee-white.jpg',
      'أسود': 'images/tee-black.jpg',
      'رمادي': 'images/tee-grey.jpg'
    },
    sizes: ['M','L','XL','XXL'], colors: ['أبيض','أسود','رمادي'],
    description: 'تيشيرت كلاسيك بريميوم مصنوع من أجود أنواع القطن المصري 100٪. تصميم بسيط وأنيق مناسب لكل المناسبات اليومية والكاجوال.',
    rating: 4.5, reviews: 128, badge: 'خصم 25%', badgeType: 'sale', featured: true, isNew: false
  },
  {
    id: 2, name: 'تيشيرت أسود مطبوع', category: 'tshirts', categoryName: 'تيشيرتات',
    price: 349, oldPrice: null,
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&q=80',
    images: ['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&q=80'],
    sizes: ['M','L','XL'], colors: ['أسود'],
    description: 'تيشيرت أسود بطبعة عصرية حصرية. مصنوع من قماش ناعم ومريح للاستخدام اليومي.',
    rating: 4.8, reviews: 95, badge: 'جديد', badgeType: 'new', featured: true, isNew: true
  },
  {
    id: 3, name: 'بنطلون جينز سليم فيت', category: 'pants', categoryName: 'بناطيل',
    price: 499, oldPrice: 650,
    image: 'images/jeans-darkblue.jpg',
    images: ['images/jeans-darkblue.jpg', 'images/jeans-black.jpg', 'images/jeans-grey.jpg'],
    colorImages: {
      'أزرق داكن': 'images/jeans-darkblue.jpg',
      'أسود': 'images/jeans-black.jpg',
      'رمادي': 'images/jeans-grey.jpg'
    },
    sizes: ['28','30','32','34','36'], colors: ['أزرق داكن','أسود','رمادي'],
    description: 'بنطلون جينز سليم فيت من أجود أنواع الجينز. تصميم عصري يناسب جميع الاستخدامات اليومية.',
    rating: 4.6, reviews: 200, badge: 'الأكثر مبيعاً', badgeType: 'best', featured: true, isNew: false
  },
  {
    id: 4, name: 'بنطلون كاجوال', category: 'pants', categoryName: 'بناطيل',
    price: 449, oldPrice: null,
    image: 'images/chino-beige.jpg',
    images: ['images/chino-beige.jpg', 'images/chino-khaki.jpg', 'images/chino-lightgrey.jpg'],
    colorImages: {
      'بيج': 'images/chino-beige.jpg',
      'كاكي': 'images/chino-khaki.jpg',
      'رمادي فاتح': 'images/chino-lightgrey.jpg'
    },
    sizes: ['28','30','32','34','36'], colors: ['بيج','كاكي','رمادي فاتح'],
    description: 'بنطلون كاجوال أنيق مثالي للإطلالات العصرية المريحة. مصنوع من قماش خفيف الوزن.',
    rating: 4.3, reviews: 67, badge: 'جديد', badgeType: 'new', featured: false, isNew: true
  },
  {
    id: 7, name: 'هودي بريميوم', category: 'tshirts', categoryName: 'هوديز وتيشيرتات',
    price: 549, oldPrice: 699,
    image: 'images/hoodie-grey.jpg',
    images: ['images/hoodie-grey.jpg', 'images/hoodie-black.jpg', 'images/hoodie-navy.jpg'],
    colorImages: {
      'رمادي': 'images/hoodie-grey.jpg',
      'أسود': 'images/hoodie-black.jpg',
      'كحلي': 'images/hoodie-navy.jpg'
    },
    sizes: ['M','L','XL','XXL'], colors: ['رمادي','أسود','كحلي'],
    description: 'هودي بريميوم دافئ ومريح. مصنوع من قماش فليس عالي الجودة مع هود وجيب كنغر.',
    rating: 4.6, reviews: 89, badge: 'خصم 21%', badgeType: 'sale', featured: true, isNew: false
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

function generateStars(rating) {
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) stars += 'star';
    else if (i - rating < 1) stars += 'star-half-alt';
    else stars += 'star';
  }
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  let html = '';
  for (let i = 0; i < full; i++) html += '<i class="fas fa-star"></i>';
  if (half) html += '<i class="fas fa-star-half-alt"></i>';
  for (let i = 0; i < empty; i++) html += '<i class="far fa-star"></i>';
  return html;
}

function formatPrice(price) {
  return price.toLocaleString('ar-EG') + ' ج.م';
}

function createProductCard(product) {
  const badgeHtml = product.badge
    ? `<span class="product-badge ${product.badgeType === 'new' ? 'new' : product.badgeType === 'best' ? 'best' : ''}">${product.badge}</span>`
    : '';
  const oldPriceHtml = product.oldPrice
    ? `<span class="price-old">${formatPrice(product.oldPrice)}</span>`
    : '';
  return `
    <div class="product-card" data-id="${product.id}">
      <div class="product-img-wrap">
        ${badgeHtml}
        <a href="product.html?id=${product.id}" class="product-img-link" aria-label="${product.name}">
          <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy">
        </a>
        <div class="product-actions">
          <button class="btn btn-primary" onclick="addToCart(${product.id})"><i class="fas fa-shopping-cart"></i> أضف للسلة</button>
          <button class="product-wishlist" title="أضف للمفضلة"><i class="far fa-heart"></i></button>
          <a href="product.html?id=${product.id}" class="product-wishlist" title="عرض المنتج"><i class="fas fa-eye"></i></a>
        </div>
      </div>
      <div class="product-info">
        <span class="product-category">${product.categoryName}</span>
        <a href="product.html?id=${product.id}" class="product-name">${product.name}</a>
        <div class="product-rating">
          <span class="stars">${generateStars(product.rating)}</span>
          <span class="rating-count">(${product.reviews})</span>
        </div>
        <div class="product-price">
          <span class="price-current">${formatPrice(product.price)}</span>
          ${oldPriceHtml}
        </div>
      </div>
    </div>
  `;
}
