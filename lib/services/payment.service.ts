import { OrderRepo, PaymentRepo } from '@/lib/repositories';
import { verifyTransaction } from '@/lib/paystack';
import { EmailService } from './email.service';
import { logger } from '@/lib/logger';

export const PaymentService = {
  async processSuccessfulCharge(txRef: string) {
    const order = await OrderRepo.findByTxRef(txRef);
    if (!order) {
      logger.warn('Payment: order not found', { txRef });
      return { status: 'order_not_found' as const };
    }

    if (order.status === 'paid') {
      logger.info('Payment: duplicate webhook', { txRef });
      return { status: 'already_processed' as const };
    }

    const verified = await verifyTransaction(txRef);

    if (verified.status !== 'success') {
      logger.error('Payment: verification failed — status mismatch', { txRef, status: verified.status });
      return { status: 'verification_failed' as const };
    }

    if (verified.currency !== 'NGN') {
      logger.error('Payment: verification failed — currency mismatch', { txRef, currency: verified.currency });
      return { status: 'verification_failed' as const };
    }

    if (verified.reference !== txRef) {
      logger.error('Payment: verification failed — reference mismatch', { txRef, verifiedRef: verified.reference });
      return { status: 'verification_failed' as const };
    }

    if (verified.amount !== order.amountKobo) {
      logger.error('Payment: verification failed — amount mismatch', { txRef, orderAmount: order.amountKobo, verifiedAmount: verified.amount });
      return { status: 'verification_failed' as const };
    }

    const fullOrder = await OrderRepo.findById(order.id);
    const product = fullOrder?.product;

    await OrderRepo.updateStatus(order.id, 'paid');

    await PaymentRepo.create({
      orderId: order.id,
      gatewayReference: verified.reference,
      status: 'successful',
      paidAt: new Date(),
    });

    await EmailService.sendOrderConfirmation({
      buyerEmail: order.buyerEmail || fullOrder?.buyerEmail || '',
      buyerName: order.buyerName || fullOrder?.buyerName,
      productName: product?.name || 'Product',
      amountKobo: order.amountKobo,
      orderId: order.id,
    });

    if (product?.user?.email) {
      await EmailService.sendNewSaleNotification({
        sellerEmail: product.user.email,
        sellerName: product.user.businessName || product.user.name,
        productName: product.name,
        amountKobo: order.amountKobo,
        buyerEmail: order.buyerEmail || fullOrder?.buyerEmail || '',
      });
    }

    logger.info('Payment: verified, order marked as paid, emails sent', { txRef });
    return { status: 'processed' as const };
  },

  async processFailedCharge(txRef: string) {
    const order = await OrderRepo.findByTxRef(txRef);
    if (order) {
      await OrderRepo.updateStatus(order.id, 'failed');
      logger.info('Payment: order marked as failed', { txRef });
    }
    return { status: 'processed' as const };
  },
};
