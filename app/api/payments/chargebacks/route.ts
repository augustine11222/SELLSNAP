import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { listChargebacks } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const chargebacks = await listChargebacks();
    return NextResponse.json(chargebacks);
  } catch (err) {
    logger.error('Failed to list chargebacks', err);
    return NextResponse.json({ error: 'Failed to list chargebacks' }, { status: 500 });
  }
}
