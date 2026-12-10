import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAuthErrorMessage, validatePassword } from '../../lib/auth';
import { AuthAlert, AuthLoadingScreen, AuthShell, AuthSubmitButton } from './AuthShell';
import { PasswordField } from './PasswordField';

export function ResetPassword() {
  const { session, loading, logout, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <AuthLoadingScreen label="Checking your secure reset link…" />;
  }

  if (!session) {
    return (
      <AuthShell
        eyebrow="Reset link needed"
        title="This link is no longer active"
        description="Password reset links expire. Request a new one and we’ll get you back into your account."
      >
        <div className="space-y-4">
          <Link to="/forgot-password" className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#df8194] to-[#a99be9] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5">
            Request a new reset link
          </Link>
          <p className="text-center text-sm text-[#958895]">
            <Link to="/login" className="font-bold text-[#bd718b] hover:text-[#a85872]">Back to sign in</Link>
          </p>
        </div>
      </AuthShell>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = {};
    const passwordError = validatePassword(password);
    if (passwordError) errors.password = passwordError;
    if (!confirmPassword) errors.confirmPassword = 'Confirm your new password.';
    else if (password !== confirmPassword) errors.confirmPassword = 'The passwords do not match.';
    setFieldErrors(errors);
    setError('');
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    try {
      await updatePassword(password);
      await logout();
      navigate('/login', {
        replace: true,
        state: { message: 'Your password has been updated. Sign in with your new password.' },
      });
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Almost there"
      title="Choose a new password"
      description="Make it at least 8 characters and choose something you haven’t used here before."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && <AuthAlert>{error}</AuthAlert>}
        <PasswordField
          id="new-password"
          label="New password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          error={fieldErrors.password}
        />
        <PasswordField
          id="confirm-new-password"
          label="Confirm new password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
        />
        <AuthSubmitButton loading={submitting}>Update password</AuthSubmitButton>
      </form>
    </AuthShell>
  );
}
