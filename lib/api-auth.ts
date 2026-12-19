import { NextResponse } from 'next/server';
import { getCurrentUser } from './auth';

type AuthResult =
  | { user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>; error: null }
  | { user: null; error: NextResponse };

export async function requireAuth(): Promise<AuthResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ error: 'Not authenticated' }, { status: 401 }),
    };
  }
  return { user, error: null };
}
