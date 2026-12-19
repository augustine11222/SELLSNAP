import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAuth } from '@/lib/api-auth';
import { ProductRepo } from '@/lib/repositories';
import { logger } from '@/lib/logger';

const productSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().min(2, 'Description is required'),
  price: z.string().min(1, 'Price is required'),
});

export async function GET() {
  try {
    const { user, error } = await requireAuth();
    if (error) return error;

    const products = await ProductRepo.findByUser(user.id);
    return NextResponse.json(products);
  } catch (err) {
    logger.error('Failed to get products', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  const formData = await request.formData();
  const rawData = Object.fromEntries(formData);
  const validatedData = productSchema.safeParse(rawData);

  if (!validatedData.success) {
    return NextResponse.json({ error: validatedData.error.flatten().fieldErrors }, { status: 400 });
  }

  const { name, description, price } = validatedData.data;
  const priceKobo = Math.round(parseFloat(price) * 100);

  if (isNaN(priceKobo) || priceKobo <= 0) {
    return NextResponse.json({ error: 'Invalid price' }, { status: 400 });
  }

  const slug =
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-') +
    '-' +
    Math.random().toString(36).substring(2, 6);

  const imageFile = formData.get('image') as File | null;
  let imageUrl = '/images/hero.png';

  if (imageFile && imageFile.size > 0) {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (!allowedMimes.includes(imageFile.type)) {
      return NextResponse.json({ error: 'Only JPEG, PNG, WebP, and AVIF images are allowed' }, { status: 400 });
    }
    if (imageFile.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image must be less than 5MB' }, { status: 400 });
    }
    const buffer = Buffer.from(await imageFile.arrayBuffer());
    const mime = imageFile.type || 'image/png';
    imageUrl = `data:${mime};base64,${buffer.toString('base64')}`;
  }

  try {
    await ProductRepo.create({
      userId: user.id,
      name,
      description,
      priceKobo,
      slug,
      imageUrl,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    logger.error('Failed to create product', err);
    return NextResponse.json({ error: 'Failed to create product. Please try again.' }, { status: 500 });
  }
}
