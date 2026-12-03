import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ensureSeedData } from '@/lib/seedData';
import { getSessionUser } from '@/lib/apiAuth';
import Order from '@/models/Order';
import Product from '@/models/Product';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get('scope');
  const orderNumber = searchParams.get('orderNumber');
  const status = searchParams.get('status');

  try {
    await connectDB();
    await ensureSeedData();

    if (orderNumber) {
      const order = await Order.findOne({ orderNumber: orderNumber.trim().toUpperCase() }).lean();
      if (!order) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 });
      }
      return NextResponse.json({ orders: [order] });
    }

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const query = {};
    if (scope === 'admin') {
      if (user.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
      }
      if (status && status !== 'all') {
        query.status = status;
      }
    } else {
      query.$or = [
        ...(user.id && user.id !== 'demo-admin' ? [{ userId: user.id }] : []),
        { customerEmail: user.email?.toLowerCase() },
      ];
    }

    const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ orders, dbConnected: true });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to load orders', orders: [], dbConnected: false },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const user = await getSessionUser();
    const body = await req.json();

    if (!body.customerName || !body.customerEmail || !body.customerPhone || !body.shippingAddress) {
      return NextResponse.json(
        { error: 'Please fill in all delivery contact and address fields.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }

    const subtotal = body.items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );
    const shippingFee = subtotal >= 50 ? 0 : 4;
    const discount = body.couponCode?.toUpperCase() === 'SWEET10' ? Number((subtotal * 0.1).toFixed(2)) : 0;
    const total = Number((subtotal + shippingFee - discount).toFixed(2));

    const orderNumber = `CLV-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

    const order = await Order.create({
      orderNumber,
      userId: user?.id && user.id !== 'demo-admin' ? user.id : null,
      customerName: body.customerName.trim(),
      customerEmail: body.customerEmail.toLowerCase().trim(),
      customerPhone: body.customerPhone.trim(),
      shippingAddress: body.shippingAddress.trim(),
      city: body.city || 'Dhaka',
      deliveryNote: body.deliveryNote || '',
      items: body.items.map((item) => ({
        productId: String(item.productId || item._id),
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity),
        image: item.image || '',
        cakeMessage: item.cakeMessage || '',
      })),
      subtotal,
      shippingFee,
      discount,
      total,
      paymentMethod: body.paymentMethod === 'card' ? 'card' : 'cod',
      paymentStatus: body.paymentMethod === 'card' ? 'paid' : 'unpaid',
      status: 'pending',
    });

    // Decrement product stock where valid ObjectIds exist
    for (const item of body.items) {
      if (item.productId && /^[a-f\d]{24}$/i.test(item.productId)) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -Math.max(1, Number(item.quantity)) },
        }).catch(() => {});
      }
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Could not place order.' },
      { status: 500 }
    );
  }
}
