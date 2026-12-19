import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { UserRepo, SessionRepo, OAuthAccountRepo } from '@/lib/repositories';
import { createSessionToken, createSessionExpiry } from '@/lib/auth';
import { isOAuthProvider, getOAuthProfile } from '@/lib/oauth';
import { logger } from '@/lib/logger';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params;
  const url = new URL(request.url);
  const error = url.searchParams.get('error');
  const state = url.searchParams.get('state');
  const code = url.searchParams.get('code');

  const cookieStore = await cookies();
  const expectedState = cookieStore.get('oauth_state')?.value;
  const expectedProvider = cookieStore.get('oauth_provider')?.value;

  function clearOauthCookies() {
    cookieStore.delete('oauth_state');
    cookieStore.delete('oauth_provider');
  }

  function loginErrorUrl(codeName: string): NextResponse {
    clearOauthCookies();
    return NextResponse.redirect(new URL(`/login?error=${codeName}`, url.origin));
  }

  if (!isOAuthProvider(provider) || provider !== expectedProvider) {
    return loginErrorUrl('oauth_failed');
  }

  if (error) {
    return loginErrorUrl('oauth_denied');
  }

  if (!state || !expectedState || state !== expectedState) {
    return loginErrorUrl('oauth_state_mismatch');
  }

  if (!code) {
    return loginErrorUrl('oauth_missing_code');
  }

  try {
    const profile = await getOAuthProfile(provider, code);

    const existingAccount = await OAuthAccountRepo.findUnique(
      provider,
      profile.providerAccountId
    );

    let user;
    if (existingAccount) {
      user = existingAccount.user;
      if (user.email === null && profile.email) {
        user = await UserRepo.update(user.id, {
          email: profile.email,
          emailVerified: true,
          emailVerifiedAt: new Date(),
        });
      }
    } else {
      const existingByEmail = profile.email
        ? await UserRepo.findByEmail(profile.email)
        : null;

      if (existingByEmail) {
        user = existingByEmail;
      } else {
        user = await UserRepo.create({
          name: profile.name,
          email: profile.email,
          businessName: profile.name,
          passwordHash: null,
          onboardingCompleted: false,
          emailVerified: Boolean(profile.email),
          emailVerifiedAt: profile.email ? new Date() : null,
        });
      }

      await OAuthAccountRepo.create({
        userId: user.id,
        provider,
        providerAccountId: profile.providerAccountId,
        providerEmail: profile.email,
        providerUsername: profile.username,
      });
    }

    const sessionToken = createSessionToken();
    const expiresAt = createSessionExpiry();
    await SessionRepo.create(user.id, sessionToken, expiresAt);
    cookieStore.set('session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: expiresAt,
    });

    clearOauthCookies();

    const target = user.email ? '/dashboard' : '/complete-profile';
    return NextResponse.redirect(new URL(target, url.origin));
  } catch (err) {
    logger.error('OAuth callback error', { provider, error: err });
    return loginErrorUrl('oauth_failed');
  }
}
