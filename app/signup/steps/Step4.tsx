'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from '../signup.module.css';
import { signupAction } from '../actions';

interface SignupData {
  name: string;
  email: string;
  businessName: string;
  password: string;
  phoneNumber: string;
  businessCategory: string;
  businessDescription: string;
  businessAddress: string;
}

interface Step4Props {
  allData: SignupData;
}

export default function Step4({ allData }: Step4Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [businessDescription, setBusinessDescription] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    Object.entries(allData).forEach(([key, value]) => formData.append(key, value));
    formData.append('businessDescription', businessDescription.trim());
    formData.append('businessAddress', businessAddress.trim());

    const result = await signupAction(formData);

    if ('error' in result) {
      const msg = typeof result.error === 'string'
        ? result.error
        : Object.values(result.error as Record<string, string[]>).flat().join('. ') || 'Please check your input.';
      setError(msg);
      setIsLoading(false);
    } else if ('success' in result) {
      router.push('/dashboard');
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.inputGroup}>
        <label className={styles.label} htmlFor="businessDescription">Business Description</label>
        <textarea
          className={styles.textarea}
          id="businessDescription"
          value={businessDescription}
          onChange={(e) => setBusinessDescription(e.target.value)}
          placeholder="Tell us what you sell..."
          rows={3}
          maxLength={500}
        />
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label} htmlFor="businessAddress">Business Address</label>
        <input
          className={styles.input}
          id="businessAddress"
          type="text"
          value={businessAddress}
          onChange={(e) => setBusinessAddress(e.target.value)}
          placeholder="e.g. 123 Main St, Lagos"
          maxLength={200}
        />
      </div>

      <button
        className={styles.submitBtn}
        style={{ width: '100%' }}
        type="submit"
        disabled={isLoading}
      >
        {isLoading ? 'Creating Account...' : 'Create Business Account'}
      </button>
    </form>
  );
}
