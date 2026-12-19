import crypto from 'crypto';
import { prisma } from '@/lib/prisma';

export const TOKEN_EXPIRY_HOURS = 2;

export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export async function createVerificationToken(email: string, type: 'email_verification' | 'password_reset'): Promise<string> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

  await prisma.verificationToken.create({
    data: { identifier: email, token, type, expiresAt },
  });

  return token;
}

export async function validateToken(token: string, type: 'email_verification' | 'password_reset'): Promise<string | null> {
  const record = await prisma.verificationToken.findUnique({ where: { token } });

  if (!record) return null;
  if (record.type !== type) return null;
  if (record.usedAt) return null;
  if (record.expiresAt < new Date()) return null;

  await prisma.verificationToken.update({
    where: { id: record.id },
    data: { usedAt: new Date() },
  });

  return record.identifier;
}
