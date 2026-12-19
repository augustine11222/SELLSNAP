'use client';

import { Suspense, useState } from 'react';
import { validatePassword } from '@/lib/validation';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import styles from '../signup/signup.module.css';

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className={styles.container}>
        <div className={`${styles.bgBlob} ${styles.blob1}`} />
        <div className={`${styles.bgBlob} ${styles.blob2}`} />
        <div className={styles.card}>
          <header className={styles.header}>
            <div className={styles.logo}>
              <span className={styles.logoIcon}>✦</span>
              <span>SellSnap</span>
            </div>
            <p className={styles.subtitle}>Loading...</p>
          </header>
        </div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const missingToken = !token;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    const passwordError = validatePassword(password);
    if (passwordError) { setError(passwordError); return; }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed');
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setIsLoading(false);
    }
  }

  if (missingToken) {
    return (
      <div className={styles.container}>
        <div className={`${styles.bgBlob} ${styles.blob1}`} />
        <div className={`${styles.bgBlob} ${styles.blob2}`} />
        <div className={styles.card}>
          <header className={styles.header}>
            <div className={styles.logo}>
              <span className={styles.logoIcon}>✦</span>
              <span>SellSnap</span>
            </div>
            <h1 className={styles.title}>Invalid Reset Link</h1>
          </header>
          <div className={styles.cardError}>Invalid or missing reset token.</div>
          <footer className={styles.footer}>
            <Link href="/login" className={styles.link}>Back to Login</Link>
          </footer>
        </div>
      </div>
    );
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
          <h1 className={styles.title}>Reset Password</h1>
          <p className={styles.subtitle}>Choose a new password for your account.</p>
        </header>

        {error && <div className={styles.cardError}>{error}</div>}

        {success ? (
          <>
            <div className={styles.successBanner}>
              <p>Your password has been reset successfully!</p>
            </div>
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <Link href="/login" className={styles.submitBtn} style={{ display: 'inline-flex', textDecoration: 'none' }}>
                Go to Login
              </Link>
            </div>
          </>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="password">New Password</label>
              <div className={styles.passwordWrapper}>
                <input
                  className={styles.input}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setError(null)}
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className={styles.togglePassword}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label} htmlFor="confirmPassword">Confirm Password</label>
              <input
                className={`${styles.input} ${confirmPassword && password !== confirmPassword ? styles.inputError : ''}`}
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onFocus={() => setError(null)}
                minLength={8}
                required
              />
              {confirmPassword && password !== confirmPassword && (
                <span className={styles.fieldError}>Passwords do not match</span>
              )}
            </div>

            <button className={styles.submitBtn} type="submit" disabled={isLoading || !token}>
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <footer className={styles.footer}>
          <Link href="/login" className={styles.link}>Back to Login</Link>
        </footer>
      </div>
    </div>
  );
}
