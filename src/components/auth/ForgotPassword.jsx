import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAuthErrorMessage, validateEmail } from '../../lib/auth';
import { AuthAlert, AuthShell, AuthSubmitButton, AuthTextField } from './AuthShell';

export function ForgotPassword() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validateEmail(email);
    setFieldError(validationError);
    setError('');
    setSent(false);
    if (validationError) return;

    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="A fresh start"
      title="Reset your password"
      description="Enter the email address on your account and we’ll send a secure reset link."
    >
      <div className="space-y-4">
        <AuthAlert>{error}</AuthAlert>
        {sent && (
          <AuthAlert tone="success">
            If an account exists for that address, a password reset email is on its way. Check your inbox and spam folder.
          </AuthAlert>
        )}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <AuthTextField
            id="reset-email"
            label="Email address"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            error={fieldError}
          />
          <AuthSubmitButton loading={submitting}>Send reset link</AuthSubmitButton>
        </form>
        <p className="text-center text-sm text-[#958895]">
          Remembered it? <Link to="/login" className="font-bold text-[#bd718b] hover:text-[#a85872]">Back to sign in</Link>
        </p>
      </div>
    </AuthShell>
  );
}
