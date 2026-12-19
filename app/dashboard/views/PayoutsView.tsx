'use client';

import { useState, useEffect } from 'react';
import styles from '../dashboard.module.css';

interface Payout {
  id: string;
  amountKobo: number;
  status: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  narration: string | null;
  reference: string;
  createdAt: string;
  paidAt: string | null;
}

export default function PayoutsView() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [kycStatus, setKycStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/payouts').then(r => r.json()),
      fetch('/api/kyc/status').then(r => r.json()),
    ])
      .then(([payoutsData, kycData]) => {
        setPayouts(payoutsData);
        setKycStatus(kycData.kycStatus);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleWithdraw(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const amountKobo = Math.round(parseFloat(withdrawAmount) * 100);
    if (isNaN(amountKobo) || amountKobo < 10000) {
      setError('Minimum withdrawal is ₦100');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/payouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountKobo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Withdrawal failed');
      } else {
        setSuccess(`Withdrawal initiated! Reference: ${data.reference}`);
        setWithdrawAmount('');
        const updated = await fetch('/api/payouts').then(r => r.json());
        setPayouts(updated);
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

  const isKycVerified = kycStatus === 'verified';

  return (
    <div className={styles.formContainer}>
      <h3 className={styles.sectionTitle}>Payouts</h3>

      {!isKycVerified && (
        <div className={styles.warningBanner}>
          <p>Complete KYC verification first to enable withdrawals.</p>
        </div>
      )}

      {error && <div className={styles.errorBanner}><p>{error}</p></div>}
      {success && <div className={styles.successBanner}><p>{success}</p></div>}

      <div className={styles.card}>
        <h4>Withdraw Funds</h4>
        <form onSubmit={handleWithdraw} className={styles.form}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Amount (₦)</label>
            <input
              className={styles.input}
              type="number"
              step="100"
              min="100"
              value={withdrawAmount}
              onChange={e => setWithdrawAmount(e.target.value)}
              placeholder="Enter amount to withdraw"
              disabled={!isKycVerified}
              required
            />
          </div>
          <button
            className={styles.primaryBtn}
            type="submit"
            disabled={submitting || !isKycVerified || !withdrawAmount}
          >
            {submitting ? 'Processing...' : 'Withdraw'}
          </button>
        </form>
      </div>

      <div className={styles.card} style={{ marginTop: '1.5rem' }}>
        <h4>Withdrawal History</h4>
        {payouts.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No withdrawals yet.</p>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Bank</th>
                  <th>Status</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {payouts.map(p => (
                  <tr key={p.id}>
                    <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td>₦{(p.amountKobo / 100).toLocaleString()}</td>
                    <td>{p.bankName}</td>
                    <td>
                      <span className={p.status === 'successful' ? styles.badgeSuccess : styles.badgePending}>
                        {p.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>{p.reference.slice(0, 20)}...</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
