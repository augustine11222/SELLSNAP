'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './confirmation.module.css';

interface OrderData {
  id: string;
  status: string;
  amountKobo: number;
  buyerEmail: string;
  buyerName?: string;
  productName: string;
  productSlug: string;
  sellerName: string;
}

interface ConfirmationPageProps {
  searchParams: Promise<{ orderId: string }>;
}

export default function OrderConfirmationPage({ searchParams }: ConfirmationPageProps) {
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    searchParams.then(({ orderId: id }) => setOrderId(id));
  }, [searchParams]);

  useEffect(() => {
    if (!orderId) return;

    let cancelled = false;

    async function fetchOrder() {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        if (!res.ok) throw new Error('Order not found');
        const data = await res.json();
        if (!cancelled) {
          setOrder(data);
          setLoading(false);
          if (data.status !== 'pending') {
            clearInterval(interval);
          }
        }
      } catch {
        if (!cancelled) {
          setError('Could not load order details');
          setLoading(false);
        }
      }
    }

    async function verifyPayment() {
      try {
        const res = await fetch(`/api/payments/verify-order/${orderId}`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setOrder(data);
            setLoading(false);
            if (data.status !== 'pending') {
              return;
            }
          }
        }
      } catch {
      }
    }

    verifyPayment().then(() => {
      if (!cancelled) {
        fetchOrder();
      }
    });

    const interval = setInterval(fetchOrder, 3000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.background} />
        <div className={styles.loading}>Loading order status...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className={styles.container}>
        <div className={styles.background} />
        <div className={styles.errorCard}>
          <h1>Order Not Found</h1>
          <p>We couldn&apos;t find the order you&apos;re looking for.</p>
          <Link href="/" className={styles.homeBtn}>Go Home</Link>
        </div>
      </div>
    );
  }

  const isPaid = order.status === 'paid';
  const isPending = order.status === 'pending';

  return (
    <div className={styles.container}>
      <div className={styles.background} />
      <div className={styles.card}>
        <div className={styles.iconContainer}>
          {isPaid ? (
            <div className={styles.successIcon}>✓</div>
          ) : isPending ? (
            <div className={styles.pendingIcon}>⏳</div>
          ) : (
            <div className={styles.errorIcon}>✕</div>
          )}
        </div>

        <h1 className={styles.title}>
          {isPaid ? 'Payment Successful!' : isPending ? 'Payment Pending' : 'Payment Failed'}
        </h1>

        <p className={styles.subtitle}>
          {isPaid
            ? `Thank you for your purchase. A receipt has been sent to ${order.buyerEmail}.`
            : isPending
              ? "We're waiting for confirmation from the payment provider. This usually takes a few seconds."
              : "Something went wrong with your payment. Please try again or contact the seller."}
        </p>

        <div className={styles.orderInfo}>
          <div className={styles.infoRow}>
            <span>Product</span>
            <strong>{order.productName}</strong>
          </div>
          {order.buyerName && (
            <div className={styles.infoRow}>
              <span>Buyer</span>
              <strong>{order.buyerName}</strong>
            </div>
          )}
          <div className={styles.infoRow}>
            <span>Amount</span>
            <strong>₦{(order.amountKobo / 100).toLocaleString()}</strong>
          </div>
          <div className={styles.infoRow}>
            <span>Order ID</span>
            <code>{order.id.substring(0, 8).toUpperCase()}</code>
          </div>
        </div>

        <div className={styles.actions}>
          <Link href={`/p/${order.productSlug}`} className={styles.primaryBtn}>
            {isPaid ? 'Return to Product' : 'Try Again'}
          </Link>
        </div>

        <footer className={styles.footer}>
          <p>Seller: <strong>{order.sellerName}</strong></p>
        </footer>
      </div>
    </div>
  );
}
