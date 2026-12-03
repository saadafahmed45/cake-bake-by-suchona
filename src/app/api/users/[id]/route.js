import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/apiAuth';
import User from '@/models/User';

export async function PATCH(req, { params }) {
  const { error, user: adminUser } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await params;
    await connectDB();
    const { role, name, phone, address } = await req.json();

    const target = await User.findById(id);
    if (!target) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (String(target._id) === adminUser.id && role && role !== 'admin') {
      return NextResponse.json(
        { error: 'You cannot demote your own admin account.' },
        { status: 400 }
      );
    }

    if (role && ['admin', 'customer'].includes(role)) target.role = role;
    if (name !== undefined) target.name = name;
    if (phone !== undefined) target.phone = phone;
    if (address !== undefined) target.address = address;

    await target.save();
    const clean = target.toObject();
    delete clean.passwordHash;
    return NextResponse.json({ user: clean });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Update failed' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const { error, user: adminUser } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await params;
    if (id === adminUser.id) {
      return NextResponse.json(
        { error: 'You cannot delete your own logged-in account.' },
        { status: 400 }
      );
    }
    await connectDB();
    await User.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Delete failed' }, { status: 500 });
  }
}
