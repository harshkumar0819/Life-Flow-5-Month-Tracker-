export const PRODUCTION_SITE_URL = 'https://life-flow-5-month-tracker.vercel.app/';

export interface AuthCallbackNotice {
  status: 'confirmed' | 'error';
  message: string;
  needsResend?: boolean;
}

function normalizeOriginUrl(raw: string): string | null {
  try {
    const parsed = new URL(raw.trim());
    const isLocal =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (parsed.protocol === 'https:' || (parsed.protocol === 'http:' && isLocal)) {
      return `${parsed.origin}/`;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Computes the safe Supabase email confirmation redirect URL.
 * - Uses VITE_SITE_URL if explicitly configured to a valid origin.
 * - Uses window.location.origin in browser (works on localhost dev & Vercel prod).
 * - Never hardcodes localhost:3000 for production.
 */
export function getAuthRedirectUrl(
  envSiteUrl?: string,
  browserOrigin?: string
): string {
  const fromEnv =
    envSiteUrl ??
    ((typeof import.meta !== 'undefined' &&
      (import.meta as unknown as { env?: Record<string, string | undefined> }).env
        ?.VITE_SITE_URL) ||
      '');

  if (fromEnv) {
    const normalizedEnv = normalizeOriginUrl(fromEnv);
    if (normalizedEnv) return normalizedEnv;
  }

  const origin =
    browserOrigin ??
    (typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '');

  if (origin) {
    const normalizedOrigin = normalizeOriginUrl(origin);
    if (normalizedOrigin) return normalizedOrigin;
  }

  return PRODUCTION_SITE_URL;
}

/**
 * Parses Supabase email-confirmation / auth redirect query or hash parameters
 * into a calm, beginner-friendly English notice.
 */
export function parseAuthCallbackStatus(
  search = '',
  hash = ''
): AuthCallbackNotice | null {
  const cleanSearch = search.startsWith('?') ? search.slice(1) : search;
  const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;
  const qp = new URLSearchParams(cleanSearch);
  const hp = new URLSearchParams(cleanHash);

  const errorCode = hp.get('error_code') || qp.get('error_code') || '';
  const error = hp.get('error') || qp.get('error') || '';
  const errorDesc = hp.get('error_description') || qp.get('error_description') || '';

  if (error || errorCode || errorDesc) {
    const combined = `${errorCode} ${error} ${errorDesc}`.toLowerCase();
    if (combined.includes('expired') || combined.includes('otp_expired')) {
      return {
        status: 'error',
        needsResend: true,
        message:
          'That email confirmation link has expired. Enter your email under Sync & Backup and tap "Resend confirmation email" for a fresh link.',
      };
    }
    if (combined.includes('invalid') || combined.includes('token') || combined.includes('access_denied')) {
      return {
        status: 'error',
        needsResend: true,
        message:
          'That confirmation link is invalid or was already used. Try signing in directly, or request a fresh confirmation email under Sync & Backup.',
      };
    }
    return {
      status: 'error',
      needsResend: true,
      message: errorDesc
        ? `Could not confirm your email: ${errorDesc.replace(/\+/g, ' ')}`
        : 'Could not confirm your email link. Please try signing in or resend the confirmation email.',
    };
  }

  const type = hp.get('type') || qp.get('type') || '';
  const hasTokenOrCode =
    Boolean(hp.get('access_token')) || Boolean(qp.get('code'));

  if (
    type === 'signup' ||
    type === 'email' ||
    type === 'magiclink' ||
    type === 'recovery' ||
    (hasTokenOrCode && !error)
  ) {
    if (type === 'recovery') {
      return {
        status: 'confirmed',
        message:
          'Verification link accepted. You can continue to your diary or update your account under Sync & Backup.',
      };
    }
    return {
      status: 'confirmed',
      message:
        'Your email is confirmed! You can continue to your diary or sign in under Sync & Backup.',
    };
  }

  return null;
}

/**
 * Translates common Supabase auth errors into clear, beginner-friendly English.
 */
export function formatAuthErrorMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Double-check both and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Your email is not confirmed yet. Open the confirmation link in your inbox, or tap "Resend confirmation email" below.';
  }
  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return 'An account with this email already exists. Switch to "Sign in" instead.';
  }
  if (lower.includes('password should be at least') || lower.includes('weak')) {
    return 'Password is too weak. Please use at least 6 characters (longer is safer).';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts in a short time. Please wait a minute and try again.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch') || lower.includes('load failed')) {
    return 'Network error — could not reach Supabase. Check your internet connection and try again.';
  }
  if (lower.includes('invalid email')) {
    return 'Please enter a valid email address.';
  }
  return rawMessage || 'Authentication failed. Please try again.';
}
