import { NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const amount = Number(searchParams.get('amount'));
    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Valid amount is required' }, { status: 400 });
    }
    // Paystack does not provide a standalone fee calculation API.
    // Fee is included in the transaction/initialize response and settlement report.
    return NextResponse.json({
      amount,
      message: 'Fee details are provided during transaction initialization.',
    });
  } catch (err) {
    logger.error('Failed to get transaction fee', err);
    return NextResponse.json({ error: 'Failed to get transaction fee' }, { status: 500 });
  }
}
