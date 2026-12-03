import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { requireAdmin } from '@/lib/apiAuth';
import { connectDB } from '@/lib/mongodb';
import { isCloudinaryConfigured, uploadBufferToCloudinary } from '@/lib/cloudinary';
import UploadedImage from '@/models/UploadedImage';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    if (!file.type?.startsWith('image/')) {
      return NextResponse.json({ error: 'Only image files are allowed.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    if (bytes.byteLength > MAX_IMAGE_SIZE) {
      return NextResponse.json(
        { error: 'Image size must be under 5MB.' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(bytes);

    // Optional: use Cloudinary only if explicitly configured
    if (isCloudinaryConfigured()) {
      const result = await uploadBufferToCloudinary(buffer, 'cakeluv');
      return NextResponse.json({
        url: result.secure_url,
        publicId: result.public_id,
        provider: 'cloudinary',
      });
    }

    // Default: save directly in MongoDB UploadedImage collection (works on Vercel & localhost)
    try {
      await connectDB();
      const saved = await UploadedImage.create({
        filename: file.name || 'upload.jpg',
        contentType: file.type || 'image/jpeg',
        size: buffer.length,
        data: buffer,
      });

      return NextResponse.json({
        url: `/api/images/${saved._id}`,
        id: String(saved._id),
        provider: 'mongodb',
      });
    } catch (dbErr) {
      // Offline local-dev fallback when MongoDB isn't running yet
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      await fs.mkdir(uploadsDir, { recursive: true });
      const safeName = (file.name || 'image.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
      const filename = `${Date.now()}-${safeName}`;
      await fs.writeFile(path.join(uploadsDir, filename), buffer);

      return NextResponse.json({
        url: `/uploads/${filename}`,
        provider: 'local',
        note: 'MongoDB offline — saved locally to public/uploads.',
      });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Image upload failed.' },
      { status: 500 }
    );
  }
}
