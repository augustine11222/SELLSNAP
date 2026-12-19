'use client';

import { useState } from 'react';
import { validateName, getPasswordValidation } from '@/lib/validation';
import { ArrowRight } from 'lucide-react';
import styles from '../signup.module.css';

interface Step2Props {
  onNext: (data: { businessName: string; password: string }) => void;
}

export default function Step2({ onNext }: Step2Props) {
  const [businessName, setBusinessName] = useState('');
  const [businessNameFocused, setBusinessNameFocused] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const businessNameError = validateName(businessName, businessNameFocused);

  const validation = getPasswordValidation(password);

  const isPasswordValid = Object.values(validation).every(Boolean);

  function handleSubmit() {
    const nameErr = validateName(businessName, true);
    if (!nameErr && isPasswordValid) {
      onNext({ businessName: businessName.trim(), password });
    }
  }

  return (
    <div className={styles.form}>
      <div className={styles.inputGroup}>
        <label className={styles.label} htmlFor="businessName">Business Name</label>
        <input
          className={`${styles.input} ${businessNameError ? styles.inputError : ''}`}
          id="businessName"
          type="text"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          onFocus={() => setBusinessNameFocused(true)}
          onBlur={() => setBusinessNameFocused(false)}
          required
        />
        {businessNameError && <span className={styles.fieldError}>{businessNameError}</span>}
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label} htmlFor="password">Choose Password</label>
        <div className={styles.passwordWrapper}>
          <input
            className={styles.input}
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className={styles.togglePassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>

        {password.length > 0 && !isPasswordValid && (
          <ul className={styles.requirementsList}>
            <li className={`${styles.requirementItem} ${validation.length ? styles.valid : styles.invalid}`}>
              <span className={styles.dot}>•</span> Minimum of 8 characters
            </li>
            {validation.length && (
              <li className={`${styles.requirementItem} ${validation.uppercase ? styles.valid : styles.invalid}`}>
                <span className={styles.dot}>•</span> Must contain an uppercase letter
              </li>
            )}
            {validation.uppercase && (
              <li className={`${styles.requirementItem} ${validation.lowercase ? styles.valid : styles.invalid}`}>
                <span className={styles.dot}>•</span> Must contain a lowercase letter
              </li>
            )}
            {validation.lowercase && (
              <li className={`${styles.requirementItem} ${validation.number ? styles.valid : styles.invalid}`}>
                <span className={styles.dot}>•</span> Must contain a number
              </li>
            )}
            {validation.number && (
              <li className={`${styles.requirementItem} ${validation.special ? styles.valid : styles.invalid}`}>
                <span className={styles.dot}>•</span> Must contain a special character
              </li>
            )}
          </ul>
        )}
      </div>

      <button
        className={styles.submitBtn}
        style={{ width: '100%' }}
        type="button"
        onClick={handleSubmit}
        disabled={!isPasswordValid || businessName.trim().length < 2}
      >
        Continue
        <ArrowRight size={20} />
      </button>
    </div>
  );
}
