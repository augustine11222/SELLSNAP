import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { verifyTransactionByReference } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { txRef } = await request.json();
    if (!txRef) {
      return NextResponse.json({ error: 'txRef is required' }, { status: 400 });
    }
    const result = await verifyTransactionByReference(txRef);
    return NextResponse.json(result);
  } catch (err) {
    logger.error('Transaction verification by reference failed', err);
    const message = err instanceof Error ? err.message : 'Verification failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
