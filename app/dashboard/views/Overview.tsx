'use client';

import { useState, useEffect } from 'react';
import styles from '../dashboard.module.css';

interface Stats {
  totalSalesNaira: number;
  totalOrders: number;
  activeProductsCount: number;
}

export default function Overview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const formattedSales = stats
    ? new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
      }).format(stats.totalSalesNaira)
    : '---';

  return (
    <div className={styles.overview}>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Total Sales</span>
          <span className={styles.statValue}>{loading ? '...' : formattedSales}</span>
          <span className={`${styles.statChange} ${styles.positive}`}>
            ↑ 0% <small>vs last month</small>
          </span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Total Orders</span>
          <span className={styles.statValue}>{loading ? '...' : stats?.totalOrders ?? 0}</span>
          <span className={`${styles.statChange} ${styles.positive}`}>
            ↑ 0% <small>vs last month</small>
          </span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Active Products</span>
          <span className={styles.statValue}>{loading ? '...' : stats?.activeProductsCount ?? 0}</span>
          <span className={styles.statChange}>Steady</span>
        </div>
      </div>

      <div className={styles.recentOrders}>
        <h3 className={styles.sectionTitle}>Recent Orders</h3>
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📦</span>
          <p>No orders yet. Share your product links to start selling!</p>
        </div>
      </div>
    </div>
  );
}
