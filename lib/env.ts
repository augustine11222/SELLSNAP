import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  PAYSTACK_PUBLIC_KEY: z.string().optional(),
  PAYSTACK_SECRET_KEY: z.string().optional(),
  PAYSTACK_WEBHOOK_SECRET: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  RESEND_API_KEY: z.string().optional(),
  PAYSTACK_WHITELIST_IPS: z.string().optional(),
});

let validated = false;

export function validateEnv() {
  if (validated) return;
  validated = true;

  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const missing = Object.entries(parsed.error.format())
      .filter(([key]) => key !== '_errors')
      .map(([key, value]) => `${key}: ${(value as { _errors: string[] })._errors.join(', ')}`)
      .join('\n');

    console.warn(`Environment validation warnings:\n${missing}`);
  }
}
