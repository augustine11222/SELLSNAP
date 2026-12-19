import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  isOAuthProvider,
  isProviderConfigured,
  buildAuthUrl,
  generateOAuthState,
} from '@/lib/oauth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params;

  if (!isOAuthProvider(provider)) {
    return NextResponse.redirect(new URL('/login?error=unsupported_provider', request.url));
  }

  if (!isProviderConfigured(provider)) {
    return NextResponse.redirect(new URL('/login?error=provider_not_configured', request.url));
  }

  const state = generateOAuthState();
  const cookieStore = await cookies();
  cookieStore.set('oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600,
  });
  cookieStore.set('oauth_provider', provider, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 600,
  });

  return NextResponse.redirect(buildAuthUrl(provider, state));
}
