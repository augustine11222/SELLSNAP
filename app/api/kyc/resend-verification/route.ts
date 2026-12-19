import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { EmailService } from '@/lib/services/email.service';
import { createVerificationToken } from '@/lib/services/auth-tokens.service';
import { logger } from '@/lib/logger';

export async function POST() {
  try {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    if (auth.user.emailVerified) {
      return NextResponse.json({ success: true, message: 'Email already verified' });
    }

    if (!auth.user.email) {
      return NextResponse.json({ error: 'No email on file for this account.' }, { status: 400 });
    }

    const token = await createVerificationToken(auth.user.email, 'email_verification');
    const sent = await EmailService.sendEmailVerification({
      email: auth.user.email,
      name: auth.user.name,
      token,
    });

    if (sent) {
      logger.info('Verification email sent', { userId: auth.user.id, email: auth.user.email });
      return NextResponse.json({ success: true, message: 'Verification email sent' });
    }

    logger.warn('Verification email not sent — Resend not configured', { userId: auth.user.id });
    return NextResponse.json({ success: false, message: 'Email service not configured.' }, { status: 500 });
  } catch (err) {
    logger.error('Failed to resend verification', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
