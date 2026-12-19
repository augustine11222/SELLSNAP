import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { listSettlements } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') ? Number(searchParams.get('page')) : undefined;
    const from = searchParams.get('from') || undefined;
    const to = searchParams.get('to') || undefined;
    const settlements = await listSettlements({ page, from, to });
    return NextResponse.json(settlements);
  } catch (err) {
    logger.error('Failed to list settlements', err);
    return NextResponse.json({ error: 'Failed to list settlements' }, { status: 500 });
  }
}
