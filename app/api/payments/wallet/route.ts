import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { logger } from '@/lib/logger';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    // Paystack does not have a wallet concept. Balance is checked via the
    // integration balance endpoint (/balance or transfer balance).
    // For now, return a placeholder indicating the integration is active.
    return NextResponse.json({
      message: 'Paystack does not expose wallet balance via API. Check your Paystack dashboard.',
    });
  } catch (err) {
    logger.error('Failed to get balance', err);
    return NextResponse.json({ error: 'Failed to get balance' }, { status: 500 });
  }
}
