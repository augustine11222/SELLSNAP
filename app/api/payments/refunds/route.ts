import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { createRefund, listRefunds } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { transactionId, amount, comment } = await request.json();
    if (!transactionId) {
      return NextResponse.json({ error: 'transactionId is required' }, { status: 400 });
    }
    const result = await createRefund({ transaction: String(transactionId), amount, merchant_note: comment });
    logger.info('Refund created', { transactionId, amount });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    logger.error('Refund failed', err);
    const message = err instanceof Error ? err.message : 'Refund failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const refunds = await listRefunds();
    return NextResponse.json(refunds);
  } catch (err) {
    logger.error('Failed to list refunds', err);
    return NextResponse.json({ error: 'Failed to list refunds' }, { status: 500 });
  }
}
