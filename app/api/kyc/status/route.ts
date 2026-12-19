import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { logger } from '@/lib/logger';

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    return NextResponse.json({
      kycStatus: auth.user.kycStatus,
      bvnVerified: !!auth.user.bvnVerifiedAt,
      emailVerified: auth.user.emailVerified,
      onboardingCompleted: auth.user.onboardingCompleted,
    });
  } catch (err) {
    logger.error('Failed to get KYC status', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
