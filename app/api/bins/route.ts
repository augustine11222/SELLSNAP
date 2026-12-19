import { NextResponse } from 'next/server';
import { resolveCardBin } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const bin = searchParams.get('bin');
    if (!bin || bin.length < 6) {
      return NextResponse.json({ error: 'Valid BIN (6+ digits) is required' }, { status: 400 });
    }
    const result = await resolveCardBin(bin);
    return NextResponse.json(result);
  } catch (err) {
    logger.error('Failed to resolve card BIN', err);
    return NextResponse.json({ error: 'Failed to resolve card BIN' }, { status: 400 });
  }
}
