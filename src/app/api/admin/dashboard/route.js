import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seedData';
import { requireAdmin } from '@/lib/apiAuth';
import { isCloudinaryConfigured } from '@/lib/cloudinary';
import Product from '@/models/Product';
import Order from '@/models/Order';
import User from '@/models/User';
import HeroBanner from '@/models/HeroBanner';
import Subscriber from '@/models/Subscriber';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    await ensureSeedData();

    const [
      totalProducts,
      totalOrders,
      totalCustomers,
      totalAdmins,
      activeBanners,
      totalSubscribers,
      recentOrders,
      revenueAgg,
      pendingOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'admin' }),
      HeroBanner.countDocuments({ isActive: true }),
      Subscriber.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(6).lean(),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Order.countDocuments({ status: 'pending' }),
    ]);

    return NextResponse.json({
      dbConnected: true,
      cloudinaryConfigured: isCloudinaryConfigured(),
      oauthConfigured: {
        google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
        github: Boolean(process.env.GITHUB_ID && process.env.GITHUB_SECRET),
      },
      stats: {
        totalRevenue: Number((revenueAgg[0]?.total || 0).toFixed(2)),
        totalOrders,
        pendingOrders,
        totalProducts,
        totalCustomers,
        totalAdmins,
        activeBanners,
        totalSubscribers,
      },
      recentOrders,
    });
  } catch (err) {
    return NextResponse.json({
      dbConnected: false,
      cloudinaryConfigured: isCloudinaryConfigured(),
      error: err.message,
      stats: {
        totalRevenue: 0,
        totalOrders: 0,
        pendingOrders: 0,
        totalProducts: 0,
        totalCustomers: 0,
        totalAdmins: 1,
        activeBanners: 1,
        totalSubscribers: 0,
      },
      recentOrders: [],
    });
  }
}
