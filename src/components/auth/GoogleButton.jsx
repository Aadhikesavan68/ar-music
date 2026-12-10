import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAuthErrorMessage } from '../../lib/auth';
import { AuthAlert } from './AuthShell';

export function GoogleButton() {
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle();
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {error && <AuthAlert>{error}</AuthAlert>}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="flex w-full items-center justify-center gap-3 rounded-full border border-[#e9dfe4] bg-white px-5 py-3 text-sm font-semibold text-[#514751] transition hover:border-[#d8c6ce] hover:bg-[#fffafa] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:cursor-wait disabled:opacity-60"
      >
        {loading ? (
          <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-[#d7c9d1] border-t-[#c47a92]" />
        ) : (
          <svg aria-hidden="true" viewBox="0 0 48 48" className="h-4 w-4">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 5)" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94a11.05 11.05 0 0 1-4.8 7.24l7.74 6C44.4 38.05 46.98 31.95 46.98 24.55Z" />
            <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.98 23.98 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 5)" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.74-6c-2.15 1.45-4.9 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(0 -5)" />
          </svg>
        )}
        Continue with Google
      </button>
    </div>
  );
}
