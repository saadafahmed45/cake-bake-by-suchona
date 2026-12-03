import { notFound } from 'next/navigation';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { DEFAULT_PRODUCTS } from '@/lib/seedData';
import Product from '@/models/Product';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductDetailClient from '@/components/ProductDetailClient';
import ProductCard from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

async function getProductAndRelated(id) {
  try {
    await connectDB();
    const isObj = mongoose.Types.ObjectId.isValid(id);
    const product = isObj
      ? await Product.findById(id).lean()
      : await Product.findOne({ slug: id }).lean();

    if (!product) return null;

    const related = await Product.find({
      _id: { $ne: product._id },
      isActive: true,
    })
      .limit(4)
      .lean();

    return {
      product: JSON.parse(JSON.stringify(product)),
      related: JSON.parse(JSON.stringify(related)),
    };
  } catch {
    const product = DEFAULT_PRODUCTS.find((p) => p._id === id || p.slug === id);
    if (!product) return null;
    const related = DEFAULT_PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 4);
    return { product, related };
  }
}

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  const data = await getProductAndRelated(id);

  if (!data) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#FDF9F6]">
      <Navbar />
      <ProductDetailClient product={data.product} />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-xl font-extrabold text-[#1F191A]">You Might Also Love</h2>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.related.map((p) => (
            <ProductCard key={p._id || p.slug} product={p} />
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}
