import { ProductRepo, OrderRepo } from '@/lib/repositories';
import { generateTxRef, buildPaystackCheckoutUrl } from '@/lib/paystack';

export const OrderService = {
  async createCheckout(productSlug: string, buyerEmail: string, buyerName?: string) {
    const product = await ProductRepo.findBySlug(productSlug);
    if (!product || !product.isActive) {
      throw new Error('Product not found');
    }

    const txRef = generateTxRef(product.slug);

    const order = await OrderRepo.create({
      productId: product.id,
      buyerEmail,
      buyerName,
      amountKobo: product.priceKobo,
      txRef,
    });

    if (!process.env.PAYSTACK_SECRET_KEY) {
      throw new Error('Payment gateway is not configured');
    }

    const checkoutUrl = await buildPaystackCheckoutUrl({
      txRef: order.txRef,
      amount: product.priceKobo,
      email: buyerEmail,
      name: buyerName,
      productName: product.name,
      redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/orders/confirmation?orderId=${order.id}`,
    });

    return { checkoutUrl };
  },
};
