import Link from 'next/link';
import styles from './page.module.css';

export default function LandingPage() {
  return (
    <div className={styles.minimalWrapper}>
      <main className={styles.minimalHero}>
        <div className={styles.logoWrapper}>
          <div className={styles.brandLogo}>
            <span className={styles.brandIcon} aria-hidden="true">✦</span>
            <span>SellSnap</span>
          </div>
        </div>
        
        <h1 className={styles.heroTitle}>
          Sell anything in seconds using just a link.
        </h1>
        
        <p className={styles.heroSubtitle}>
          Sell instantly. Share anywhere.
        </p>
        
        <Link href="/signup" className={styles.getStartedBtn}>
          Get Started
        </Link>

        <footer className={styles.legalFooter}>
          <Link href="/terms" className={styles.legalLink}>Terms of Service</Link>
          <span className={styles.legalSep}>•</span>
          <Link href="/privacy" className={styles.legalLink}>Privacy Policy</Link>
        </footer>
      </main>
    </div>
  );
}
