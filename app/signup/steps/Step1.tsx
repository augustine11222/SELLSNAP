'use client';

import { useState } from 'react';
import { validateName, validateEmail } from '@/lib/validation';
import { ArrowRight } from 'lucide-react';
import styles from '../signup.module.css';

interface Step1Props {
  onNext: (data: { name: string; email: string }) => void;
}

export default function Step1({ onNext }: Step1Props) {
  const [name, setName] = useState('');
  const [nameFocused, setNameFocused] = useState(false);
  const [email, setEmail] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const nameError = validateName(name, nameFocused);

  const emailError = validateEmail(email, emailFocused);

  function handleSubmit() {
    const nameErr = validateName(name, true);
    const emailErr = validateEmail(email, true);
    if (!nameErr && !emailErr) {
      onNext({ name: name.trim(), email: email.trim() });
    }
  }

  return (
    <div className={styles.form}>
      <div className={styles.inputGroup}>
        <label className={styles.label} htmlFor="name">Full Name</label>
        <input
          className={`${styles.input} ${nameError ? styles.inputError : ''}`}
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onFocus={() => setNameFocused(true)}
          onBlur={() => setNameFocused(false)}
          required
        />
        {nameError && <span className={styles.fieldError}>{nameError}</span>}
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label} htmlFor="email">Email Address</label>
        <input
          className={`${styles.input} ${emailError ? styles.inputError : ''}`}
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onFocus={() => setEmailFocused(true)}
          onBlur={() => setEmailFocused(false)}
          required
        />
        {emailError && <span className={styles.fieldError}>{emailError}</span>}
      </div>

      <button
        className={styles.submitBtn}
        type="button"
        onClick={handleSubmit}
        disabled={name.trim().length < 2 || !emailRegex.test(email.trim())}
      >
        Continue
        <ArrowRight size={20} />
      </button>
    </div>
  );
}
