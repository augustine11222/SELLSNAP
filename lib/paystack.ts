import crypto from 'crypto';

function getSecretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error('PAYSTACK_SECRET_KEY is not set');
  return key;
}

function getHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    Authorization: `Bearer ${getSecretKey()}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

function generateIdempotencyKey(): string {
  return crypto.randomUUID();
}

const PAYSTACK_REQUEST_TIMEOUT_MS = 10_000;
const PAYSTACK_MAX_RETRIES = 3;

function isRetryableFetchError(err: unknown): boolean {
  if (err instanceof Error) {
    const name = err.name;
    const code = (err as NodeJS.ErrnoException).code;
    if (name === 'AbortError' || name === 'TimeoutError') return true;
    if (code === 'UND_ERR_CONNECT_TIMEOUT' || code === 'UND_ERR_SOCKET') return true;
    if (
      code === 'ECONNRESET' ||
      code === 'ECONNREFUSED' ||
      code === 'ETIMEDOUT' ||
      code === 'ENOTFOUND' ||
      code === 'ENETUNREACH' ||
      code === 'EAI_AGAIN'
    ) {
      return true;
    }
  }
  return false;
}

async function paystackRequest(url: string, options: RequestInit): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < PAYSTACK_MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PAYSTACK_REQUEST_TIMEOUT_MS);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } catch (err) {
      lastError = err;
      if (attempt === PAYSTACK_MAX_RETRIES - 1 || !isRetryableFetchError(err)) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

async function paystackFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await paystackRequest(url, options ?? {});
  const data = await res.json();
  if (!res.ok || !data.status) {
    throw new Error(data.message || `Paystack request failed (${res.status})`);
  }
  return data.data as T;
}

export function generateTxRef(productSlug: string): string {
  return `sellsnap-${productSlug}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
}

export async function buildPaystackCheckoutUrl(params: {
  txRef: string;
  amount: number;
  email: string;
  name?: string;
  productName: string;
  redirectUrl: string;
}): Promise<string> {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) throw new Error('PAYSTACK_SECRET_KEY is not set');

  const res = await paystackRequest('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: params.email,
      amount: String(params.amount),
      reference: params.txRef,
      callback_url: params.redirectUrl,
      metadata: {
        product_name: params.productName,
        name: params.name,
      },
    }),
  });

  const data = await res.json();
  if (!data.status) {
    throw new Error(data.message || 'Paystack transaction initialization failed');
  }
  return data.data.authorization_url;
}

export function verifyPaystackWebhook(
  rawBody: string,
  signature: string,
  secretKey: string
): boolean {
  if (!signature || !secretKey) return false;
  const expectedHash = crypto.createHmac('sha512', secretKey).update(rawBody).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedHash));
}

// ── Transfers / Payouts ──────────────────────────────────────────────────────

export async function createTransferRecipient(params: {
  bankCode: string;
  accountNumber: string;
  accountName: string;
}) {
  return paystackFetch<{ recipient_code: string; id: number }>(
    'https://api.paystack.co/transferrecipient',
    {
      method: 'POST',
      headers: getHeaders({ 'X-Idempotency-Key': generateIdempotencyKey() }),
      body: JSON.stringify({
        type: 'nuban',
        name: params.accountName,
        account_number: params.accountNumber,
        bank_code: params.bankCode,
        currency: 'NGN',
      }),
    }
  );
}

export async function listTransferRecipients(params?: { page?: number }) {
  const query = params?.page ? `?page=${params.page}` : '';
  return paystackFetch<{ recipient_code: string; name: string; active: boolean }[]>(
    `https://api.paystack.co/transferrecipient${query}`,
    { headers: getHeaders() }
  );
}

export async function initiatePaystackTransfer(params: {
  amountKobo: number;
  recipientCode: string;
  reason: string;
  reference: string;
}) {
  return paystackFetch<{ id: number; status: string; reference: string; recipient_code: string }>(
    'https://api.paystack.co/transfer',
    {
      method: 'POST',
      headers: getHeaders({ 'X-Idempotency-Key': generateIdempotencyKey() }),
      body: JSON.stringify({
        source: 'balance',
        amount: params.amountKobo,
        recipient: params.recipientCode,
        reason: params.reason,
        reference: params.reference,
      }),
    }
  );
}

export async function listTransfers(params?: { page?: number; status?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.status) query.set('status', params.status);
  const qs = query.toString();
  return paystackFetch<{ id: number; status: string; reference: string; amount: number; createdAt: string }[]>(
    `https://api.paystack.co/transfer${qs ? `?${qs}` : ''}`,
    { headers: getHeaders() }
  );
}

export async function getTransfer(idOrCode: string) {
  return paystackFetch<{ id: number; status: string; reference: string; amount: number; reason: string; createdAt: string }>(
    `https://api.paystack.co/transfer/${idOrCode}`,
    { headers: getHeaders() }
  );
}

export async function retryTransfer(code: string) {
  return paystackFetch<{ status: string; reference: string }>(
    `https://api.paystack.co/transfer/retry/${code}`,
    { method: 'POST', headers: getHeaders({ 'X-Idempotency-Key': generateIdempotencyKey() }) }
  );
}

export async function initiateBulkTransfer(params: {
  title: string;
  currency?: string;
  transfers: { amount: number; recipient: string; reference: string; reason: string }[];
}) {
  return paystackFetch<{ id: number; status: string }>(
    'https://api.paystack.co/transfer/bulk',
    {
      method: 'POST',
      headers: getHeaders({ 'X-Idempotency-Key': generateIdempotencyKey() }),
      body: JSON.stringify({
        currency: params.currency || 'NGN',
        source: 'balance',
        transfers: params.transfers,
      }),
    }
  );
}

// ── Banks ────────────────────────────────────────────────────────────────────

export async function getBanks(country?: string) {
  return paystackFetch<{ id: number; code: string; name: string }[]>(
    `https://api.paystack.co/bank?currency=NGN${country ? `&country=${country}` : ''}`,
    { headers: getHeaders() }
  );
}

export async function verifyBankAccount(accountNumber: string, bankCode: string) {
  return paystackFetch<{ account_number: string; account_name: string; bank_id: number }>(
    `https://api.paystack.co/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,
    { headers: getHeaders() }
  );
}

// ── Identity Verification ────────────────────────────────────────────────────

export async function verifyBvn(bvn: string) {
  return paystackFetch<{
    bvn: string;
    first_name: string;
    last_name: string;
    phone_number: string | null;
    date_of_birth: string | null;
  }>(`https://api.paystack.co/bank/resolve_bvn/${bvn}`, { headers: getHeaders() });
}

export async function resolveCardBin(bin: string) {
  return paystackFetch<{
    bin: string;
    brand: string;
    card_type: string;
    issuing_bank: string;
    country_code: string;
  }>(`https://api.paystack.co/decision/bin/${bin}`, { headers: getHeaders() });
}

// ── Transactions ─────────────────────────────────────────────────────────────

export async function verifyTransaction(reference: string) {
  return paystackFetch<{
    status: string;
    amount: number;
    currency: string;
    reference: string;
    channel?: string;
    customer?: { email: string; name: string };
    paid_at?: string;
    fees?: number;
  }>(`https://api.paystack.co/transaction/verify/${reference}`, {
    headers: getHeaders(),
  });
}

export async function verifyTransactionByReference(txRef: string) {
  return verifyTransaction(txRef);
}

export async function listTransactions(params?: {
  page?: number;
  status?: string;
  from?: string;
  to?: string;
}) {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.status) query.set('status', params.status);
  if (params?.from) query.set('from', params.from);
  if (params?.to) query.set('to', params.to);
  const qs = query.toString();
  return paystackFetch<{
    id: number;
    reference: string;
    amount: number;
    currency: string;
    status: string;
    created_at: string;
  }[]>(`https://api.paystack.co/transaction${qs ? `?${qs}` : ''}`, {
    headers: getHeaders(),
  });
}

export async function resendTransactionWebhook(transactionId: number) {
  return paystackFetch<{ resent: boolean }>(
    `https://api.paystack.co/transaction/${transactionId}/request_reauthorization`,
    { method: 'POST', headers: getHeaders() }
  );
}

// ── Refunds ──────────────────────────────────────────────────────────────────

export async function createRefund(params: {
  transaction: string;
  amount?: number;
  merchant_note?: string;
}) {
  return paystackFetch<{
    id: number;
    status: string;
    amount: number;
    created_at: string;
  }>('https://api.paystack.co/refund', {
    method: 'POST',
    headers: getHeaders({ 'X-Idempotency-Key': generateIdempotencyKey() }),
    body: JSON.stringify(params),
  });
}

export async function listRefunds(params?: { page?: number }) {
  const query = params?.page ? `?page=${params.page}` : '';
  return paystackFetch<{
    id: number;
    transaction: { id: number };
    amount: number;
    status: string;
    created_at: string;
  }[]>(`https://api.paystack.co/refund${query}`, { headers: getHeaders() });
}

export async function getRefund(id: number) {
  return paystackFetch<{
    id: number;
    transaction: { id: number };
    amount: number;
    status: string;
    created_at: string;
  }>(`https://api.paystack.co/refund/${id}`, { headers: getHeaders() });
}

// ── Subaccounts ──────────────────────────────────────────────────────────────

export async function createSubaccount(params: {
  business_name: string;
  settlement_bank: string;
  account_number: string;
  percentage_charge: number;
}) {
  return paystackFetch<{ id: number; subaccount_code: string }>(
    'https://api.paystack.co/subaccount',
    {
      method: 'POST',
      headers: getHeaders({ 'X-Idempotency-Key': generateIdempotencyKey() }),
      body: JSON.stringify(params),
    }
  );
}

export async function listSubaccounts(params?: { page?: number }) {
  const query = params?.page ? `?page=${params.page}` : '';
  return paystackFetch<{
    id: number;
    subaccount_code: string;
    business_name: string;
    settlement_bank: string;
    account_number: string;
    percentage_charge: number;
  }[]>(`https://api.paystack.co/subaccount${query}`, { headers: getHeaders() });
}

export async function getSubaccount(code: string) {
  return paystackFetch<{
    id: number;
    subaccount_code: string;
    business_name: string;
    settlement_bank: string;
    account_number: string;
    percentage_charge: number;
  }>(`https://api.paystack.co/subaccount/${code}`, { headers: getHeaders() });
}

export async function updateSubaccount(code: string, params: {
  business_name?: string;
  settlement_bank?: string;
  account_number?: string;
  percentage_charge?: number;
}) {
  const body: Record<string, unknown> = {};
  if (params.business_name) body.business_name = params.business_name;
  if (params.settlement_bank) body.settlement_bank = params.settlement_bank;
  if (params.account_number) body.account_number = params.account_number;
  if (params.percentage_charge !== undefined) body.percentage_charge = params.percentage_charge;

  return paystackFetch<{ id: number; subaccount_code: string }>(
    `https://api.paystack.co/subaccount/${code}`,
    {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body),
    }
  );
}

export async function deleteSubaccount(code: string) {
  return paystackFetch<{ deleted: boolean }>(
    `https://api.paystack.co/subaccount/${code}`,
    { method: 'DELETE', headers: getHeaders() }
  );
}

// ── Payment Plans ────────────────────────────────────────────────────────────

export async function createPaymentPlan(params: {
  name: string;
  amount: number;
  interval: 'daily' | 'weekly' | 'monthly' | 'yearly';
  description?: string;
}) {
  return paystackFetch<{ id: number; plan_code: string; name: string }>(
    'https://api.paystack.co/plan',
    {
      method: 'POST',
      headers: getHeaders({ 'X-Idempotency-Key': generateIdempotencyKey() }),
      body: JSON.stringify(params),
    }
  );
}

export async function listPaymentPlans() {
  return paystackFetch<{
    id: number;
    name: string;
    amount: number;
    interval: string;
    status: string;
  }[]>('https://api.paystack.co/plan', { headers: getHeaders() });
}

// ── Customers ────────────────────────────────────────────────────────────────

export async function createCustomer(params: {
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
}) {
  return paystackFetch<{ id: number; customer_code: string; email: string }>(
    'https://api.paystack.co/customer',
    {
      method: 'POST',
      headers: getHeaders({ 'X-Idempotency-Key': generateIdempotencyKey() }),
      body: JSON.stringify(params),
    }
  );
}

export async function getCustomer(code: string) {
  return paystackFetch<{
    id: number;
    customer_code: string;
    email: string;
    first_name: string;
    last_name: string;
  }>(`https://api.paystack.co/customer/${code}`, { headers: getHeaders() });
}

export async function listCustomers(params?: { page?: number }) {
  const query = params?.page ? `?page=${params.page}` : '';
  return paystackFetch<{
    id: number;
    email: string;
    first_name: string;
    last_name: string;
  }[]>(`https://api.paystack.co/customer${query}`, { headers: getHeaders() });
}

// ── Chargebacks ──────────────────────────────────────────────────────────────

export async function listChargebacks(params?: { page?: number }) {
  const query = params?.page ? `?page=${params.page}` : '';
  return paystackFetch<{
    id: number;
    transaction: { id: number; reference: string };
    amount: number;
    status: string;
    reason: string;
    created_at: string;
  }[]>(`https://api.paystack.co/chargeback${query}`, { headers: getHeaders() });
}

export async function getChargeback(id: number) {
  return paystackFetch<{
    id: number;
    transaction: { id: number; reference: string };
    amount: number;
    status: string;
    reason: string;
    created_at: string;
  }>(`https://api.paystack.co/chargeback/${id}`, { headers: getHeaders() });
}

// ── Settlements ──────────────────────────────────────────────────────────────

export async function listSettlements(params?: { page?: number; from?: string; to?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.from) query.set('from', params.from);
  if (params?.to) query.set('to', params.to);
  const qs = query.toString();
  return paystackFetch<{
    id: number;
    settlement_account: string;
    net_amount: number;
    status: string;
    created_at: string;
  }[]>(`https://api.paystack.co/settlement${qs ? `?${qs}` : ''}`, {
    headers: getHeaders(),
  });
}

// ── Dedicated Virtual Accounts ───────────────────────────────────────────────

export async function createDedicatedAccount(params: {
  email: string;
  bvn?: string;
  phone?: string;
  preferred_bank?: string;
}) {
  return paystackFetch<{
    id: number;
    account_number: string;
    bank_name: string;
    account_name: string;
  }>('https://api.paystack.co/dedicated_account/assign', {
    method: 'POST',
    headers: getHeaders({ 'X-Idempotency-Key': generateIdempotencyKey() }),
    body: JSON.stringify({
      email: params.email,
      bvn: params.bvn,
      phone: params.phone,
      preferred_bank: params.preferred_bank,
    }),
  });
}

export async function listDedicatedAccounts() {
  return paystackFetch<{
    id: number;
    account_number: string;
    bank_name: string;
    account_name: string;
    status: string;
  }[]>('https://api.paystack.co/dedicated_account', { headers: getHeaders() });
}

// ── Miscellaneous ──

export async function resendTransactionOtp(transactionId: number) {
  return paystackFetch<{ resent: boolean }>(
    `https://api.paystack.co/transaction/${transactionId}/resend_otp`,
    { method: 'POST', headers: getHeaders() }
  );
}
