'use client';

import { useState } from 'react';
import styles from './product.module.css';
import { validateEmail, validateName, emailRegex } from '@/lib/validation';

interface CheckoutButtonProps {
  productSlug: string;
}

export default function CheckoutButton({ productSlug }: CheckoutButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nameError = validateName(name, nameTouched);
  const emailError = validateEmail(email, emailTouched);

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setEmailTouched(true);
    setNameTouched(true);
    if (!name.trim() || !emailRegex.test(email)) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productSlug, buyerEmail: email.trim(), buyerName: name.trim() }),
        signal: AbortSignal.timeout(15000),
      });

      const data = await response.json();

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        setError(data.error || 'Failed to initiate checkout. Please try again.');
        setIsLoading(false);
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleCheckout} className={styles.emailForm}>
      <label className={styles.emailLabel}>Your Name</label>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => setNameTouched(true)}
        className={`${styles.emailInput} ${nameError ? styles.inputError : ''}`}
        placeholder="Enter your full name"
        required
      />
      {nameError && <span className={styles.fieldError}>{nameError}</span>}
      <label className={styles.emailLabel}>Your Email</label>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onBlur={() => setEmailTouched(true)}
        className={`${styles.emailInput} ${emailError ? styles.inputError : ''}`}
        placeholder="Enter your email"
        required
      />
      {emailError && <span className={styles.fieldError}>{emailError}</span>}
      {error && <span className={styles.fieldError}>{error}</span>}
      <button
        type="submit"
        className={styles.payButton}
        disabled={isLoading || !email || !name.trim()}
      >
        {isLoading ? 'Processing...' : 'Confirm & Pay'}
      </button>
    </form>
  );
}
