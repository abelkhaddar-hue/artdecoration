/* Accès à Supabase côté serveur (Node.js uniquement, jamais envoyé au navigateur).
   On utilise la clé publique : les règles de sécurité de la base (supabase.sql) s'appliquent toujours.
   Les actions admin passent le jeton de connexion de l'atelier, gardé dans un cookie httpOnly,
   et exigent la double vérification (2FA, niveau « aal2 »). */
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
  sameSite: 'strict' as const,
  path: '/',
};

type Session = { access_token: string; refresh_token: string; expires_in: number };

async function saveSession(s: Session) {
  const jar = await cookies();
  jar.set(AT, s.access_token, { ...cookieBase, maxAge: s.expires_in });
  // Session de 12 h maximum : au delà, il faut se reconnecter avec mot de passe et code
  jar.set(RT, s.refresh_token, { ...cookieBase, maxAge: 60 * 60 * 12 });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(AT);
  jar.delete(RT);
}

const authHeaders = (token?: string) => ({
  apikey: KEY,
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

async function auth<T>(path: string, init: { method?: string; body?: object; token?: string } = {}): Promise<T | null> {
  const r = await fetch(`${URL}/auth/v1/${path}`, {
    method: init.method ?? 'POST',
    headers: authHeaders(init.token),
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: 'no-store',
  });
  if (!r.ok) return null;
  return r.status === 204 ? ({} as T) : r.json();
}

/** Lit le contenu du jeton (sans le vérifier : Supabase le vérifie à chaque appel à la base). */
function claims(token: string): { aal?: string; exp?: number; email?: string } {
  try { return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()); } catch { return {}; }
}

/** Jeton de la session en cours, renouvelé si besoin. */
async function currentToken(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(AT)?.value;
  if (token && (claims(token).exp ?? 0) * 1000 > Date.now() + 30_000) return token;
  const refresh = jar.get(RT)?.value;
  if (!refresh) return null;
  const s = await auth<Session>('token?grant_type=refresh_token', { body: { refresh_token: refresh } });
  if (!s) return null;
  await saveSession(s);
  return s.access_token;
}

/* ---------- Connexion : étape 1, mot de passe ---------- */
export async function passwordLogin(email: string, password: string) {
  const s = await auth<Session>('token?grant_type=password', { body: { email, password } });
  if (!s) return false;
  await saveSession(s);
  return true;
}

/* ---------- Connexion : étape 2, double vérification (code à 6 chiffres) ---------- */
type Factor = { id: string; factor_type: string; status: string };

export type MfaState = 'none' | 'enroll' | 'verify' | 'ok';

/** Où en est l'atelier : pas connecté, doit installer la 2FA, doit saisir son code, ou connecté. */
export async function mfaState(): Promise<{ state: MfaState; token?: string }> {
  const token = await currentToken();
  if (!token) return { state: 'none' };
  if (claims(token).aal === 'aal2') return { state: 'ok', token };
  const user = await auth<{ factors?: Factor[] }>('user', { method: 'GET', token });
  if (!user) return { state: 'none' };
  const verified = (user.factors || []).some(f => f.factor_type === 'totp' && f.status === 'verified');
  return { state: verified ? 'verify' : 'enroll', token };
}

/** Crée un nouveau code 2FA à scanner (efface les essais d'installation non terminés). */
export async function mfaEnroll() {
  const { state, token } = await mfaState();
  if (state !== 'enroll' || !token) return null;
  const user = await auth<{ factors?: Factor[] }>('user', { method: 'GET', token });
  for (const f of user?.factors || []) if (f.status !== 'verified') await auth(`factors/${f.id}`, { method: 'DELETE', token });
  const f = await auth<{ id: string; totp: { qr_code: string; secret: string } }>('factors', {
    token,
    body: { factor_type: 'totp', friendly_name: `ArtDeco ${Date.now()}`, issuer: 'ArtDeco' },
  });
  if (!f) return null;
  // Supabase renvoie le QR code en SVG brut (ou déjà en data:) : on le transforme en image affichable
  const raw = f.totp.qr_code;
  const svg = raw.startsWith('data:') ? decodeURIComponent(raw.slice(raw.indexOf(',') + 1)) : raw;
  const qr = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.slice(svg.indexOf('<svg')));
  return { factorId: f.id, qr, secret: f.totp.secret };
}

/** Vérifie le code à 6 chiffres et passe la session au niveau « 2FA validée ». */
export async function mfaVerify(code: string, factorId?: string) {
  const { state, token } = await mfaState();
  if (!token || (state !== 'verify' && state !== 'enroll')) return false;
  let id = factorId;
  if (state === 'verify') {
    const user = await auth<{ factors?: Factor[] }>('user', { method: 'GET', token });
    id = (user?.factors || []).find(f => f.factor_type === 'totp' && f.status === 'verified')?.id;
  }
  if (!id || !/^[\w-]+$/.test(id)) return false;
  const ch = await auth<{ id: string }>(`factors/${id}/challenge`, { token, body: {} });
  if (!ch) return false;
  const s = await auth<Session>(`factors/${id}/verify`, { token, body: { challenge_id: ch.id, code } });
  if (!s) return false;
  await saveSession(s);
  return true;
}

/* ---------- Limite des essais de connexion (compteur gardé dans la base) ---------- */
async function rpc(fn: string, args: object) {
  const r = await fetch(`${URL}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers: authHeaders(KEY), body: JSON.stringify(args), cache: 'no-store',
  });
  return r.ok ? r.json().catch(() => null) : null;
}
/** true si cette adresse IP ou cet e-mail a déjà raté 5 fois en 15 minutes. */
export async function loginBlocked(keys: string[]) {
  for (const k of keys) if ((await rpc('login_bloque', { p_cle: k })) === true) return true;
  return false;
}
export async function loginFailed(keys: string[]) {
  for (const k of keys) await rpc('login_echec', { p_cle: k });
}
export function clientIp(req: Request) {
  return (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'local';
}

/* ---------- Base de données ---------- */
/** Appel à l'API REST de la base. `asAdmin` exige une session atelier avec 2FA validée. */
export async function rest(path: string, init: RequestInit = {}, asAdmin = false): Promise<Response> {
  let token = KEY;
  if (asAdmin) {
    const m = await mfaState();
    if (m.state !== 'ok' || !m.token)
      return Response.json({ error: 'Connexion requise', step: m.state }, { status: 401 });
    token = m.token;
  }
  return fetch(`${URL}/rest/v1/${path}`, {
    ...init,
    cache: 'no-store',
    headers: { ...authHeaders(token), ...(init.headers || {}) },
  });
}

/** Refuse les requêtes admin venues d'un autre site (protection CSRF). */
export function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin) return req.method === 'GET';
  try { return new globalThis.URL(origin).host === req.headers.get('host'); } catch { return false; }
}
