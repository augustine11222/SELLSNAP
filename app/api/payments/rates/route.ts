import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { logger } from '@/lib/logger';

export async function POST() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    // Paystack does not provide currency conversion rates.
    return NextResponse.json({
      message: 'Currency conversion is not provided by Paystack. Use a third-party FX provider.',
    });
  } catch (err) {
    logger.error('Rate conversion error', err);
    const message = err instanceof Error ? err.message : 'Rate conversion failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
