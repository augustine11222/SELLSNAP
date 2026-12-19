'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from '../signup/signup.module.css';
import { completeProfileAction } from './actions';

export default function CompleteProfileForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const result = await completeProfileAction(new FormData(e.currentTarget));

    if (result?.error) {
      const msg = typeof result.error === 'string'
        ? result.error
        : Object.values(result.error as Record<string, string[]>).flat().join('. ');
      setError(msg);
      setIsLoading(false);
    } else {
      router.push('/dashboard');
    }
  }

  return (
    <div className={styles.container}>
      <div className={`${styles.bgBlob} ${styles.blob1}`} />
      <div className={`${styles.bgBlob} ${styles.blob2}`} />

      <div className={styles.card}>
        <Link href="/" className={styles.goBackBtn} title="Back to home">
          <ArrowLeft size={20} />
        </Link>

        <header className={styles.header}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>✦</span>
            <span>SellSnap</span>
          </div>
          <h1 className={styles.title}>Almost there</h1>
          <p className={styles.subtitle}>
            Your social account doesn&apos;t include an email. Add one so we can send you sale alerts and payouts.
          </p>
        </header>

        {error && <div className={styles.cardError}>{error}</div>}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="email">Email Address</label>
            <input
              className={styles.input}
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              onFocus={() => setError(null)}
            />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="businessName">Business Name</label>
            <input
              className={styles.input}
              id="businessName"
              name="businessName"
              type="text"
              placeholder="e.g. Jane's Boutique"
              minLength={2}
              required
              onFocus={() => setError(null)}
            />
          </div>

          <button className={styles.submitBtn} type="submit" disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Continue to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
