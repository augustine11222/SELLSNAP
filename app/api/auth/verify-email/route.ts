import { NextResponse } from 'next/server';
import { UserRepo } from '@/lib/repositories';
import { validateToken } from '@/lib/services/auth-tokens.service';
import { logger } from '@/lib/logger';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.redirect(new URL('/login?error=missing_token', request.url));
    }

    const email = await validateToken(token, 'email_verification');
    if (!email) {
      return NextResponse.redirect(new URL('/login?error=invalid_token', request.url));
    }

    const user = await UserRepo.findByEmail(email);
    if (!user) {
      return NextResponse.redirect(new URL('/login?error=user_not_found', request.url));
    }

    await UserRepo.update(user.id, {
      emailVerified: true,
      emailVerifiedAt: new Date(),
    });

    logger.info('Email verified', { userId: user.id, email });
    return NextResponse.redirect(new URL('/login?verified=true', request.url));
  } catch (err) {
    logger.error('Email verification error', err);
    return NextResponse.redirect(new URL('/login?error=verification_failed', request.url));
  }
}
