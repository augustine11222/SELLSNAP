import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { retryTransfer } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const result = await retryTransfer(id);
    logger.info('Transfer retried', { id });
    return NextResponse.json(result);
  } catch (err) {
    logger.error('Failed to retry transfer', err);
    const message = err instanceof Error ? err.message : 'Failed to retry transfer';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
