import { NextResponse } from 'next/server';
import { OrderRepo } from '@/lib/repositories';
import { OrderService } from '@/lib/services/order.service';
import { requireAuth } from '@/lib/api-auth';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const orders = await OrderRepo.findByUser(auth.user.id);
    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { productSlug, buyerEmail, buyerName } = await request.json();

    if (!productSlug || !buyerEmail) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await OrderService.createCheckout(productSlug, buyerEmail, buyerName);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Order creation error:', err);
    const message = err instanceof Error ? err.message : 'Failed to create order. Please try again.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
