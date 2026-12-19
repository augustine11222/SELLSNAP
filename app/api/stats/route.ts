import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { ProductRepo, OrderRepo } from '@/lib/repositories';
import { logger } from '@/lib/logger';

export async function GET() {
  try {
    const { user, error } = await requireAuth();
    if (error) return error;

    const [activeProductsCount, productIds] = await Promise.all([
      ProductRepo.countActiveByUser(user.id),
      ProductRepo.findIdsByUser(user.id),
    ]);

    const ids = productIds.map((p) => p.id);

    if (ids.length === 0) {
      return NextResponse.json({
        totalSalesNaira: 0,
        totalOrders: 0,
        activeProductsCount,
      });
    }

    const [totalOrders, ordersResult] = await Promise.all([
      OrderRepo.countPaidByProductIds(ids),
      OrderRepo.sumPaidByProductIds(ids),
    ]);

    const totalSalesNaira = (ordersResult._sum.amountKobo || 0) / 100;

    return NextResponse.json({ totalSalesNaira, totalOrders, activeProductsCount });
  } catch (err) {
    logger.error('Failed to get stats', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
