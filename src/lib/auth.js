export function getAuthRedirectUrl(path) {
  return new URL(path, window.location.origin).toString();
}

export function getAuthErrorMessage(error) {
  const message = error?.message || '';

  if (/invalid login credentials/i.test(message)) {
    return 'That email and password combination was not recognized.';
  }
  if (/email not confirmed/i.test(message)) {
    return 'Please verify your email address before signing in.';
  }
  if (/already registered|user exists/i.test(message)) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (/weak password|password should be/i.test(message)) {
    return 'Choose a stronger password and try again.';
  }
  if (/provider.*not enabled|unsupported provider/i.test(message)) {
    return 'Google sign-in is not enabled for this Supabase project yet.';
  }
  if (/network|fetch failed|failed to fetch/i.test(message)) {
    return 'Unable to reach the authentication service. Check your connection and try again.';
  }

  return message || 'Something went wrong. Please try again.';
}

export function validateEmail(email) {
  const normalizedEmail = email.trim();
  if (!normalizedEmail) return 'Enter your email address.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return 'Enter a valid email address.';
  }
  return '';
}

export function validatePassword(password) {
  if (password.length < 8) return 'Use at least 8 characters for your password.';
  return '';
}

export function getPasswordStrength(password) {
  if (!password) return { score: 0, label: 'Use at least 8 characters.' };

  const score = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;

  const labels = ['Needs work', 'Fair', 'Good', 'Strong'];
  return {
    score,
    label: password.length < 8 ? 'Use at least 8 characters.' : labels[Math.max(0, score - 1)],
  };
}
