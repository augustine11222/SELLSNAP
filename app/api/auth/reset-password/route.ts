import { NextResponse } from 'next/server';
import * as argon2 from 'argon2';
import { UserRepo } from '@/lib/repositories';
import { validateToken } from '@/lib/services/auth-tokens.service';
import { logger } from '@/lib/logger';

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();
    if (!token || !password) {
      return NextResponse.json({ error: 'Token and password are required' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const email = await validateToken(token, 'password_reset');
    if (!email) {
      return NextResponse.json({ error: 'Invalid or expired reset token' }, { status: 400 });
    }

    const user = await UserRepo.findByEmail(email);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const passwordHash = await argon2.hash(password);
    await UserRepo.update(user.id, { passwordHash });

    logger.info('Password reset completed', { userId: user.id });
    return NextResponse.json({ message: 'Password has been reset successfully.' });
  } catch (err) {
    logger.error('Reset password error', err);
    return NextResponse.json({ error: 'An error occurred. Please try again.' }, { status: 500 });
  }
}
