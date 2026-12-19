'use client';

import { useState, useEffect } from 'react';
import styles from '../dashboard.module.css';

interface Order {
  id: string;
  amountKobo: number;
  status: string;
  createdAt: string;
  buyerEmail?: string;
  buyerName?: string;
  product: { name: string; slug: string };
}

export default function OrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/orders')
      .then(r => r.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className={styles.emptyState}><p>Loading orders...</p></div>;
  }

  return (
    <div>
      <div className={styles.productsHeader}>
        <h3 className={styles.sectionTitle}>All Orders</h3>
      </div>

      {orders.length === 0 ? (
        <div className={styles.recentOrders}>
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>📦</span>
            <p>No orders yet. Share your product links to start selling!</p>
          </div>
        </div>
      ) : (
        <div className={styles.recentOrders}>
          {orders.map((order) => (
            <div key={order.id} className={styles.productCard}>
              <div className={styles.productInfo}>
                <h4 className={styles.productName}>{order.product.name}</h4>
                <p className={styles.productPrice}>
                  {new Intl.NumberFormat('en-NG', {
                    style: 'currency',
                    currency: 'NGN',
                  }).format(order.amountKobo / 100)}
                </p>
                <div className={styles.productMeta}>
                  <span className={order.status === 'paid' ? styles.statusActive : styles.statusInactive}>
                    {order.status}
                  </span>
                  {(order.buyerName || order.buyerEmail) && (
                    <span className={styles.productDate}>
                      {order.buyerName || order.buyerEmail}
                    </span>
                  )}
                  <span className={styles.productDate}>
                    {new Intl.DateTimeFormat('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    }).format(new Date(order.createdAt))}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
