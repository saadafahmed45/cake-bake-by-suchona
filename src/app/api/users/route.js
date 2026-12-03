import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seedData';
import { requireAdmin } from '@/lib/apiAuth';
import User from '@/models/User';
import Order from '@/models/Order';

export async function GET(req) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const role = searchParams.get('role');
  const search = searchParams.get('search');

  try {
    await connectDB();
    await ensureSeedData();

    const query = {};
    if (role && role !== 'all') query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, orderStats] = await Promise.all([
      User.find(query).select('-passwordHash').sort({ createdAt: -1 }).lean(),
      Order.aggregate([
        {
          $group: {
            _id: '$customerEmail',
            orderCount: { $sum: 1 },
            totalSpent: { $sum: '$total' },
          },
        },
      ]),
    ]);

    const statsMap = new Map(orderStats.map((s) => [s._id, s]));
    const enrichedUsers = users.map((u) => {
      const stat = statsMap.get(u.email) || { orderCount: 0, totalSpent: 0 };
      return {
        ...u,
        orderCount: stat.orderCount,
        totalSpent: Number(stat.totalSpent.toFixed(2)),
      };
    });

    return NextResponse.json({ users: enrichedUsers });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to load users' }, { status: 500 });
  }
}

export async function POST(req) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const { name, email, password, role, phone } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json({ error: 'User already exists.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: role === 'admin' ? 'admin' : 'customer',
      provider: 'credentials',
      phone: phone || '',
    });

    const userObj = created.toObject();
    delete userObj.passwordHash;
    return NextResponse.json({ user: userObj }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to create user' }, { status: 500 });
  }
}
