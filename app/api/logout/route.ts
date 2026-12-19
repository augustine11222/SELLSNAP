import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SessionRepo } from '@/lib/repositories';
import { logger } from '@/lib/logger';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get('session')?.value;

    if (sessionToken) {
      await SessionRepo.deleteByToken(sessionToken);
    }

    cookieStore.set('session', '', { maxAge: 0 });

    return NextResponse.json({ success: true });
  } catch (err) {
    logger.error('Logout error', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
