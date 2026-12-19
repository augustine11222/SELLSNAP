import { NextResponse } from 'next/server';
import { OrderRepo } from '@/lib/repositories';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await OrderRepo.findById(id);

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({
      id: order.id,
      status: order.status,
      amountKobo: order.amountKobo,
      buyerEmail: order.buyerEmail,
      buyerName: order.buyerName,
      productName: order.product.name,
      productSlug: order.product.slug,
      sellerName: order.product.user.businessName,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}
