'use server';

import { z } from 'zod';
import * as argon2 from 'argon2';
import { cookies } from 'next/headers';
import { UserRepo, SessionRepo } from '@/lib/repositories';
import { createSessionToken, createSessionExpiry } from '@/lib/auth';
import { EmailService } from '@/lib/services/email.service';
import { createVerificationToken } from '@/lib/services/auth-tokens.service';
import { logger } from '@/lib/logger';

const signupSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  email: z.string().email('Invalid email address'),
  businessName: z.string().min(2, 'Business name is too short'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[0-9]/, 'Password must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain a special character'),
  phoneNumber: z.string().min(10, 'Enter a valid phone number'),
  businessCategory: z.string().min(2, 'Please select a category'),
  businessDescription: z.string().max(500).optional(),
  businessAddress: z.string().max(200).optional(),
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),
  accountName: z.string().optional(),
});

async function validateInput(formData: FormData) {
  const rawData = Object.fromEntries(formData);
  const validatedData = signupSchema.safeParse(rawData);
  if (!validatedData.success) {
    return { error: validatedData.error.flatten().fieldErrors };
  }
  return { data: validatedData.data };
}

async function checkEmailNotTaken(email: string) {
  const existingUser = await UserRepo.findByEmail(email);
  if (existingUser) {
    return { error: 'A user with this email already exists.' };
  }
  return {};
}

async function hashPassword(password: string) {
  return argon2.hash(password);
}

async function setSessionCookie(userId: string) {
  const sessionToken = createSessionToken();
  const expiresAt = createSessionExpiry();

  await SessionRepo.create(userId, sessionToken, expiresAt);

  (await cookies()).set('session', sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
  });

  return { success: true };
}

export async function signupAction(formData: FormData) {
  const validated = await validateInput(formData);
  if ('error' in validated) return validated;

  const data = validated.data;

  const emailCheck = await checkEmailNotTaken(data.email);
  if ('error' in emailCheck) return emailCheck;

  try {
    const passwordHash = await hashPassword(data.password);

    const user = await UserRepo.create({
      name: data.name,
      email: data.email,
      businessName: data.businessName,
      passwordHash,
      phoneNumber: data.phoneNumber,
      businessCategory: data.businessCategory,
      businessDescription: data.businessDescription || null,
      businessAddress: data.businessAddress || null,
      bankName: data.bankName || null,
      accountNumber: data.accountNumber || null,
      accountName: data.accountName || null,
      onboardingCompleted: false,
    });

    const token = await createVerificationToken(data.email, 'email_verification');
    await EmailService.sendEmailVerification({ email: data.email, name: user.name, token });

    return await setSessionCookie(user.id);
  } catch (err) {
    logger.error('Signup error', err);
    return { error: 'Failed to create account. Please ensure your database is connected.' };
  }
}
