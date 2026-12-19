import { NextResponse } from 'next/server';
import { verifyPaystackWebhook } from '@/lib/paystack';
import { PaymentService } from '@/lib/services/payment.service';
import { EmailService } from '@/lib/services/email.service';
import { ChargebackRepo, PayoutRepo, OrderRepo } from '@/lib/repositories';
import { isPaystackIp, extractClientIp } from '@/lib/ip-whitelist';
import { logger } from '@/lib/logger';

export async function POST(request: Request) {
  try {
    const clientIp = extractClientIp(request);
    if (!isPaystackIp(clientIp)) {
      logger.warn('Webhook rejected — IP not whitelisted', { ip: clientIp });
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const rawBody = await request.text();
    const signature = request.headers.get('x-paystack-signature') || '';
    const secretKey = process.env.PAYSTACK_SECRET_KEY || '';

    if (!verifyPaystackWebhook(rawBody, signature, secretKey)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    logger.info('Webhook received', { event: payload.event, txRef: payload.data?.tx_ref });

    switch (payload.event) {
      case 'charge.completed': {
        const txRef = payload.data.tx_ref;
        if (payload.data.status === 'successful') {
          const result = await PaymentService.processSuccessfulCharge(txRef);
          return NextResponse.json(result);
        }
        if (payload.data.status === 'failed') {
          const result = await PaymentService.processFailedCharge(txRef);
          return NextResponse.json(result);
        }
        break;
      }

      case 'chargeback.created':
      case 'chargeback.updated': {
        const txRef = payload.data.tx_ref;
        await ChargebackRepo.upsert({
          transactionRef: txRef,
          amountKobo: Math.round(payload.data.amount * 100),
          reason: payload.data.reason || null,
          status: payload.data.status || 'open',
          paystackEvent: payload.event,
        });

        const order = await OrderRepo.findByTxRef(txRef);
        if (order?.product?.user?.email) {
          await EmailService.sendChargebackNotification({
            email: order.product.user.email,
            name: order.product.user.businessName || order.product.user.name,
            txRef,
            amountKobo: Math.round(payload.data.amount * 100),
            reason: payload.data.reason || null,
          });
        }

        logger.info('Chargeback recorded', { txRef, event: payload.event });
        break;
      }

      case 'transfer.completed': {
        const reference = payload.data.reference;
        const paystackId = payload.data.id;
        const transferStatus = payload.data.status === 'successful' ? 'successful' : 'failed';
        await PayoutRepo.updateStatus(reference, transferStatus, paystackId);

        const payout = await PayoutRepo.findByReference(reference);
        if (payout?.user?.email) {
          await EmailService.sendPayoutNotification({
            email: payout.user.email,
            name: payout.user.name,
            amountKobo: payout.amountKobo,
            reference,
            status: transferStatus,
          });
        }

        logger.info('Transfer completed — payout status updated', { reference, transferStatus });
        break;
      }
    }

    return NextResponse.json({ status: 'received' });
  } catch (err) {
    logger.error('Webhook error', err);
    return NextResponse.json({ status: 'error' }, { status: 500 });
  }
}
