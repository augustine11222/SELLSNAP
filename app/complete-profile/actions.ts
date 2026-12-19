'use server';

import { z } from 'zod';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { UserRepo } from '@/lib/repositories';
import { logger } from '@/lib/logger';

const completeProfileSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  businessName: z.string().min(2, 'Business name must be at least 2 characters'),
});

export async function completeProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Not authenticated. Please log in again.' };
  }

  const parsed = completeProfileSchema.safeParse({
    email: formData.get('email')?.toString().trim().toLowerCase(),
    businessName: formData.get('businessName')?.toString().trim(),
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { email, businessName } = parsed.data;

  try {
    const existing = await UserRepo.findByEmail(email);
    if (existing && existing.id !== user.id) {
      return { error: 'An account with this email already exists.' };
    }

    await UserRepo.update(user.id, {
      email,
      businessName,
      emailVerified: true,
      emailVerifiedAt: new Date(),
    });
  } catch (err) {
    logger.error('Complete profile error', { userId: user.id, error: err });
    return { error: 'Failed to save your details. Please try again.' };
  }

  redirect('/dashboard');
}
