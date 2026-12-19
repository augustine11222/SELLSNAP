'use client';

import { useState, useEffect } from 'react';
import styles from '../dashboard.module.css';

type KycStatus = {
  kycStatus: string;
  bvnVerified: boolean;
  emailVerified: boolean;
};

export default function KycView() {
  const [bvn, setBvn] = useState('');
  const [status, setStatus] = useState<KycStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Resend email state
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    fetch('/api/kyc/status')
      .then(r => r.json())
      .then((data: KycStatus) => { setStatus(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Countdown timer for resend cooldown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  async function handleResendVerification() {
    setResending(true);
    setResendMessage(null);
    try {
      const res = await fetch('/api/kyc/resend-verification', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.success) {
        setResendMessage({ type: 'success', text: 'Verification email sent! Check your inbox.' });
        setResendCooldown(60); // 60-second cooldown
      } else {
        setResendMessage({ type: 'error', text: data.message || 'Failed to send email. Please try again.' });
      }
    } catch {
      setResendMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setResending(false);
    }
  }

  async function handleBvnVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!/^\d{11}$/.test(bvn)) {
      setError('Verification number must be exactly 11 digits');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/kyc/bvn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bvn }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Verification failed');
      } else {
        setSuccess(`Verified! Welcome ${data.firstName} ${data.lastName}`);
        setBvn('');
        setStatus(prev => prev ? { ...prev, kycStatus: 'verified', bvnVerified: true } : prev);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className={styles.formContainer}><p>Loading...</p></div>;
  }

  const isVerified = status?.kycStatus === 'verified';
  const emailVerified = status?.emailVerified ?? false;

  return (
    <div className={styles.formContainer}>
      <h3 className={styles.sectionTitle}>KYC Verification</h3>

      {/* ── Email Verification Section ── */}
      <div className={styles.card} style={{ marginBottom: '24px' }}>
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>{emailVerified ? '✅' : '📧'}</span>
          Email Verification
        </h4>

        {emailVerified ? (
          <div className={styles.successBanner} style={{ marginBottom: 0 }}>
            <p>Your email address has been verified.</p>
          </div>
        ) : (
          <>
            <div className={styles.warningBanner}>
              <span style={{ fontSize: '1.25rem' }}>⚠️</span>
              <p>
                Your email is not verified. Please check your inbox for the verification link,
                or click below to resend it.
              </p>
            </div>

            {resendMessage && (
              <div
                className={resendMessage.type === 'success' ? styles.successBanner : styles.errorBanner}
                style={{ marginBottom: '16px' }}
              >
                <p>{resendMessage.text}</p>
              </div>
            )}

            <button
              id="resend-verification-email-btn"
              className={styles.secondaryBtn}
              onClick={handleResendVerification}
              disabled={resending || resendCooldown > 0}
              style={{ width: '100%' }}
            >
              {resending
                ? 'Sending...'
                : resendCooldown > 0
                  ? `Resend available in ${resendCooldown}s`
                  : '📨 Resend Verification Email'}
            </button>
          </>
        )}
      </div>

      {/* ── BVN / Identity Verification Section ── */}
      <div className={styles.card}>
        <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>{isVerified ? '✅' : '🪪'}</span>
          Identity Verification (BVN)
        </h4>

        {isVerified ? (
          <div className={styles.successBanner} style={{ marginBottom: 0 }}>
            <p>Your identity has been verified. You can now receive payouts.</p>
          </div>
        ) : (
          <>
            <div className={styles.warningBanner}>
              <span style={{ fontSize: '1.25rem' }}>⚠️</span>
              <p>
                BVN verification is required before you can withdraw your earnings.
                Please enter your 11-digit verification number below.
              </p>
            </div>

            {error && <div className={styles.errorBanner}><p>{error}</p></div>}
            {success && <div className={styles.successBanner}><p>{success}</p></div>}

            <form onSubmit={handleBvnVerify} className={styles.form}>
              <div className={styles.inputGroup}>
                <label className={styles.label} htmlFor="bvn">Verification Number (11 digits)</label>
                <input
                  className={styles.input}
                  id="bvn"
                  type="text"
                  value={bvn}
                  onChange={e => setBvn(e.target.value.replace(/\D/g, '').slice(0, 11))}
                  placeholder="Enter your 11-digit verification number"
                  maxLength={11}
                  required
                />
              </div>
              <button
                className={styles.primaryBtn}
                type="submit"
                disabled={submitting || bvn.length !== 11}
              >
                {submitting ? 'Verifying...' : 'Verify BVN'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
