import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ensureSeedData, DEFAULT_PRODUCTS } from '@/lib/seedData';
import { requireAdmin } from '@/lib/apiAuth';
import Product from '@/models/Product';

function filterDefaultProducts({ category, occasion, search, bestSeller, trending }) {
  return DEFAULT_PRODUCTS.filter((p) => {
    if (category && category !== 'All' && p.category !== category) return false;
    if (occasion && occasion !== 'All' && p.occasion !== occasion) return false;
    if (bestSeller === 'true' && !p.isBestSeller) return false;
    if (trending === 'true' && !p.isTrending) return false;
    if (search) {
      const q = search.toLowerCase();
      if (
        !p.name.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const occasion = searchParams.get('occasion');
  const search = searchParams.get('search');
  const bestSeller = searchParams.get('bestSeller');
  const trending = searchParams.get('trending');
  const includeInactive = searchParams.get('includeInactive') === 'true';

  try {
    await connectDB();
    await ensureSeedData();

    const query = {};
    if (!includeInactive) query.isActive = true;
    if (category && category !== 'All') query.category = category;
    if (occasion && occasion !== 'All') query.occasion = occasion;
    if (bestSeller === 'true') query.isBestSeller = true;
    if (trending === 'true') query.isTrending = true;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    const products = await Product.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ products, dbConnected: true });
  } catch (err) {
    const products = filterDefaultProducts({ category, occasion, search, bestSeller, trending });
    return NextResponse.json({
      products,
      dbConnected: false,
      warning: 'Showing default catalog (MongoDB unavailable).',
    });
  }
}

export async function POST(req) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const body = await req.json();

    if (!body.name || body.price === undefined) {
      return NextResponse.json(
        { error: 'Product name and price are required.' },
        { status: 400 }
      );
    }

    const baseSlug = body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const product = await Product.create({
      name: body.name.trim(),
      slug,
      description: body.description || 'Freshly baked artisanal cake made with love.',
      price: Number(body.price),
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : null,
      category: body.category || 'Signature Cakes',
      occasion: body.occasion || 'Birthday',
      badge: body.badge || '',
      rating: Number(body.rating || 4.9),
      reviewsCount: Number(body.reviewsCount || 24),
      stock: Number(body.stock ?? 20),
      weight: body.weight || '1 kg (Serves 8-10)',
      flavors: Array.isArray(body.flavors) && body.flavors.length > 0
        ? body.flavors
        : ['Vanilla Bean', 'Belgian Chocolate'],
      images: Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : ['/images/cake-chocolate.jpg'],
      isBestSeller: Boolean(body.isBestSeller),
      isTrending: Boolean(body.isTrending),
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to create product.' },
      { status: 500 }
    );
  }
}
