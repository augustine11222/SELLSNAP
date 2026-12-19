'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from './signup.module.css';
import Step1 from './steps/Step1';
import Step2 from './steps/Step2';
import Step3 from './steps/Step3';
import Step4 from './steps/Step4';

const STEPS = [1, 2, 3, 4];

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

const stepSubtitles: Record<number, string> = {
  1: 'Create your business account in seconds.',
  2: 'Name your business and secure your account.',
  3: 'Add your contact and business category.',
  4: 'Tell us more about your business, then create your account.',
};

export default function SignupPage() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<SignupData>({
    name: '',
    email: '',
    businessName: '',
    password: '',
    phoneNumber: '',
    businessCategory: '',
    businessDescription: '',
    businessAddress: '',
  });

  function handleStep1Next(fields: { name: string; email: string }) {
    setData((prev) => ({ ...prev, ...fields }));
    setStep(2);
  }

  function handleStep2Next(fields: { businessName: string; password: string }) {
    setData((prev) => ({ ...prev, ...fields }));
    setStep(3);
  }

  function handleStep3Next(fields: { phoneNumber: string; businessCategory: string }) {
    setData((prev) => ({ ...prev, ...fields }));
    setStep(4);
  }

  function startOAuth(provider: 'google' | 'facebook' | 'instagram') {
    window.location.href = `/api/auth/oauth/${provider}`;
  }

  return (
    <div className={styles.container}>
      <div className={`${styles.bgBlob} ${styles.blob1}`} />
      <div className={`${styles.bgBlob} ${styles.blob2}`} />

      <div className={styles.card}>
        {step > 1 ? (
          <button type="button" className={styles.goBackBtn} onClick={() => setStep((s) => s - 1)} title="Go back">
            <ArrowLeft size={20} />
          </button>
        ) : (
          <Link href="/" className={styles.goBackBtn} title="Back to home">
            <ArrowLeft size={20} />
          </Link>
        )}

        <header className={styles.header}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>✦</span>
            <span>SellSnap</span>
          </div>
          <h1 className={styles.title}>Create Business Account</h1>
          <p className={styles.subtitle}>{stepSubtitles[step]}</p>
        </header>

        <div className={styles.circleProgressContainer}>
          {STEPS.map((i) => (
            <span key={i} style={{ display: 'contents' }}>
              {i > 1 && (
                <div className={`${styles.circleLine} ${step > i - 1 ? styles.circleLineActive : ''}`} />
              )}
              <div className={`${styles.circleStep} ${step >= i ? styles.circleStepActive : ''}`}>{i}</div>
            </span>
          ))}
        </div>

        {step === 1 && (
          <>
            <Step1 onNext={handleStep1Next} />
            <div className={styles.divider}>
              <span className={styles.dividerLine} />
              <span className={styles.dividerText}>or continue with</span>
              <span className={styles.dividerLine} />
            </div>
            <div className={styles.socialButtons}>
              <button type="button" className={styles.socialBtn} title="Sign up with Facebook" onClick={() => startOAuth('facebook')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#1877F2">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Facebook
              </button>
              <button type="button" className={styles.socialBtn} title="Sign up with Google" onClick={() => startOAuth('google')}>
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Google
              </button>
              <button type="button" className={styles.socialBtn} title="Sign up with Instagram" onClick={() => startOAuth('instagram')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="url(#instagramGrad)">
                  <defs>
                    <linearGradient id="instagramGrad" x1="0" y1="0" x2="24" y2="24">
                      <stop offset="0%" stopColor="#F58529"/>
                      <stop offset="50%" stopColor="#DD2A7B"/>
                      <stop offset="100%" stopColor="#8134AF"/>
                    </linearGradient>
                  </defs>
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
                </svg>
                Instagram
              </button>
            </div>
          </>
        )}
        {step === 2 && <Step2 onNext={handleStep2Next} />}
        {step === 3 && <Step3 onNext={handleStep3Next} />}
        {step === 4 && <Step4 allData={data} />}

        <footer className={styles.footer}>
          Already have an account?
          <Link href="/login" className={styles.link}>Login</Link>
        </footer>
      </div>
    </div>
  );
}
