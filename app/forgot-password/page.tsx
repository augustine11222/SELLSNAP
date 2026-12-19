'use client';

import { useState } from 'react';
import { validateEmail } from '@/lib/validation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from '../signup/signup.module.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const emailError = validateEmail(email, emailFocused);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (emailError) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={`${styles.bgBlob} ${styles.blob1}`} />
      <div className={`${styles.bgBlob} ${styles.blob2}`} />

      <div className={styles.card}>
        <Link href="/login" className={styles.goBackBtn}>
          <ArrowLeft size={20} />
        </Link>

        <header className={styles.header}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>✦</span>
            <span>SellSnap</span>
          </div>
          <h1 className={styles.title}>Forgot Password</h1>
          <p className={styles.subtitle}>Enter your email and we&apos;ll send you a reset link.</p>
        </header>

        {error && <div className={styles.cardError}>{error}</div>}

        {sent ? (
          <div className={styles.successBanner}>
            <p>If that email exists, a reset link has been sent. Check your inbox.</p>
          </div>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="email">Email Address</label>
              <input
                className={`${styles.input} ${emailError ? styles.inputError : ''}`}
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => { setEmailFocused(true); setError(null); }}
                onBlur={() => setEmailFocused(false)}
                required
              />
              {emailError && <span className={styles.fieldError}>{emailError}</span>}
            </div>

            <button className={styles.submitBtn} type="submit" disabled={isLoading || !email.trim()}>
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <footer className={styles.footer}>
          Remember your password?
          <Link href="/login" className={styles.link}>Login</Link>
        </footer>
      </div>
    </div>
  );
}
