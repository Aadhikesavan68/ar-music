import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getAuthErrorMessage,
  getPasswordStrength,
  validateEmail,
  validatePassword,
} from '../src/lib/auth.js';

describe('authentication form validation', () => {
  it('accepts a valid email and rejects missing or malformed addresses', () => {
    assert.equal(validateEmail(' person@example.com '), '');
    assert.equal(validateEmail(''), 'Enter your email address.');
    assert.equal(validateEmail('person@localhost'), 'Enter a valid email address.');
  });

  it('requires at least eight characters and reports password strength', () => {
    assert.equal(validatePassword('short'), 'Use at least 8 characters for your password.');
    assert.equal(validatePassword('longer-password'), '');
    assert.equal(getPasswordStrength('abc').label, 'Use at least 8 characters.');
    assert.equal(getPasswordStrength('Longer-Password1').score, 4);
  });

  it('maps common Supabase authentication errors to user-friendly messages', () => {
    assert.equal(
      getAuthErrorMessage({ message: 'Invalid login credentials' }),
      'That email and password combination was not recognized.'
    );
    assert.match(
      getAuthErrorMessage({ message: 'provider is not enabled' }),
      /Google sign-in is not enabled/
    );
    assert.equal(getAuthErrorMessage(null), 'Something went wrong. Please try again.');
  });
});
