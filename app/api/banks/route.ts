import { NextResponse } from 'next/server';
import { getBanks } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const country = searchParams.get('country') || undefined;
    const banks = await getBanks(country);
    return NextResponse.json(banks);
  } catch (err) {
    logger.error('Failed to fetch banks', err);
    return NextResponse.json({ error: 'Failed to fetch banks' }, { status: 500 });
  }
}
