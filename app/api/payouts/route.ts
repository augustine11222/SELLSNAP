import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/api-auth';
import { PayoutRepo, ProductRepo, OrderRepo } from '@/lib/repositories';
import { createTransferRecipient, initiatePaystackTransfer } from '@/lib/paystack';
import { EmailService } from '@/lib/services/email.service';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const payouts = await PayoutRepo.findByUser(auth.user.id);
    return NextResponse.json(payouts);
  } catch (err) {
    logger.error('Failed to fetch payouts', err);
    return NextResponse.json({ error: 'Failed to fetch payouts' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    if (auth.user.kycStatus !== 'verified') {
      return NextResponse.json({ error: 'KYC verification required before withdrawal' }, { status: 403 });
    }

    if (!auth.user.bankName || !auth.user.bankCode || !auth.user.accountNumber || !auth.user.accountName) {
      return NextResponse.json({ error: 'Bank details not configured' }, { status: 400 });
    }

    if (!/^\d{10}$/.test(auth.user.accountNumber)) {
      return NextResponse.json({ error: 'Account number must be exactly 10 digits' }, { status: 400 });
    }

    const { amountKobo } = await request.json();

    if (!amountKobo || amountKobo < 10000) {
      return NextResponse.json({ error: 'Minimum withdrawal is ₦100' }, { status: 400 });
    }

    // Calculate actual wallet balance
    const productIds = (await ProductRepo.findIdsByUser(auth.user.id)).map(p => p.id);
    let totalSalesKobo = 0;
    if (productIds.length > 0) {
      const salesResult = await OrderRepo.sumPaidByProductIds(productIds);
      totalSalesKobo = salesResult._sum.amountKobo || 0;
    }

    const payouts = await PayoutRepo.findByUser(auth.user.id);
    const totalPayoutsKobo = payouts
      .filter(p => p.status !== 'failed')
      .reduce((acc, p) => acc + p.amountKobo, 0);

    const chargebacks = await prisma.chargeback.findMany({
      where: { userId: auth.user.id }
    });
    const totalChargebacksKobo = chargebacks.reduce((acc, c) => acc + c.amountKobo, 0);

    const availableBalanceKobo = totalSalesKobo - totalPayoutsKobo - totalChargebacksKobo;

    if (amountKobo > availableBalanceKobo) {
      return NextResponse.json({ error: 'Insufficient wallet balance' }, { status: 400 });
    }

    const reference = `payout-${auth.user.id}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;

    const recipient = await createTransferRecipient({
      bankCode: auth.user.bankCode,
      accountNumber: auth.user.accountNumber,
      accountName: auth.user.accountName,
    });

    const result = await initiatePaystackTransfer({
      amountKobo,
      recipientCode: recipient.recipient_code,
      reason: `SellSnap payout - ${auth.user.businessName}`,
      reference,
    });

    await PayoutRepo.create({
      userId: auth.user.id,
      amountKobo,
      reference,
      bankName: auth.user.bankName,
      bankCode: auth.user.bankCode,
      accountNumber: auth.user.accountNumber,
      accountName: auth.user.accountName,
      narration: `SellSnap payout - ${auth.user.businessName}`,
    });

    if (!auth.user.email) {
      return NextResponse.json({ error: 'Email address required to receive payout notifications' }, { status: 400 });
    }

    await EmailService.sendPayoutNotification({
      email: auth.user.email,
      name: auth.user.name,
      amountKobo,
      reference,
      status: 'pending',
    });

    logger.info('Payout initiated', { userId: auth.user.id, amountKobo, reference });
    return NextResponse.json({ success: true, reference, status: result.status });
  } catch (err) {
    logger.error('Payout error', err);
    const message = err instanceof Error ? err.message : 'Payout failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
