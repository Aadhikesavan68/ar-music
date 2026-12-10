import { useLocation, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAuthErrorMessage } from '../../lib/auth';
import { AuthAlert, AuthLoadingScreen, AuthShell } from './AuthShell';

export function AuthCallback() {
  const { loading, session } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen label="Finishing your secure sign-in…" />;
  }

  if (session) return <Navigate to="/" replace />;

  const query = new URLSearchParams(location.search);
  const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
  const providerError =
    query.get('error_description') ||
    query.get('error') ||
    hash.get('error_description') ||
    hash.get('error');

  return (
    <AuthShell
      eyebrow="AR Music"
      title={providerError ? 'We couldn’t complete that link' : 'Continue to AR Music'}
      description={providerError
        ? 'The sign-in or confirmation link may have expired. Return to AR Music and try again.'
        : 'If you followed a valid verification link, your email is confirmed. Sign in to continue, or request a new verification email if needed.'}
    >
      {providerError && <AuthAlert>{getAuthErrorMessage({ message: providerError })}</AuthAlert>}
      <Link to="/login" replace className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#df8194] to-[#a99be9] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5">
        Continue to sign in
      </Link>
      {providerError && (
        <p className="mt-5 text-center text-sm text-[#958895]">
          Need a new confirmation email? <Link to="/verify-email" className="font-bold text-[#bd718b] hover:text-[#a85872]">Resend it</Link>
        </p>
      )}
    </AuthShell>
  );
}
