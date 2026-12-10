import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAuthErrorMessage, validateEmail } from '../../lib/auth';
import { AuthAlert, AuthShell, AuthSubmitButton, AuthTextField } from './AuthShell';

export function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const { resendVerification } = useAuth();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [fieldError, setFieldError] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleResend = async (event) => {
    event.preventDefault();
    const validationError = validateEmail(email);
    setFieldError(validationError);
    setError('');
    setSent(false);
    if (validationError) return;

    setSubmitting(true);
    try {
      await resendVerification(email);
      setSent(true);
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="One quick check"
      title="Check your inbox"
      description="Please verify your email address to finish setting up your AR Music account."
    >
      <div className="space-y-5">
        <div className="flex items-start gap-4 rounded-2xl border border-[#f0e2e8] bg-[#fff8f8] p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#f3c5ce] to-[#cbbef0] text-white">
            <MailCheck className="h-5 w-5" />
          </span>
          <p className="pt-0.5 text-sm leading-6 text-[#817380]">
            {email ? <>We sent a confirmation link to <strong className="break-all text-[#564955]">{email}</strong>.</> : 'Open the confirmation link in the email we sent you.'}
            {' '}If it’s not there, check your spam folder.
          </p>
        </div>
        {error && <AuthAlert>{error}</AuthAlert>}
        {sent && <AuthAlert tone="success">If that account is eligible, a new verification email has been sent.</AuthAlert>}
        <form onSubmit={handleResend} noValidate className="space-y-4">
          <AuthTextField
            id="verify-email"
            label="Email address"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            error={fieldError}
          />
          <AuthSubmitButton loading={submitting}>Resend verification email</AuthSubmitButton>
        </form>
        <p className="text-center text-sm text-[#958895]">
          Already verified? <Link to="/login" className="font-bold text-[#bd718b] hover:text-[#a85872]">Sign in</Link>
        </p>
      </div>
    </AuthShell>
  );
}
