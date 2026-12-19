import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { listTransfers } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') ? Number(searchParams.get('page')) : undefined;
    const status = searchParams.get('status') || undefined;
    const transfers = await listTransfers({ page, status });
    return NextResponse.json(transfers);
  } catch (err) {
    logger.error('Failed to list transfers', err);
    return NextResponse.json({ error: 'Failed to list transfers' }, { status: 500 });
  }
}
