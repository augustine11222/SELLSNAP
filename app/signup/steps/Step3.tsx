'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import styles from '../signup.module.css';

interface Step3Props {
  onNext: (data: { phoneNumber: string; businessCategory: string }) => void;
}

export default function Step3({ onNext }: Step3Props) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneNumberFocused, setPhoneNumberFocused] = useState(false);
  const [businessCategory, setBusinessCategory] = useState('');
  const [businessCategoryFocused, setBusinessCategoryFocused] = useState(false);

  const digitsOnly = phoneNumber.replace(/\D/g, '');
  const phoneNumberError = phoneNumberFocused
    ? phoneNumber.trim() === ''
      ? 'Field cannot be empty'
      : digitsOnly.length < 10
        ? 'Enter a valid phone number (at least 10 digits)'
        : null
    : null;

  const businessCategoryError = businessCategoryFocused && businessCategory === '' ? 'Select a category' : null;

  function handleSubmit() {
    if (digitsOnly.length >= 10 && businessCategory) {
      onNext({ phoneNumber: phoneNumber.trim(), businessCategory });
    }
  }

  return (
    <div className={styles.form}>
      <div className={styles.inputGroup}>
        <label className={styles.label} htmlFor="phoneNumber">Phone Number</label>
        <input
          className={`${styles.input} ${phoneNumberError ? styles.inputError : ''}`}
          id="phoneNumber"
          type="tel"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          onFocus={() => setPhoneNumberFocused(true)}
          onBlur={() => setPhoneNumberFocused(false)}
          placeholder="e.g. +234 800 000 0000"
          required
        />
        {phoneNumberError && <span className={styles.fieldError}>{phoneNumberError}</span>}
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label} htmlFor="businessCategory">Business Category</label>
        <select
          className={`${styles.input} ${businessCategoryError ? styles.inputError : ''}`}
          id="businessCategory"
          value={businessCategory}
          onChange={(e) => setBusinessCategory(e.target.value)}
          onFocus={() => setBusinessCategoryFocused(true)}
          onBlur={() => setBusinessCategoryFocused(false)}
          required
        >
          <option value="">Select a category</option>
          <option value="fashion">Fashion & Apparel</option>
          <option value="electronics">Electronics & Gadgets</option>
          <option value="food">Food & Groceries</option>
          <option value="digital">Digital Products & Services</option>
          <option value="beauty">Beauty & Personal Care</option>
          <option value="home">Home & Kitchen</option>
          <option value="sports">Sports & Fitness</option>
          <option value="books">Books & Media</option>
          <option value="other">Other (Approved Only)</option>
        </select>
        {businessCategoryError && <span className={styles.fieldError}>{businessCategoryError}</span>}
        <p className={styles.restrictedNotice}>
          Restricted: Gambling, crypto, adult content, pharmaceuticals, financial services, MLM, weapons, tobacco, alcohol.
          Selling prohibited items will result in account suspension.
        </p>
      </div>

      <button
        className={styles.submitBtn}
        style={{ width: '100%' }}
        type="button"
        onClick={handleSubmit}
        disabled={digitsOnly.length < 10 || !businessCategory}
      >
        Continue
        <ArrowRight size={20} />
      </button>
    </div>
  );
}
