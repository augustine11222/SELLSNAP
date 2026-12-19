import { NextResponse } from 'next/server';
import { UserRepo } from '@/lib/repositories';
import { EmailService } from '@/lib/services/email.service';
import { createVerificationToken } from '@/lib/services/auth-tokens.service';
import { logger } from '@/lib/logger';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const user = await UserRepo.findByEmail(email.toLowerCase().trim());
    if (!user || !user.email) {
      return NextResponse.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    const token = await createVerificationToken(user.email, 'password_reset');
    const sent = await EmailService.sendPasswordReset({
      email: user.email,
      name: user.name,
      token,
    });

    if (!sent) {
      logger.warn('Password reset email not sent — Resend not configured', { email });
    }

    return NextResponse.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (err) {
    logger.error('Forgot password error', err);
    return NextResponse.json({ error: 'An error occurred. Please try again.' }, { status: 500 });
  }
}
