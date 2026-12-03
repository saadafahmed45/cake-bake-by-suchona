import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ensureSeedData, DEFAULT_BANNERS } from '@/lib/seedData';
import { requireAdmin } from '@/lib/apiAuth';
import HeroBanner from '@/models/HeroBanner';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const all = searchParams.get('all') === 'true';

  try {
    await connectDB();
    await ensureSeedData();

    const query = all ? {} : { isActive: true };
    const banners = await HeroBanner.find(query).sort({ sortOrder: 1, createdAt: -1 }).lean();
    return NextResponse.json({ banners, dbConnected: true });
  } catch {
    const banners = all ? DEFAULT_BANNERS : DEFAULT_BANNERS.filter((b) => b.isActive);
    return NextResponse.json({ banners, dbConnected: false });
  }
}

export async function POST(req) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const body = await req.json();

    if (!body.title || !body.headline) {
      return NextResponse.json(
        { error: 'Title and headline are required.' },
        { status: 400 }
      );
    }

    const banner = await HeroBanner.create({
      title: body.title.trim(),
      badgeText: body.badgeText || 'FRESH & DELICIOUS CAKES',
      headline: body.headline.trim(),
      highlightText: body.highlightText || '',
      subtitle: body.subtitle || '',
      ctaPrimaryText: body.ctaPrimaryText || 'SHOP NOW',
      ctaPrimaryLink: body.ctaPrimaryLink || '/shop',
      ctaSecondaryText: body.ctaSecondaryText || 'CUSTOM CAKES',
      ctaSecondaryLink: body.ctaSecondaryLink || '/shop?category=Custom+Cakes',
      imageUrl: body.imageUrl || '/images/hero-cake.jpg',
      promoBadgeText: body.promoBadgeText || 'SAME DAY DELIVERY',
      socialProofText: body.socialProofText || 'Loved by 10,000+ customers',
      ratingText: body.ratingText || '4.9 (2,345 reviews)',
      isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      sortOrder: Number(body.sortOrder || 1),
    });

    return NextResponse.json({ banner }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to create banner.' }, { status: 500 });
  }
}
