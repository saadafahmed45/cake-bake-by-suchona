import mongoose from 'mongoose';

const HeroBannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    badgeText: { type: String, default: 'FRESH & DELICIOUS CAKES' },
    headline: { type: String, required: true },
    highlightText: { type: String, default: 'you' },
    subtitle: {
      type: String,
      default: 'Beautifully crafted cakes for every celebration, made with the finest ingredients.',
    },
    ctaPrimaryText: { type: String, default: 'SHOP NOW' },
    ctaPrimaryLink: { type: String, default: '/shop' },
    ctaSecondaryText: { type: String, default: 'CUSTOM CAKES' },
    ctaSecondaryLink: { type: String, default: '/shop?category=Custom+Cakes' },
    imageUrl: { type: String, default: '/images/hero-cake.png' },
    promoBadgeText: { type: String, default: 'SAME DAY DELIVERY' },
    socialProofText: { type: String, default: 'Loved by 10,000+ customers' },
    ratingText: { type: String, default: '4.9 (2,345 reviews)' },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export default mongoose.models.HeroBanner || mongoose.model('HeroBanner', HeroBannerSchema);
