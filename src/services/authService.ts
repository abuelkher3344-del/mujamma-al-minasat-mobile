/**
 * Google Identity Services (GIS) integration for «تسجيل الدخول عبر Gmail».
 *
 * - Uses the official token client (popup) — no client secret is ever shipped to the browser.
 * - Requests `openid email profile` and, optionally, `gmail.send` so the signed-in user can
 *   dispatch real emails from their own Gmail account through the Gmail REST API.
 * - The returned access token is kept in memory only (never persisted to localStorage / Git).
 */

interface GoogleTokenResponse {
  access_token?: string;
  expires_in?: number;
  scope?: string;
  error?: string;
  error_description?: string;
}

interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: { prompt?: string; hint?: string }) => void;
}

interface GoogleOAuth2Namespace {
  initTokenClient: (config: {
    client_id: string;
    scope: string;
    prompt?: string;
    hint?: string;
    callback: (response: GoogleTokenResponse) => void;
    error_callback?: (error: { type?: string; message?: string }) => void;
  }) => GoogleTokenClient;
  revoke: (token: string, done?: () => void) => void;
}

interface GoogleNamespace {
  accounts: {
    oauth2: GoogleOAuth2Namespace;
  };
}

declare global {
  interface Window {
    google?: GoogleNamespace;
  }
}

const GIS_SRC = 'https://accounts.google.com/gsi/client';
export const GMAIL_SEND_SCOPE = 'https://www.googleapis.com/auth/gmail.send';
const BASE_SCOPES = 'openid email profile';

let gisPromise: Promise<void> | null = null;

export function loadGoogleIdentity(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (gisPromise) return gisPromise;
  gisPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`);
    const script = existing ?? document.createElement('script');
    const timer = window.setTimeout(() => {
      gisPromise = null;
      reject(new Error('انتهت مهلة تحميل خدمة Google Identity. تحقق من اتصال الإنترنت.'));
    }, 12000);
    script.addEventListener('load', () => {
      window.clearTimeout(timer);
      resolve();
    });
    script.addEventListener('error', () => {
      window.clearTimeout(timer);
      gisPromise = null;
      reject(new Error('تعذر تحميل مكتبة Google Identity Services.'));
    });
    if (!existing) {
      script.src = GIS_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });
  return gisPromise;
}

export interface GoogleProfile {
  sub: string;
  name: string;
  email: string;
  picture?: string;
}

export interface GoogleSession {
  accessToken: string;
  expiresAt: number;
  scope: string;
  profile: GoogleProfile;
  gmailScopeGranted: boolean;
}

export function resolveGoogleClientId(saved?: string): string {
  return (saved?.trim() || import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
}

export function isValidGoogleClientId(clientId: string): boolean {
  return /\.apps\.googleusercontent\.com$/.test(clientId.trim());
}

export async function fetchGoogleProfile(accessToken: string): Promise<GoogleProfile> {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(`تعذر قراءة ملف Google الشخصي (HTTP ${res.status}).`);
  }
  const data = (await res.json()) as Partial<GoogleProfile>;
  if (!data.email || !data.sub) throw new Error('لم يُرجع Google بريداً إلكترونياً صالحاً.');
  return {
    sub: data.sub,
    email: data.email,
    name: data.name || data.email.split('@')[0],
    picture: data.picture,
  };
}

/**
 * Opens the Google account chooser popup and resolves with a live session.
 * Must be triggered from a user gesture (button click) to avoid popup blockers.
 */
export async function signInWithGoogle(options: {
  clientId: string;
  includeGmailSend: boolean;
  loginHint?: string;
}): Promise<GoogleSession> {
  if (!isValidGoogleClientId(options.clientId)) {
    throw new Error('Google OAuth Client ID غير صالح. يجب أن ينتهي بـ .apps.googleusercontent.com');
  }
  await loadGoogleIdentity();
  const oauth2 = window.google?.accounts?.oauth2;
  if (!oauth2) throw new Error('خدمة Google Identity غير متاحة حالياً.');

  const scope = options.includeGmailSend ? `${BASE_SCOPES} ${GMAIL_SEND_SCOPE}` : BASE_SCOPES;

  const token = await new Promise<GoogleTokenResponse>((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: options.clientId,
      scope,
      prompt: 'select_account',
      hint: options.loginHint,
      callback: (response) => {
        if (response.error || !response.access_token) {
          reject(new Error(response.error_description || response.error || 'تم إلغاء تسجيل الدخول.'));
          return;
        }
        resolve(response);
      },
      error_callback: (error) => {
        reject(
          new Error(
            error.type === 'popup_closed'
              ? 'تم إغلاق نافذة Google قبل إكمال تسجيل الدخول.'
              : error.type === 'popup_failed_to_open'
                ? 'منع المتصفح فتح نافذة Google. اسمح بالنوافذ المنبثقة ثم أعد المحاولة.'
                : error.message || 'تعذر إكمال تسجيل الدخول عبر Google.',
          ),
        );
      },
    });
    client.requestAccessToken({ prompt: 'select_account', hint: options.loginHint });
  });

  const accessToken = token.access_token as string;
  const profile = await fetchGoogleProfile(accessToken);
  const grantedScope = token.scope ?? scope;
  return {
    accessToken,
    expiresAt: Date.now() + (token.expires_in ?? 3600) * 1000,
    scope: grantedScope,
    profile,
    gmailScopeGranted: grantedScope.includes(GMAIL_SEND_SCOPE),
  };
}

export function revokeGoogleToken(accessToken: string): void {
  try {
    window.google?.accounts?.oauth2?.revoke(accessToken);
  } catch {
    // Revocation is best-effort; the in-memory token is discarded anyway.
  }
}
