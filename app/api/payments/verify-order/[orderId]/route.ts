import { NextResponse } from 'next/server';
import { OrderRepo, PaymentRepo } from '@/lib/repositories';
import { verifyTransaction } from '@/lib/paystack';
import { EmailService } from '@/lib/services/email.service';
import { logger } from '@/lib/logger';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const order = await OrderRepo.findById(orderId);

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.status === 'paid') {
      return NextResponse.json({
        id: order.id,
        status: order.status,
        amountKobo: order.amountKobo,
        buyerEmail: order.buyerEmail,
        buyerName: order.buyerName,
        productName: order.product.name,
        productSlug: order.product.slug,
        sellerName: order.product.user.businessName,
      });
    }

    const verified = await verifyTransaction(order.txRef);

    if (verified.status === 'success' && verified.currency === 'NGN' && verified.reference === order.txRef && verified.amount === order.amountKobo) {
      await OrderRepo.updateStatus(order.id, 'paid');

      await PaymentRepo.create({
        orderId: order.id,
        gatewayReference: verified.reference,
        status: 'successful',
        paidAt: new Date(),
      });

      await EmailService.sendOrderConfirmation({
        buyerEmail: order.buyerEmail || '',
        buyerName: order.buyerName,
        productName: order.product.name,
        amountKobo: order.amountKobo,
        orderId: order.id,
      });

      if (order.product.user.email) {
        await EmailService.sendNewSaleNotification({
          sellerEmail: order.product.user.email,
          sellerName: order.product.user.businessName || order.product.user.name,
          productName: order.product.name,
          amountKobo: order.amountKobo,
          buyerEmail: order.buyerEmail || '',
        });
      }

      logger.info('Callback: payment verified, order marked as paid', { orderId, txRef: order.txRef });
    }

    const updatedOrder = await OrderRepo.findById(orderId);

    return NextResponse.json({
      id: updatedOrder!.id,
      status: updatedOrder!.status,
      amountKobo: updatedOrder!.amountKobo,
      buyerEmail: updatedOrder!.buyerEmail,
      buyerName: updatedOrder!.buyerName,
      productName: updatedOrder!.product.name,
      productSlug: updatedOrder!.product.slug,
      sellerName: updatedOrder!.product.user.businessName,
    });
  } catch (err) {
    logger.error('Callback verification error', err);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
