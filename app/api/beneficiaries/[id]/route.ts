import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { logger } from '@/lib/logger';

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    // Paystack does not support deleting transfer recipients via API.
    // Recipients can be deactivated via the dashboard.
    logger.info('Recipient deactivation not supported via API', { id });
    return NextResponse.json({ message: 'Recipient deactivation is not available via API. Use the Paystack dashboard.' });
  } catch (err) {
    logger.error('Failed to deactivate recipient', err);
    return NextResponse.json({ error: 'Failed to deactivate recipient' }, { status: 400 });
  }
}
