import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Product from '@/models/Product';
import HeroBanner from '@/models/HeroBanner';
import Order from '@/models/Order';

export const DEFAULT_BANNERS = [
  {
    _id: 'default-banner-1',
    title: 'Main Celebration Hero',
    badgeText: 'FRESH & DELICIOUS CAKES',
    headline: 'Made with love, just for',
    highlightText: 'you',
    subtitle:
      'Beautifully crafted cakes for every celebration, made with the finest artisanal ingredients.',
    ctaPrimaryText: 'SHOP NOW',
    ctaPrimaryLink: '/shop',
    ctaSecondaryText: 'CUSTOM CAKES',
    ctaSecondaryLink: '/shop?category=Custom+Cakes',
    imageUrl: '/images/hero-cake.jpg',
    promoBadgeText: 'SAME DAY DELIVERY',
    socialProofText: 'Loved by 10,000+ customers',
    ratingText: '4.9 (2,345 reviews)',
    isActive: true,
    sortOrder: 1,
  },
  {
    _id: 'default-banner-2',
    title: 'Weekend Chocolate Special',
    badgeText: 'LIMITED EDITION DROP',
    headline: 'Rich Belgian cocoa, crafted for',
    highlightText: 'moments',
    subtitle:
      'Indulge in velvety dark chocolate ganache and hand-piped buttercream delivered fresh to your door.',
    ctaPrimaryText: 'EXPLORE CAKES',
    ctaPrimaryLink: '/shop?category=Signature+Cakes',
    ctaSecondaryText: 'BIRTHDAY PICKS',
    ctaSecondaryLink: '/shop?occasion=Birthday',
    imageUrl: '/images/cake-chocolate.jpg',
    promoBadgeText: 'FREE GIFT CARD',
    socialProofText: 'Freshly baked every morning',
    ratingText: '4.9 (1,820 reviews)',
    isActive: false,
    sortOrder: 2,
  },
];

export const DEFAULT_PRODUCTS = [
  {
    _id: 'default-prod-1',
    name: 'Chocolate Bliss Cake',
    slug: 'chocolate-bliss-cake',
    description:
      'Decadent three-layer Belgian dark chocolate sponge finished with silky chocolate ganache drip and piped cocoa buttercream swirls.',
    price: 36,
    compareAtPrice: 44,
    category: 'Signature Cakes',
    occasion: 'Birthday',
    badge: '',
    rating: 4.9,
    reviewsCount: 842,
    stock: 18,
    weight: '1 kg (Serves 8-10)',
    flavors: ['Belgian Dark Chocolate', 'Mocha Fudge', 'Hazelnut Praline'],
    images: ['/images/cake-chocolate.jpg'],
    isBestSeller: true,
    isTrending: false,
    isActive: true,
  },
  {
    _id: 'default-prod-2',
    name: 'Strawberry Shortcake',
    slug: 'strawberry-shortcake',
    description:
      'Feather-light vanilla sponge layered with fresh Chantilly whipped cream and sweet hand-picked strawberries.',
    price: 38,
    compareAtPrice: 45,
    category: 'Signature Cakes',
    occasion: 'Anniversary',
    badge: 'BEST SELLER',
    rating: 5.0,
    reviewsCount: 1126,
    stock: 22,
    weight: '1 kg (Serves 8-10)',
    flavors: ['Fresh Strawberry Cream', 'Vanilla Bean'],
    images: ['/images/cake-strawberry.jpg'],
    isBestSeller: true,
    isTrending: false,
    isActive: true,
  },
  {
    _id: 'default-prod-3',
    name: 'Red Velvet Dream',
    slug: 'red-velvet-dream',
    description:
      'Velvety crimson cocoa sponge paired with tangy Madagascar vanilla cream cheese frosting and piped cream rosettes.',
    price: 34,
    compareAtPrice: null,
    category: 'Signature Cakes',
    occasion: 'Anniversary',
    badge: '',
    rating: 4.8,
    reviewsCount: 754,
    stock: 15,
    weight: '1 kg (Serves 8-10)',
    flavors: ['Classic Red Velvet', 'White Chocolate Cream Cheese'],
    images: ['/images/cake-redvelvet.jpg'],
    isBestSeller: true,
    isTrending: false,
    isActive: true,
  },
  {
    _id: 'default-prod-4',
    name: 'Mango Delight Cake',
    slug: 'mango-delight-cake',
    description:
      'Sun-ripened golden mango compote folded into airy mascarpone mousse over soft sponge, crowned with fresh diced mangoes.',
    price: 35,
    compareAtPrice: 40,
    category: 'Signature Cakes',
    occasion: 'Corporate',
    badge: '',
    rating: 4.9,
    reviewsCount: 532,
    stock: 14,
    weight: '1 kg (Serves 8-10)',
    flavors: ['Alphonso Mango', 'Mango Passionfruit'],
    images: ['/images/cake-mango.jpg'],
    isBestSeller: true,
    isTrending: false,
    isActive: true,
  },
  {
    _id: 'default-prod-5',
    name: 'Minimalist Korean Cake',
    slug: 'minimalist-korean-cake',
    description:
      'Soft pastel blush buttercream with delicate floral piping and custom handwritten celebration message.',
    price: 32,
    compareAtPrice: null,
    category: 'Bento & Mini',
    occasion: 'Birthday',
    badge: 'TRENDING',
    rating: 4.9,
    reviewsCount: 418,
    stock: 20,
    weight: '750 g (Serves 5-6)',
    flavors: ['Vanilla Strawberry', 'Matcha Cream', 'Earl Grey'],
    images: ['/images/cake-korean.jpg'],
    isBestSeller: false,
    isTrending: true,
    isActive: true,
  },
  {
    _id: 'default-prod-6',
    name: 'Vintage Heart Cake',
    slug: 'vintage-heart-cake',
    description:
      'Romantic Lambeth-piped heart cake adorned with ruffled pastel rose buttercream borders and pearl accents.',
    price: 39,
    compareAtPrice: 46,
    category: 'Custom Cakes',
    occasion: 'Wedding',
    badge: 'LIMITED',
    rating: 5.0,
    reviewsCount: 389,
    stock: 10,
    weight: '1 kg (Serves 8-10)',
    flavors: ['Raspberry Rose', 'Strawberry Champagne', 'Vanilla Almond'],
    images: ['/images/cake-heart.jpg'],
    isBestSeller: false,
    isTrending: true,
    isActive: true,
  },
  {
    _id: 'default-prod-7',
    name: 'Bento Love Box Cake',
    slug: 'bento-love-box-cake',
    description:
      'Adorable 4-inch lunchbox bento cake perfect for cozy two-person celebrations, birthdays, and surprise gifts.',
    price: 18,
    compareAtPrice: null,
    category: 'Bento & Mini',
    occasion: 'Kids',
    badge: 'CUTE PICK',
    rating: 4.8,
    reviewsCount: 640,
    stock: 30,
    weight: '400 g (Serves 2-3)',
    flavors: ['Cookies & Cream', 'Vanilla Confetti', 'Chocolate Fudge'],
    images: ['/images/cake-korean.jpg'],
    isBestSeller: false,
    isTrending: true,
    isActive: true,
  },
  {
    _id: 'default-prod-8',
    name: 'Royal Berry Pedestal Cake',
    slug: 'royal-berry-pedestal-cake',
    description:
      'Our signature celebration centerpiece coated in whipped Swiss meringue buttercream and topped with fresh mixed berries.',
    price: 45,
    compareAtPrice: 52,
    category: 'Custom Cakes',
    occasion: 'Wedding',
    badge: 'SIGNATURE',
    rating: 5.0,
    reviewsCount: 912,
    stock: 12,
    weight: '1.5 kg (Serves 12-14)',
    flavors: ['Mixed Berry Chantilly', 'Lemon Elderflower'],
    images: ['/images/hero-cake.jpg'],
    isBestSeller: false,
    isTrending: true,
    isActive: true,
  },
  {
    _id: 'default-prod-9',
    name: 'Strawberry Swirl Cupcakes (Box of 6)',
    slug: 'strawberry-swirl-cupcakes',
    description:
      'Half-dozen moist vanilla bean cupcakes crowned with tall strawberry buttercream swirls and glazed cherries.',
    price: 22,
    compareAtPrice: null,
    category: 'Cupcakes',
    occasion: 'Kids',
    badge: 'POPULAR',
    rating: 4.9,
    reviewsCount: 295,
    stock: 28,
    weight: '6 Pieces',
    flavors: ['Strawberry Vanilla', 'Double Chocolate'],
    images: ['/images/newsletter-cupcake.jpg'],
    isBestSeller: false,
    isTrending: true,
    isActive: true,
  },
];

let seededInSession = false;

export async function ensureSeedData(force = false) {
  if (seededInSession && !force) return { seeded: false };

  await connectDB();

  const [productCount, bannerCount, userCount, orderCount] = await Promise.all([
    Product.countDocuments(),
    HeroBanner.countDocuments(),
    User.countDocuments(),
    Order.countDocuments(),
  ]);

  if (userCount === 0 || force) {
    const adminExists = await User.findOne({ email: 'admin@cakeluv.com' });
    if (!adminExists) {
      const adminHash = await bcrypt.hash('admin123', 10);
      const custHash = await bcrypt.hash('customer123', 10);
      await User.create([
        {
          name: 'Sarah Jenkins (Owner)',
          email: 'admin@cakeluv.com',
          passwordHash: adminHash,
          role: 'admin',
          provider: 'credentials',
          phone: '+880 1711-000111',
          address: 'Banani Road 11, Dhaka',
        },
        {
          name: 'Ayesha Rahman',
          email: 'ayesha@example.com',
          passwordHash: custHash,
          role: 'customer',
          provider: 'credentials',
          phone: '+880 1812-345678',
          address: 'Dhanmondi 27, Dhaka',
        },
        {
          name: 'Rafiq Hasan',
          email: 'rafiq@example.com',
          passwordHash: custHash,
          role: 'customer',
          provider: 'credentials',
          phone: '+880 1911-987654',
          address: 'Uttara Sector 7, Dhaka',
        },
      ]);
    }
  }

  if (bannerCount === 0) {
    await HeroBanner.insertMany(
      DEFAULT_BANNERS.map(({ _id, ...rest }) => rest)
    );
  }

  let insertedProducts = [];
  if (productCount === 0) {
    insertedProducts = await Product.insertMany(
      DEFAULT_PRODUCTS.map(({ _id, ...rest }) => rest)
    );
  }

  if (orderCount === 0) {
    const firstProd = insertedProducts[0] || (await Product.findOne());
    const secondProd = insertedProducts[1] || firstProd;
    const customer = await User.findOne({ email: 'ayesha@example.com' });

    if (firstProd) {
      await Order.create([
        {
          orderNumber: 'CLV-1001',
          userId: customer?._id || null,
          customerName: 'Ayesha Rahman',
          customerEmail: 'ayesha@example.com',
          customerPhone: '+880 1812-345678',
          shippingAddress: 'House 42, Road 27, Dhanmondi',
          city: 'Dhaka',
          deliveryNote: 'Write Happy Birthday Mom on top',
          items: [
            {
              productId: String(secondProd._id),
              name: secondProd.name,
              price: secondProd.price,
              quantity: 1,
              image: secondProd.images?.[0] || '/images/cake-strawberry.jpg',
              cakeMessage: 'Happy Birthday Mom!',
            },
          ],
          subtotal: secondProd.price,
          shippingFee: 0,
          discount: 0,
          total: secondProd.price,
          paymentMethod: 'cod',
          paymentStatus: 'paid',
          status: 'delivered',
        },
        {
          orderNumber: 'CLV-1002',
          userId: null,
          customerName: 'Rafiq Hasan',
          customerEmail: 'rafiq@example.com',
          customerPhone: '+880 1911-987654',
          shippingAddress: 'Sector 7, Road 14, Uttara',
          city: 'Dhaka',
          deliveryNote: 'Deliver before 5 PM',
          items: [
            {
              productId: String(firstProd._id),
              name: firstProd.name,
              price: firstProd.price,
              quantity: 2,
              image: firstProd.images?.[0] || '/images/cake-chocolate.jpg',
              cakeMessage: 'Congrats!',
            },
          ],
          subtotal: firstProd.price * 2,
          shippingFee: 3,
          discount: 0,
          total: firstProd.price * 2 + 3,
          paymentMethod: 'card',
          paymentStatus: 'paid',
          status: 'processing',
        },
      ]);
    }
  }

  seededInSession = true;
  return { seeded: true };
}
