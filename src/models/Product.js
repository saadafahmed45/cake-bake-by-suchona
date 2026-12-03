import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: null },
    category: {
      type: String,
      default: 'Signature Cakes',
      trim: true,
    },
    occasion: {
      type: String,
      default: 'Birthday',
      trim: true,
    },
    badge: { type: String, default: '' },
    rating: { type: Number, default: 4.9, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 120 },
    stock: { type: Number, default: 25, min: 0 },
    weight: { type: String, default: '1 kg (Serves 8-10)' },
    flavors: { type: [String], default: ['Vanilla Bean', 'Belgian Chocolate'] },
    images: { type: [String], default: ['/images/cake-chocolate.png'] },
    isBestSeller: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
