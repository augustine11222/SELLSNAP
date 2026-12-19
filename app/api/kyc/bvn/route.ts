import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { verifyBvn } from '@/lib/paystack';
import { UserRepo } from '@/lib/repositories';
import { logger } from '@/lib/logger';

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { bvn } = await request.json();

    if (!bvn || !/^\d{11}$/.test(bvn)) {
      return NextResponse.json({ error: 'Verification number must be exactly 11 digits' }, { status: 400 });
    }

    const result = await verifyBvn(bvn);

    await UserRepo.update(auth.user.id, {
      bvn,
      bvnVerifiedAt: new Date(),
      kycStatus: 'verified',
    });

    logger.info('BVN verified', { userId: auth.user.id });
    return NextResponse.json({
      success: true,
      firstName: result.first_name,
      lastName: result.last_name,
    });
  } catch (err) {
    logger.error('BVN verification error', err);
    const message = err instanceof Error ? err.message : 'BVN verification failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
