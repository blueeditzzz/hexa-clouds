import { getSupabase } from '@/lib/supabase';

/** Turn raw Supabase / network errors into clear user-facing messages. */
export function friendlyAuthError(error: unknown, fallback: string): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : String((error as { message?: string } | null)?.message || '');
  const msg = raw.toLowerCase();
  if (!msg) return fallback;
  if (msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('network request failed') || msg.includes('load failed'))
    return 'Network error. Check your internet connection and try again.';
  if (msg.includes('invalid login credentials')) return 'Email or password is not correct.';
  if (msg.includes('email not confirmed'))
    return 'Please verify your email address before signing in. Check your inbox for the verification link, or resend it below.';
  if (msg.includes('user already registered') || msg.includes('already been registered'))
    return 'An account with this email already exists. Sign in instead, or reset your password.';
  if (msg.includes('password should be at least')) return 'Password must be at least 8 characters.';
  if (msg.includes('should contain at least one character of each') || msg.includes('password is too weak'))
    return 'Use a stronger password with lowercase letters, uppercase letters, numbers and symbols.';
  if (msg.includes('unable to validate email') || msg.includes('invalid email') || msg.includes('email address is invalid'))
    return 'Enter a valid email address.';
  if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('only request this after'))
    return 'Too many attempts. Wait a minute and try again.';
  if (msg.includes('email link is invalid or has expired') || msg.includes('otp_expired') || msg.includes('expired'))
    return 'This link is invalid or has expired. Request a new one.';
  if (msg.includes('auth session missing') || msg.includes('session_not_found') || msg.includes('invalid refresh token'))
    return 'Your session has expired. Sign in again.';
  if (msg.includes('signups not allowed')) return 'New registrations are disabled for this project. Contact the site owner.';
  if (msg.includes('database error saving new user'))
    return 'Could not create your profile. If you are the site owner, apply the SQL migration from supabase/migrations first.';
  if (msg.includes('could not find the table') || msg.includes('schema cache') || msg.includes('does not exist'))
    return 'The database is not ready. Apply the SQL migration from supabase/migrations in your Supabase project.';
  if (msg.includes('row-level security') || msg.includes('permission denied') || msg.includes('violates'))
    return 'This action is not allowed for your account. Verify your email address first, or check the database policies.';
  return raw.length <= 200 ? raw : fallback;
}

/** Check username availability through the public RPC (never exposes the profiles table). */
export async function checkUsernameAvailable(username: string): Promise<{ taken?: boolean; error?: string }> {
  try {
    const { data, error } = await getSupabase().rpc('username_available', { name: username });
    if (error) return { error: friendlyAuthError(error, 'Could not check this username.') };
    return { taken: data === false };
  } catch (error) {
    return { error: friendlyAuthError(error, 'Could not check this username.') };
  }
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateNewPassword(password: string): string | null {
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (password.length > 200) return 'Password is too long.';
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return 'Password must include at least one letter and one number.';
  return null;
}
