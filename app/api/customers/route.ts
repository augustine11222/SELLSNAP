import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { createCustomer, listCustomers } from '@/lib/paystack';
import { logger } from '@/lib/logger';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const customers = await listCustomers();
    return NextResponse.json(customers);
  } catch (err) {
    logger.error('Failed to list customers', err);
    return NextResponse.json({ error: 'Failed to list customers' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const { email, name, phoneNumber } = await request.json();
    if (!email) {
      return NextResponse.json({ error: 'email is required' }, { status: 400 });
    }
    const nameParts = (name || '').split(' ');
    const result = await createCustomer({
      email,
      first_name: nameParts[0] || '',
      last_name: nameParts.slice(1).join(' ') || '',
      phone: phoneNumber,
    });
    logger.info('Customer created on Paystack', { email });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    logger.error('Failed to create customer', err);
    const message = err instanceof Error ? err.message : 'Failed to create customer';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
