import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { getTransfer } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const transfer = await getTransfer(id);
    return NextResponse.json(transfer);
  } catch (err) {
    logger.error('Failed to get transfer', err);
    return NextResponse.json({ error: 'Transfer not found' }, { status: 404 });
  }
}
