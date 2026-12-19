'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './dashboard.module.css';
import Overview from './views/Overview';
import ProductsView from './views/ProductsView';
import NewProductView from './views/NewProductView';
import OrdersView from './views/OrdersView';
import SettingsView from './views/SettingsView';
import KycView from './views/KycView';
import PayoutsView from './views/PayoutsView';

export type ViewType = 'dashboard' | 'products' | 'new-product' | 'orders' | 'kyc' | 'payouts' | 'settings';

const navItems: { view: ViewType; label: string; icon: string }[] = [
  { view: 'dashboard', label: 'Dashboard', icon: '📊' },
  { view: 'products', label: 'Products', icon: '🛍️' },
  { view: 'orders', label: 'Orders', icon: '📦' },
  { view: 'kyc', label: 'KYC Verification', icon: '🪪' },
  { view: 'payouts', label: 'Payouts', icon: '💰' },
  { view: 'settings', label: 'Settings', icon: '⚙️' },
];

const pageTitles: Record<ViewType, string> = {
  dashboard: 'Dashboard',
  products: 'Products',
  'new-product': 'Create New Product',
  orders: 'Orders',
  kyc: 'KYC Verification',
  payouts: 'Payouts',
  settings: 'Settings',
};

const viewComponents: Record<ViewType, (props: { onBack: () => void; onCreateProduct: () => void }) => React.ReactNode> = {
  dashboard: () => <Overview />,
  products: ({ onCreateProduct }) => <ProductsView onCreate={onCreateProduct} />,
  'new-product': ({ onBack }) => <NewProductView onBack={onBack} />,
  orders: () => <OrdersView />,
  kyc: () => <KycView />,
  payouts: () => <PayoutsView />,
  settings: () => <SettingsView />,
};

const SHOW_CREATE_BTN_VIEWS: ViewType[] = ['dashboard', 'products'];

export default function DashboardClient({
  user,
}: {
  user: { name: string; businessName: string; initials: string };
}) {
  const router = useRouter();
  const [view, setView] = useState<ViewType>('dashboard');
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/logout', { method: 'POST' });
      router.push('/login');
    } catch {
      router.push('/login');
    }
  }

  function handleViewChange(newView: ViewType) {
    setView(newView);
  }

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>✦</span>
          <span>SellSnap</span>
        </div>

        <nav className={styles.nav}>
          {navItems.map((item) => (
            <button
              key={item.view}
              className={`${styles.navItem} ${view === item.view ? styles.activeNavItem : ''}`}
              onClick={() => handleViewChange(item.view)}
            >
              <span>{item.icon}</span> {item.label}
            </button>
          ))}
        </nav>

        <div className={styles.footer}>
          <div className={styles.userProfile}>
            <div className={styles.avatarWrapper}>
              <button
                type="button"
                className={styles.avatarBtn}
                aria-label="User menu"
              >
                <div className={styles.avatar}>{user.initials}</div>
              </button>
              <div className={styles.logoutPopover}>
                <button
                  type="button"
                  className={styles.logoutBtn}
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  {loggingOut ? 'Logging out...' : 'Logout'}
                </button>
              </div>
            </div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>{user.name}</span>
              <span className={styles.userRole}>{user.businessName}</span>
            </div>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <header className={styles.header}>
          <h2 className={styles.pageTitle}>{pageTitles[view]}</h2>
          {SHOW_CREATE_BTN_VIEWS.includes(view) && (
            <button className={styles.primaryBtn} onClick={() => setView('new-product')}>
              + Create Product
            </button>
          )}
        </header>

        <section className={styles.content}>
          {viewComponents[view]({
            onBack: () => setView('products'),
            onCreateProduct: () => setView('new-product'),
          })}
        </section>
      </main>
    </div>
  );
}
