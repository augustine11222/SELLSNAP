import { cookies } from 'next/headers';
import { SessionRepo } from './repositories';

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('session')?.value;

  if (!sessionToken) {
    return null;
  }

  const session = await SessionRepo.findByToken(sessionToken);

  if (!session) {
    return null;
  }

  if (session.expiresAt < new Date()) {
    await SessionRepo.deleteById(session.id);
    return null;
  }

  return session.user;
}

export function createSessionToken(): string {
  return crypto.randomUUID();
}

export function createSessionExpiry(days: number = 7): Date {
  return new Date(Date.now() + 1000 * 60 * 60 * 24 * days);
}
