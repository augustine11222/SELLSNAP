import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { createSubaccount, listSubaccounts } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const subaccounts = await listSubaccounts();
    return NextResponse.json(subaccounts);
  } catch (err) {
    logger.error('Failed to list subaccounts', err);
    return NextResponse.json({ error: 'Failed to list subaccounts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const result = await createSubaccount({
      business_name: body.businessName || body.business_name,
      settlement_bank: body.bankCode || body.accountBank || body.settlement_bank,
      account_number: body.accountNumber || body.account_number,
      percentage_charge: body.splitPercentage || body.percentage_charge || body.splitValue || 0,
    });
    logger.info('Subaccount created', { id: result.id });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    logger.error('Failed to create subaccount', err);
    const message = err instanceof Error ? err.message : 'Failed to create subaccount';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
