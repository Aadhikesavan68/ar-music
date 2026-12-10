import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  getAuthErrorMessage,
  getPasswordStrength,
  validateEmail,
  validatePassword,
} from '../../lib/auth';
import { AuthAlert, AuthShell, AuthSubmitButton, AuthTextField } from './AuthShell';
import { GoogleButton } from './GoogleButton';
import { PasswordField } from './PasswordField';

export function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const strength = getPasswordStrength(password);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!fullName.trim()) errors.fullName = 'Enter your name.';
    else if (fullName.trim().length > 80) errors.fullName = 'Your name must be 80 characters or fewer.';
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    const passwordError = validatePassword(password);
    if (passwordError) errors.password = passwordError;
    if (!confirmPassword) errors.confirmPassword = 'Confirm your password.';
    else if (password !== confirmPassword) errors.confirmPassword = 'The passwords do not match.';

    setFieldErrors(errors);
    setError('');
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    try {
      const { session } = await signup({ fullName, email, password });
      if (session) {
        navigate('/', { replace: true });
      } else {
        navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`, { replace: true });
      }
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="A little more you"
      title="Create your account"
      description="Save your place, your playlists, and the songs you love."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthAlert>{error}</AuthAlert>
        <AuthTextField
          id="signup-name"
          label="Full name"
          type="text"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          autoComplete="name"
          maxLength={80}
          placeholder="Your name"
          error={fieldErrors.fullName}
        />
        <AuthTextField
          id="signup-email"
          label="Email address"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          error={fieldErrors.email}
        />
        <div>
          <PasswordField
            id="signup-password"
            label="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            error={fieldErrors.password}
          />
          <div className="mt-2" aria-live="polite">
            <div className="flex gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3].map((step) => (
                <span
                  key={step}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    strength.score > step
                      ? strength.score >= 3 ? 'bg-[#9bc6a9]' : 'bg-[#e6bd83]'
                      : 'bg-[#eee6e8]'
                  }`}
                />
              ))}
            </div>
            <p className="mt-1 text-[11px] text-[#9b8d97]">
              Password strength: <span className="font-semibold text-[#786a76]">{strength.label}</span>
            </p>
          </div>
        </div>
        <PasswordField
          id="signup-confirm-password"
          label="Confirm password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
        />
        <AuthSubmitButton loading={submitting}>Create account</AuthSubmitButton>
      </form>

      <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.12em] text-[#b2a5af]">
        <span className="h-px flex-1 bg-[#eee5e8]" />or<span className="h-px flex-1 bg-[#eee5e8]" />
      </div>
      <GoogleButton />
      <p className="mt-7 text-center text-sm text-[#958895]">
        Already have an account? <Link to="/login" className="font-bold text-[#bd718b] hover:text-[#a85872]">Sign in</Link>
      </p>
    </AuthShell>
  );
}
