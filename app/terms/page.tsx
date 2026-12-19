import styles from './legal.module.css';

export default function TermsPage() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Terms of Service</h1>
        <p className={styles.date}>Last updated: May 20, 2026</p>

        <section className={styles.section}>
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing or using SellSnap (&ldquo;the Platform&rdquo;), you agree to be bound by these Terms of Service. If you do not agree, do not use the Platform.
          </p>
        </section>

        <section className={styles.section}>
          <h2>2. Description of Service</h2>
          <p>
            SellSnap provides a link-based commerce platform that enables sellers to create product listings, share them via unique links, and receive payments through Paystack. We facilitate payments but are not a party to any transaction between buyer and seller.
          </p>
        </section>

        <section className={styles.section}>
          <h2>3. Eligibility</h2>
          <p>
            You must be at least 18 years old and a resident of Nigeria to use this Platform. By registering, you represent that all information you provide is accurate and complete.
          </p>
        </section>

        <section className={styles.section}>
          <h2>4. Account Registration &amp; KYC</h2>
          <p>
            All sellers must complete identity verification (KYC) before receiving payouts. This includes BVN verification. You agree to provide accurate information and update it promptly. We reserve the right to suspend accounts that fail KYC.
          </p>
        </section>

        <section className={styles.section}>
          <h2>5. Prohibited Businesses &amp; Activities</h2>
          <p>The following business categories and activities are strictly prohibited on SellSnap:</p>
          <ul>
            <li>Gambling, betting, casino, or lottery services</li>
            <li>Cryptocurrency, digital assets, or blockchain-related products</li>
            <li>Adult content, pornography, or escort services</li>
            <li>Unlicensed pharmaceuticals, drugs, or healthcare products</li>
            <li>Unlicensed financial services, lending, or investment schemes</li>
            <li>Multi-level marketing (MLM) or pyramid schemes</li>
            <li>Weapons, firearms, ammunition, or explosives</li>
            <li>Tobacco, e-cigarettes, or vaping products</li>
            <li>Unauthorized sale of alcohol</li>
            <li>Stolen goods, counterfeit items, or intellectual property infringement</li>
            <li>Political fundraising or unregistered charity collections</li>
            <li>Any activity that violates Nigerian law or Paystack&rsquo;s acceptable use policy</li>
          </ul>
          <p>
            Violation of this policy will result in immediate account suspension and forfeiture of any pending balances.
          </p>
        </section>

        <section className={styles.section}>
          <h2>6. Payment Processing</h2>
          <p>
            All payments are processed by Paystack. SellSnap does not handle, store, or transmit payment card information. Payouts to sellers are made after successful KYC verification and are subject to a holding period for fraud prevention.
          </p>
        </section>

        <section className={styles.section}>
          <h2>7. Fees</h2>
          <p>
            SellSnap charges a platform fee as disclosed at the time of transaction. Paystack&rsquo;s standard processing fees also apply. All fees are deducted before payout to sellers.
          </p>
        </section>

        <section className={styles.section}>
          <h2>8. Refunds &amp; Chargebacks</h2>
          <p>
            Sellers are responsible for fulfilling orders and handling refunds. In the event of a chargeback, the disputed amount may be deducted from the seller&rsquo;s balance or future payouts. Repeated chargebacks may result in account suspension.
          </p>
        </section>

        <section className={styles.section}>
          <h2>9. Limitation of Liability</h2>
          <p>
            SellSnap is provided &ldquo;as is&rdquo; without warranties of any kind. We are not liable for disputes between buyers and sellers, third-party payment processor issues, or any indirect damages arising from use of the Platform.
          </p>
        </section>

        <section className={styles.section}>
          <h2>10. Termination</h2>
          <p>
            We reserve the right to suspend or terminate accounts that violate these terms, engage in fraudulent activity, or pose a risk to the Platform or its users.
          </p>
        </section>

        <section className={styles.section}>
          <h2>11. Changes to Terms</h2>
          <p>
            We may update these terms at any time. Continued use after changes constitutes acceptance. We will notify users of material changes via email or platform notice.
          </p>
        </section>

        <section className={styles.section}>
          <h2>12. Contact</h2>
          <p>
            For questions about these terms, contact us at support@sellsnap.ng.
          </p>
        </section>
      </div>
    </div>
  );
}
