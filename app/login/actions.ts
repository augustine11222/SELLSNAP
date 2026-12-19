'use server';

import { z } from 'zod';
import * as argon2 from 'argon2';
import { UserRepo, SessionRepo } from '@/lib/repositories';
import { createSessionToken, createSessionExpiry } from '@/lib/auth';
import { cookies } from 'next/headers';
import { logger } from '@/lib/logger';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.string().optional(),
});

export async function loginAction(formData: FormData) {
  const rawData = Object.fromEntries(formData);
  const validatedData = loginSchema.safeParse(rawData);

  if (!validatedData.success) {
    return { error: 'Invalid email or password.' };
  }

  const { email, password, rememberMe } = validatedData.data;

  try {
    const user = await UserRepo.findByEmail(email);
    if (!user || !user.passwordHash) {
      return { error: 'Invalid email or password.' };
    }

    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) {
      return { error: 'Invalid email or password.' };
    }

    const sessionToken = createSessionToken();
    const sessionDays = rememberMe === 'on' ? 30 : 1;
    const expiresAt = createSessionExpiry(sessionDays);

    await SessionRepo.create(user.id, sessionToken, expiresAt);

    (await cookies()).set('session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: expiresAt,
    });

    return { success: true };
  } catch (err) {
    logger.error('Login error', err);
    return { error: 'An error occurred. Please try again.' };
  }
}
