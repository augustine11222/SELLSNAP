import { Resend } from 'resend';

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

const FROM = 'SellSnap <onboarding@resend.dev>';

function naira(amountKobo: number): string {
  return `₦${(amountKobo / 100).toLocaleString()}`;
}

function orderUrl(orderId: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL || '';
  return `${base}/orders/confirmation?orderId=${orderId}`;
}

async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<boolean> {
  const resend = getResend();
  if (!resend) {
    console.warn('RESEND_API_KEY not set — skipping email');
    return false;
  }
  try {
    await resend.emails.send({
      from: FROM,
      to: [params.to],
      subject: params.subject,
      html: params.html,
    });
    return true;
  } catch (err) {
    console.error('Email send failed:', err);
    return false;
  }
}

export const EmailService = {
  async sendOrderConfirmation(params: {
    buyerEmail: string;
    buyerName?: string | null;
    productName: string;
    amountKobo: number;
    orderId: string;
  }) {
    return sendEmail({
      to: params.buyerEmail,
      subject: `Receipt — ${params.productName}`,
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <div style="font-size: 24px; font-weight: 700; color: #10b981; margin-bottom: 24px;">SellSnap</div>
          <h1 style="font-size: 20px; color: #0f172a; margin: 0 0 8px;">Payment Successful</h1>
          <p style="color: #475569; margin: 0 0 24px;">Thank you${params.buyerName ? `, ${params.buyerName}` : ''}! Your purchase is confirmed.</p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <tr><td style="padding: 8px 0; color: #64748b;">Product</td><td style="padding: 8px 0; font-weight: 600; text-align: right;">${params.productName}</td></tr>
            <tr><td style="padding: 8px 0; color: #64748b; border-top: 1px solid #e2e8f0;">Amount Paid</td><td style="padding: 8px 0; font-weight: 600; text-align: right; border-top: 1px solid #e2e8f0;">${naira(params.amountKobo)}</td></tr>
          </table>
          <a href="${orderUrl(params.orderId)}" style="display: block; text-align: center; padding: 14px; background: #0f172a; color: white; border-radius: 12px; text-decoration: none; font-weight: 600;">View Order</a>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 24px; text-align: center;">Powered by SellSnap</p>
        </div>
      `,
    });
  },

  async sendNewSaleNotification(params: {
    sellerEmail: string;
    sellerName: string;
    productName: string;
    amountKobo: number;
    buyerEmail: string;
  }) {
    return sendEmail({
      to: params.sellerEmail,
      subject: `New Sale — ${params.productName}`,
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <div style="font-size: 24px; font-weight: 700; color: #10b981; margin-bottom: 24px;">SellSnap</div>
          <h1 style="font-size: 20px; color: #0f172a; margin: 0 0 8px;">You made a sale!</h1>
          <p style="color: #475569; margin: 0 0 24px;">${params.sellerName}, someone just purchased your product.</p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <tr><td style="padding: 8px 0; color: #64748b;">Product</td><td style="padding: 8px 0; font-weight: 600; text-align: right;">${params.productName}</td></tr>
            <tr><td style="padding: 8px 0; color: #64748b; border-top: 1px solid #e2e8f0;">Amount</td><td style="padding: 8px 0; font-weight: 600; text-align: right; border-top: 1px solid #e2e8f0;">${naira(params.amountKobo)}</td></tr>
            <tr><td style="padding: 8px 0; color: #64748b; border-top: 1px solid #e2e8f0;">Buyer</td><td style="padding: 8px 0; text-align: right; border-top: 1px solid #e2e8f0;">${params.buyerEmail}</td></tr>
          </table>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 24px; text-align: center;">Powered by SellSnap</p>
        </div>
      `,
    });
  },

  async sendPayoutNotification(params: {
    email: string;
    name: string;
    amountKobo: number;
    reference: string;
    status: string;
  }) {
    const isSuccess = params.status === 'successful';
    return sendEmail({
      to: params.email,
      subject: `${isSuccess ? 'Payout Sent' : 'Payout Update'} — SellSnap`,
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <div style="font-size: 24px; font-weight: 700; color: #10b981; margin-bottom: 24px;">SellSnap</div>
          <h1 style="font-size: 20px; color: #0f172a; margin: 0 0 8px;">Payout ${isSuccess ? 'Sent' : 'Update'}</h1>
          <p style="color: #475569; margin: 0 0 24px;">${isSuccess ? `Your payout of ${naira(params.amountKobo)} has been sent.` : `Your payout status has been updated to: ${params.status}`}</p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <tr><td style="padding: 8px 0; color: #64748b;">Amount</td><td style="padding: 8px 0; font-weight: 600; text-align: right;">${naira(params.amountKobo)}</td></tr>
            <tr><td style="padding: 8px 0; color: #64748b; border-top: 1px solid #e2e8f0;">Status</td><td style="padding: 8px 0; font-weight: 600; text-align: right; border-top: 1px solid #e2e8f0; text-transform: capitalize;">${params.status}</td></tr>
            <tr><td style="padding: 8px 0; color: #64748b; border-top: 1px solid #e2e8f0;">Reference</td><td style="padding: 8px 0; font-family: monospace; text-align: right; border-top: 1px solid #e2e8f0; font-size: 13px;">${params.reference}</td></tr>
          </table>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 24px; text-align: center;">Powered by SellSnap</p>
        </div>
      `,
    });
  },

  async sendEmailVerification(params: {
    email: string;
    name: string;
    token: string;
  }) {
    const link = `${process.env.NEXT_PUBLIC_APP_URL || ''}/api/auth/verify-email?token=${params.token}`;
    return sendEmail({
      to: params.email,
      subject: 'Verify your email — SellSnap',
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <div style="font-size: 24px; font-weight: 700; color: #10b981; margin-bottom: 24px;">SellSnap</div>
          <h1 style="font-size: 20px; color: #0f172a; margin: 0 0 8px;">Verify Your Email</h1>
          <p style="color: #475569; margin: 0 0 24px;">Hi ${params.name}, click the button below to verify your email address.</p>
          <a href="${link}" style="display: block; text-align: center; padding: 14px; background: #0f172a; color: white; border-radius: 12px; text-decoration: none; font-weight: 600;">Verify Email</a>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 24px; text-align: center;">Powered by SellSnap</p>
        </div>
      `,
    });
  },

  async sendPasswordReset(params: {
    email: string;
    name: string;
    token: string;
  }) {
    const link = `${process.env.NEXT_PUBLIC_APP_URL || ''}/reset-password?token=${params.token}`;
    return sendEmail({
      to: params.email,
      subject: 'Reset your password — SellSnap',
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <div style="font-size: 24px; font-weight: 700; color: #10b981; margin-bottom: 24px;">SellSnap</div>
          <h1 style="font-size: 20px; color: #0f172a; margin: 0 0 8px;">Reset Your Password</h1>
          <p style="color: #475569; margin: 0 0 24px;">Hi ${params.name}, click the button below to reset your password. This link expires in 2 hours.</p>
          <a href="${link}" style="display: block; text-align: center; padding: 14px; background: #0f172a; color: white; border-radius: 12px; text-decoration: none; font-weight: 600;">Reset Password</a>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 24px;">If you didn't request this, you can ignore this email.</p>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 24px; text-align: center;">Powered by SellSnap</p>
        </div>
      `,
    });
  },

  async sendChargebackNotification(params: {
    email: string;
    name: string;
    txRef: string;
    amountKobo: number;
    reason: string | null;
  }) {
    return sendEmail({
      to: params.email,
      subject: 'Chargeback Filed — SellSnap',
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
          <div style="font-size: 24px; font-weight: 700; color: #10b981; margin-bottom: 24px;">SellSnap</div>
          <h1 style="font-size: 20px; color: #0f172a; margin: 0 0 8px;">Chargeback Filed</h1>
          <p style="color: #475569; margin: 0 0 24px;">${params.name}, a chargeback has been filed against one of your transactions.</p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <tr><td style="padding: 8px 0; color: #64748b;">Transaction Ref</td><td style="padding: 8px 0; font-family: monospace; font-size: 13px; text-align: right;">${params.txRef}</td></tr>
            <tr><td style="padding: 8px 0; color: #64748b; border-top: 1px solid #e2e8f0;">Amount</td><td style="padding: 8px 0; font-weight: 600; text-align: right; border-top: 1px solid #e2e8f0;">${naira(params.amountKobo)}</td></tr>
            ${params.reason ? `<tr><td style="padding: 8px 0; color: #64748b; border-top: 1px solid #e2e8f0;">Reason</td><td style="padding: 8px 0; text-align: right; border-top: 1px solid #e2e8f0;">${params.reason}</td></tr>` : ''}
          </table>
          <p style="color: #94a3b8; font-size: 12px; margin-top: 24px; text-align: center;">Powered by SellSnap</p>
        </div>
      `,
    });
  },
};
