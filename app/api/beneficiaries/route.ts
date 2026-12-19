import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { createTransferRecipient, listTransferRecipients } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const recipients = await listTransferRecipients();
    return NextResponse.json(recipients);
  } catch (err) {
    logger.error('Failed to list transfer recipients', err);
    return NextResponse.json({ error: 'Failed to list recipients' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { accountNumber, bankCode, beneficiaryName } = await request.json();
    if (!accountNumber || !bankCode || !beneficiaryName) {
      return NextResponse.json({ error: 'accountNumber, bankCode, and beneficiaryName are required' }, { status: 400 });
    }
    const result = await createTransferRecipient({
      bankCode,
      accountNumber,
      accountName: beneficiaryName,
    });
    logger.info('Transfer recipient created', { id: result.id, code: result.recipient_code });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    logger.error('Failed to create transfer recipient', err);
    const message = err instanceof Error ? err.message : 'Failed to create recipient';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
