import crypto from 'crypto';
import { z } from 'zod';

export type OAuthProvider = 'google' | 'facebook' | 'instagram';

export const OAUTH_PROVIDERS = ['google', 'facebook', 'instagram'] as const;

type ProviderConfig = {
  authUrl: string;
  tokenUrl: string;
  scope: string;
  extraAuthParams?: Record<string, string>;
};

const PROVIDER_CONFIGS: Record<OAuthProvider, ProviderConfig> = {
  google: {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
  },
  facebook: {
    authUrl: 'https://www.facebook.com/v21.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v21.0/oauth/access_token',
    scope: 'email,public_profile',
    extraAuthParams: { response_type: 'code' },
  },
  instagram: {
    authUrl: 'https://api.instagram.com/oauth/authorize',
    tokenUrl: 'https://api.instagram.com/oauth/access_token',
    scope: 'user_profile,user_media',
    extraAuthParams: { response_type: 'code' },
  },
};

export type OAuthProfile = {
  providerAccountId: string;
  name: string;
  email: string | null;
  username: string | null;
};

export function isOAuthProvider(value: string): value is OAuthProvider {
  return (OAUTH_PROVIDERS as readonly string[]).includes(value);
}

function clientIdFor(provider: OAuthProvider): string {
  return process.env[`${provider.toUpperCase()}_CLIENT_ID`] || '';
}

function clientSecretFor(provider: OAuthProvider): string {
  return process.env[`${provider.toUpperCase()}_CLIENT_SECRET`] || '';
}

export function isProviderConfigured(provider: OAuthProvider): boolean {
  return Boolean(clientIdFor(provider) && clientSecretFor(provider));
}

export function redirectUriFor(provider: OAuthProvider): string {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  return `${base}/api/auth/oauth/callback/${provider}`;
}

export function generateOAuthState(): string {
  return crypto.randomBytes(32).toString('base64url');
}

export function buildAuthUrl(provider: OAuthProvider, state: string): string {
  const config = PROVIDER_CONFIGS[provider];
  const params = new URLSearchParams({
    client_id: clientIdFor(provider),
    redirect_uri: redirectUriFor(provider),
    state,
    scope: config.scope,
    ...config.extraAuthParams,
  });
  return `${config.authUrl}?${params.toString()}`;
}

async function exchangeCode(provider: OAuthProvider, code: string): Promise<string> {
  const config = PROVIDER_CONFIGS[provider];
  const params = new URLSearchParams({
    client_id: clientIdFor(provider),
    client_secret: clientSecretFor(provider),
    redirect_uri: redirectUriFor(provider),
    code,
    grant_type: 'authorization_code',
  });

  const res = await fetch(config.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const data = await res.json();

  if (!res.ok || !data.access_token) {
    throw new Error(`OAuth token exchange failed (${res.status})`);
  }
  return data.access_token as string;
}

async function fetchProviderProfile(
  provider: OAuthProvider,
  accessToken: string
): Promise<OAuthProfile> {
  if (provider === 'google') {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) throw new Error('Failed to fetch Google profile');
    const parsed = z
      .object({
        sub: z.string(),
        name: z.string().optional(),
        email: z.string().email().optional().nullable(),
      })
      .safeParse(await res.json());
    if (!parsed.success) throw new Error('Invalid Google profile response');
    const { sub, name, email } = parsed.data;
    return {
      providerAccountId: sub,
      name: name || email?.split('@')[0] || 'SellSnap user',
      email: email || null,
      username: null,
    };
  }

  if (provider === 'facebook') {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/me?fields=id,name,email&access_token=${encodeURIComponent(accessToken)}`
    );
    if (!res.ok) throw new Error('Failed to fetch Facebook profile');
    const parsed = z
      .object({
        id: z.string(),
        name: z.string().optional(),
        email: z.string().email().optional().nullable(),
      })
      .safeParse(await res.json());
    if (!parsed.success) throw new Error('Invalid Facebook profile response');
    const { id, name, email } = parsed.data;
    return {
      providerAccountId: id,
      name: name || email?.split('@')[0] || 'SellSnap user',
      email: email || null,
      username: null,
    };
  }

  const res = await fetch(
    `https://graph.instagram.com/me?fields=id,username&access_token=${encodeURIComponent(accessToken)}`
  );
  if (!res.ok) throw new Error('Failed to fetch Instagram profile');
  const parsed = z
    .object({
      id: z.string(),
      username: z.string().optional(),
    })
    .safeParse(await res.json());
  if (!parsed.success) throw new Error('Invalid Instagram profile response');
  const { id, username } = parsed.data;
  return {
    providerAccountId: id,
    name: username || 'SellSnap user',
    email: null,
    username: username || null,
  };
}

export async function getOAuthProfile(provider: OAuthProvider, code: string): Promise<OAuthProfile> {
  const accessToken = await exchangeCode(provider, code);
  return fetchProviderProfile(provider, accessToken);
}
