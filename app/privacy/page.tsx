import styles from '../terms/legal.module.css';

export default function PrivacyPage() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Privacy Policy</h1>
        <p className={styles.date}>Last updated: May 20, 2026</p>

        <section className={styles.section}>
          <h2>1. Information We Collect</h2>
          <p>
            We collect information you provide during registration (name, email, phone number, business details, BVN) and transaction data (order details, payment status). We also collect technical data such as IP address and browser information.
          </p>
        </section>

        <section className={styles.section}>
          <h2>2. How We Use Your Information</h2>
          <p>
            We use your information to operate the Platform, process payments via Paystack, verify your identity (KYC/AML), communicate with you about your account, and comply with legal obligations.
          </p>
        </section>

        <section className={styles.section}>
          <h2>3. Data Sharing</h2>
          <p>
            We share necessary data with Paystack for payment processing and identity verification. We do not sell your personal data to third parties. We may disclose information when required by law.
          </p>
        </section>

        <section className={styles.section}>
          <h2>4. Data Security</h2>
          <p>
            We implement industry-standard security measures including encryption, access controls, and secure session management. However, no method of transmission is 100% secure.
          </p>
        </section>

        <section className={styles.section}>
          <h2>5. Data Retention</h2>
          <p>
            We retain your account data for as long as your account is active and for a reasonable period afterward to comply with legal obligations. Transaction records are retained per regulatory requirements.
          </p>
        </section>

        <section className={styles.section}>
          <h2>6. Your Rights</h2>
          <p>
            You may request access to, correction of, or deletion of your personal data. Contact us at support@sellsnap.ng. We will respond within 30 days.
          </p>
        </section>

        <section className={styles.section}>
          <h2>7. Cookies</h2>
          <p>
            We use essential cookies for authentication and session management. By using the Platform, you consent to our use of cookies. You may disable cookies in your browser settings, but this may affect functionality.
          </p>
        </section>

        <section className={styles.section}>
          <h2>8. Contact</h2>
          <p>
            For privacy-related inquiries, contact our Data Protection Officer at dpo@sellsnap.ng.
          </p>
        </section>
      </div>
    </div>
  );
}
