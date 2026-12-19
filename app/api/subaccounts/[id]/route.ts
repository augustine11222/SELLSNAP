import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { getSubaccount, updateSubaccount, deleteSubaccount } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const subaccount = await getSubaccount(id);
    return NextResponse.json(subaccount);
  } catch (err) {
    logger.error('Failed to get subaccount', err);
    return NextResponse.json({ error: 'Subaccount not found' }, { status: 404 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();
    const result = await updateSubaccount(id, {
      business_name: body.businessName || body.business_name,
      settlement_bank: body.bankCode || body.settlement_bank,
      account_number: body.accountNumber || body.account_number,
      percentage_charge: body.splitPercentage || body.percentage_charge || body.splitValue,
    });
    return NextResponse.json(result);
  } catch (err) {
    logger.error('Failed to update subaccount', err);
    const message = err instanceof Error ? err.message : 'Failed to update subaccount';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const result = await deleteSubaccount(id);
    return NextResponse.json(result);
  } catch (err) {
    logger.error('Failed to delete subaccount', err);
    return NextResponse.json({ error: 'Failed to delete subaccount' }, { status: 400 });
  }
}
