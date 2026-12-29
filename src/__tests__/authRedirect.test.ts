import { describe, expect, it } from 'vitest';
import {
  formatAuthErrorMessage,
  getAuthRedirectUrl,
  parseAuthCallbackStatus,
  PRODUCTION_SITE_URL,
} from '../lib/authRedirect';

describe('Supabase Auth Redirect & Error Handling', () => {
  it('uses explicit VITE_SITE_URL when valid, otherwise browser origin, otherwise production URL', () => {
    expect(getAuthRedirectUrl('https://life-flow-5-month-tracker.vercel.app', 'http://localhost:5173')).toBe(
      PRODUCTION_SITE_URL
    );
    expect(getAuthRedirectUrl('', 'https://life-flow-5-month-tracker.vercel.app')).toBe(
      PRODUCTION_SITE_URL
    );
    expect(getAuthRedirectUrl('', 'http://localhost:5173')).toBe('http://localhost:5173/');
    expect(getAuthRedirectUrl('', 'http://127.0.0.1:5173')).toBe('http://127.0.0.1:5173/');
    expect(getAuthRedirectUrl('', '')).toBe(PRODUCTION_SITE_URL);
    expect(getAuthRedirectUrl('http://evil.example.com', 'https://life-flow-5-month-tracker.vercel.app')).toBe(
      PRODUCTION_SITE_URL
    );
  });

  it('never hardcodes localhost:3000 as the fallback production redirect', () => {
    expect(PRODUCTION_SITE_URL).toBe('https://life-flow-5-month-tracker.vercel.app/');
    expect(getAuthRedirectUrl('', '')).not.toContain('localhost');
    expect(getAuthRedirectUrl('', '')).not.toContain('3000');
  });

  it('parses confirmation success, expired link, and invalid token URL callbacks', () => {
    expect(parseAuthCallbackStatus('', '')).toBeNull();

    const ok = parseAuthCallbackStatus('', '#access_token=abc&type=signup');
    expect(ok?.status).toBe('confirmed');

    const okCode = parseAuthCallbackStatus('?code=pkce123', '');
    expect(okCode?.status).toBe('confirmed');

    const expired = parseAuthCallbackStatus(
      '',
      '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'
    );
    expect(expired?.status).toBe('error');
    expect(expired?.needsResend).toBe(true);
    expect(expired?.message.toLowerCase()).toContain('expired');

    const invalid = parseAuthCallbackStatus('?error=invalid_token', '');
    expect(invalid?.status).toBe('error');
    expect(invalid?.needsResend).toBe(true);
  });

  it('translates common Supabase auth errors into clear beginner-friendly English', () => {
    expect(formatAuthErrorMessage('Invalid login credentials')).toContain('Incorrect email or password');
    expect(formatAuthErrorMessage('Email not confirmed')).toContain('Resend confirmation email');
    expect(formatAuthErrorMessage('Password should be at least 6 characters')).toContain('at least 6 characters');
    expect(formatAuthErrorMessage('Failed to fetch')).toContain('Network error');
    expect(formatAuthErrorMessage('User already registered')).toContain('already exists');
  });
});
