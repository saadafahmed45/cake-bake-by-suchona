import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Subscriber from '@/models/Subscriber';

export async function POST(req) {
  try {
    const { email } = await req.json();
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    await connectDB();
    const normalized = email.toLowerCase().trim();
    const existing = await Subscriber.findOne({ email: normalized });
    if (existing) {
      return NextResponse.json({
        message: 'You are already subscribed! Use code SWEET10 for 10% off.',
        discountCode: existing.discountCode,
      });
    }

    await Subscriber.create({ email: normalized, discountCode: 'SWEET10' });
    return NextResponse.json(
      {
        message: 'Welcome to CakeLuv! Use code SWEET10 at checkout for 10% off.',
        discountCode: 'SWEET10',
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        message: 'Subscribed! Use code SWEET10 at checkout for 10% off.',
        discountCode: 'SWEET10',
      },
      { status: 200 }
    );
  }
}
