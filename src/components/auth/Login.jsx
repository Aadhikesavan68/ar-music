import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAuthErrorMessage, validateEmail } from '../../lib/auth';
import { AuthAlert, AuthShell, AuthSubmitButton, AuthTextField } from './AuthShell';
import { GoogleButton } from './GoogleButton';
import { PasswordField } from './PasswordField';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const notice = location.state?.message || '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = {};
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    if (!password) errors.password = 'Enter your password.';
    setFieldErrors(errors);
    setError('');
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    try {
      await login({ email, password });
      const requestedPath = location.state?.from?.pathname;
      const destination = requestedPath?.startsWith('/') && requestedPath !== '/login'
        ? requestedPath
        : '/';
      navigate(destination, { replace: true });
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Come on in"
      description="Sign in to pick up right where the music left you."
    >
      <div className="space-y-4">
        {notice && <AuthAlert tone="success">{notice}</AuthAlert>}
        {error && <AuthAlert>{error}</AuthAlert>}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <AuthTextField
            id="login-email"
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
              id="login-password"
              label="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              error={fieldErrors.password}
            />
            <div className="mt-2 text-right">
              <Link to="/forgot-password" className="text-xs font-bold text-[#bd718b] hover:text-[#a85872]">Forgot password?</Link>
            </div>
          </div>
          <AuthSubmitButton loading={submitting}>Sign in</AuthSubmitButton>
        </form>
      </div>

      <div className="my-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.12em] text-[#b2a5af]">
        <span className="h-px flex-1 bg-[#eee5e8]" />or<span className="h-px flex-1 bg-[#eee5e8]" />
      </div>
      <GoogleButton />
      <p className="mt-7 text-center text-sm text-[#958895]">
        New to AR Music? <Link to="/signup" className="font-bold text-[#bd718b] hover:text-[#a85872]">Create an account</Link>
      </p>
    </AuthShell>
  );
}
