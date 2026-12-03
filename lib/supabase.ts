/* Accès à Supabase côté serveur (Node.js uniquement, jamais envoyé au navigateur).
   On utilise la clé publique : les règles de sécurité de la base (supabase.sql) s'appliquent toujours.
   Les actions admin passent le jeton de connexion de l'atelier, gardé dans un cookie httpOnly. */
import 'server-only';
import { cookies } from 'next/headers';

const URL = process.env.SUPABASE_URL ?? '';
const KEY = process.env.SUPABASE_ANON_KEY ?? '';

export const configured = () => Boolean(URL && KEY);

const AT = 'ad_at';
const RT = 'ad_rt';
const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

type Session = { access_token: string; refresh_token: string; expires_in: number };

async function saveSession(s: Session) {
  const jar = await cookies();
  jar.set(AT, s.access_token, { ...cookieBase, maxAge: s.expires_in });
  jar.set(RT, s.refresh_token, { ...cookieBase, maxAge: 60 * 60 * 24 * 30 });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(AT);
  jar.delete(RT);
}

async function authCall(grant: 'password' | 'refresh_token', body: object): Promise<Session | null> {
  const r = await fetch(`${URL}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  if (!r.ok) return null;
  return r.json();
}

export async function login(email: string, password: string) {
  const s = await authCall('password', { email, password });
  if (!s) return false;
  await saveSession(s);
  return true;
}

/** Appel à l'API REST de la base. `asAdmin` utilise le jeton de l'atelier et le renouvelle si besoin. */
export async function rest(path: string, init: RequestInit = {}, asAdmin = false): Promise<Response> {
  const call = (token: string) =>
    fetch(`${URL}/rest/v1/${path}`, {
      ...init,
      cache: 'no-store',
      headers: { apikey: KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
    });
  if (!asAdmin) return call(KEY);

  const jar = await cookies();
  let token = jar.get(AT)?.value;
  const refresh = jar.get(RT)?.value;
  if (!token && refresh) {
    const s = await authCall('refresh_token', { refresh_token: refresh });
    if (s) { await saveSession(s); token = s.access_token; }
  }
  if (!token) return new Response(null, { status: 401 });
  let r = await call(token);
  if (r.status === 401 && refresh) {
    const s = await authCall('refresh_token', { refresh_token: refresh });
    if (s) { await saveSession(s); r = await call(s.access_token); }
  }
  return r;
}

/** Refuse les requêtes admin venues d'un autre site (protection CSRF). */
export function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try { return new globalThis.URL(origin).host === req.headers.get('host'); } catch { return false; }
}
