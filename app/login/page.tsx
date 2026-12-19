import { LoginForm } from './LoginForm';

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  provider_not_configured: 'Social login is not set up yet. Please use your email and password.',
  oauth_denied: 'You cancelled the sign-in. Try again or use your email and password.',
  oauth_state_mismatch: 'Sign-in failed. Please try again.',
  oauth_failed: 'Sign-in failed. Please try again.',
  unsupported_provider: 'Sign-in failed. Please try again.',
  oauth_missing_code: 'Sign-in failed. Please try again.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const oauthError = params.error
    ? OAUTH_ERROR_MESSAGES[params.error] || OAUTH_ERROR_MESSAGES.oauth_failed
    : null;

  return <LoginForm oauthError={oauthError} />;
}
