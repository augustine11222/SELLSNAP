import Link from 'next/link';
import styles from './page.module.css';

export default function NotFound() {
  return (
    <div className={styles.minimalWrapper}>
      <main className={styles.minimalHero}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>🔗</div>
        <h1 className={styles.heroTitle}>Page Not Found</h1>
        <p style={{ color: '#6b7280', marginBottom: '32px', fontSize: '16px' }}>
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link href="/" className={styles.getStartedBtn} style={{ textDecoration: 'none' }}>
          Go Home
        </Link>
      </main>
    </div>
  );
}
