import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { getChargeback } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const chargeback = await getChargeback(Number(id));
    return NextResponse.json(chargeback);
  } catch (err) {
    logger.error('Failed to get chargeback', err);
    return NextResponse.json({ error: 'Chargeback not found' }, { status: 404 });
  }
}
