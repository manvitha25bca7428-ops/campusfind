/**
 * Salted SHA-256 helper for local demo authentication.
 * Note: Client-side hashing is strictly for demo hygiene (avoiding plaintext in localStorage).
 * In production, replace with server-side auth (e.g. Supabase Auth, Auth0, or campus SSO).
 */
const DEMO_SALT = 'campusfind_local_demo_v1';

export async function hashDemoPassword(password: string): Promise<string> {
  const input = `${DEMO_SALT}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback for restricted non-secure contexts
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}
