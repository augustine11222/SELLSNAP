import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { logger } from '@/lib/logger';

export async function GET() {
  try {
    const { user, error } = await requireAuth();
    if (error) return error;

    const initials = user.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      businessName: user.businessName,
      initials,
    });
  } catch (err) {
    logger.error('Failed to get user', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
