'use client';

import { useState, useEffect } from 'react';
import styles from '../dashboard.module.css';

interface Bank {
  id: number;
  code: string;
  name: string;
}

interface UserInfo {
  name: string;
  businessName: string;
  businessDescription: string | null;
  businessAddress: string | null;
  phoneNumber: string | null;
  bankName: string | null;
  bankCode: string | null;
  accountNumber: string | null;
  accountName: string | null;
}

export default function SettingsView() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch('/api/user/profile')
      .then(r => r.json())
      .then((data: UserInfo) => setUser(data))
      .catch(() => {});

    fetch('/api/banks')
      .then(r => r.json())
      .then((data: Bank[]) => setBanks(data))
      .catch(() => {});
  }, []);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData);

    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Settings saved successfully' });
      } else {
        const err = await res.json();
        setMessage({ type: 'error', text: err.error || 'Failed to save settings' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error' });
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return <div className={styles.formContainer}><p>Loading...</p></div>;
  }

  return (
    <div className={styles.formContainer}>
      <h3 className={styles.sectionTitle}>Settings</h3>

      {message && (
        <div className={message.type === 'success' ? styles.successBanner : styles.errorBanner}>
          <p>{message.text}</p>
        </div>
      )}

      <form className={styles.productForm} onSubmit={handleSave}>
        <h4>Business Profile</h4>
        <div className={styles.inputRow}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Full Name</label>
            <input className={styles.input} name="name" defaultValue={user.name} required />
          </div>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Business Name</label>
            <input className={styles.input} name="businessName" defaultValue={user.businessName} required />
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Phone Number</label>
          <input className={styles.input} name="phoneNumber" defaultValue={user.phoneNumber || ''} />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Business Description</label>
          <textarea
            className={styles.textarea}
            name="businessDescription"
            defaultValue={user.businessDescription || ''}
            rows={3}
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Business Address</label>
          <input className={styles.input} name="businessAddress" defaultValue={user.businessAddress || ''} />
        </div>

        <h4 style={{ marginTop: '24px' }}>Bank Details (for payouts)</h4>

        <div className={styles.inputRow}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Bank</label>
            <select className={styles.input} name="bankCode" defaultValue={user.bankCode || ''}>
              <option value="">Select bank</option>
              {banks.map(b => (
                <option key={b.code} value={b.code}>{b.name}</option>
              ))}
            </select>
          </div>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Account Number</label>
            <input
              className={styles.input}
              name="accountNumber"
              defaultValue={user.accountNumber || ''}
              maxLength={10}
              pattern="[0-9]{10}"
              placeholder="10-digit account number"
            />
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Account Name</label>
          <input className={styles.input} name="accountName" defaultValue={user.accountName || ''} />
        </div>

        <div className={styles.formActions}>
          <button className={styles.primaryBtn} type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
