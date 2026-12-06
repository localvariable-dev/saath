/** Typed REST & WebSocket client blueprint for connecting the React frontend to the Fastify backend. */
import { Locale } from '../i18n/LocaleContext';

const API_BASE =
  (import.meta as unknown as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
  'http://localhost:4000';

let accessToken: string | null = null;
let refreshToken: string | null = null;

export function setAuthTokens(access: string, refresh: string) {
  accessToken = access;
  refreshToken = refresh;
  try {
    localStorage.setItem('saath_access_token', access);
    localStorage.setItem('saath_refresh_token', refresh);
  } catch {
    // ignore
  }
}

export function clearAuthTokens() {
  accessToken = null;
  refreshToken = null;
  try {
    localStorage.removeItem('saath_access_token');
    localStorage.removeItem('saath_refresh_token');
  } catch {
    // ignore
  }
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token =
    accessToken ||
    (typeof window !== 'undefined' ? localStorage.getItem('saath_access_token') : null);

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });

  if (res.status === 401 && (refreshToken || localStorage.getItem('saath_refresh_token'))) {
    const rt = refreshToken || localStorage.getItem('saath_refresh_token');
    const refreshRes = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: rt }),
    });
    if (refreshRes.ok) {
      const next = (await refreshRes.json()) as { accessToken: string; refreshToken: string };
      setAuthTokens(next.accessToken, next.refreshToken);
      return apiFetch<T>(path, init);
    }
  }

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || errBody.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const saathApi = {
  requestOtp: (identifier: string, locale: Locale) =>
    apiFetch<{ ok: boolean; channel: 'sms' | 'email' }>('/api/auth/otp/request', {
      method: 'POST',
      body: JSON.stringify({ identifier, locale }),
    }),

  verifyOtp: (identifier: string, code: string, preferredLocale: Locale) =>
    apiFetch<{ accessToken: string; refreshToken: string; user: unknown }>('/api/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ identifier, code, preferredLocale }),
    }),

  updateLocale: (preferredLocale: Locale) =>
    apiFetch('/api/auth/locale', {
      method: 'PATCH',
      body: JSON.stringify({ preferredLocale }),
    }),

  getDiscover: (params?: { city?: string; subCommunity?: string; diet?: string; verifiedOnly?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.city) qs.set('city', params.city);
    if (params?.subCommunity) qs.set('subCommunity', params.subCommunity);
    if (params?.diet) qs.set('diet', params.diet);
    if (params?.verifiedOnly !== undefined) qs.set('verifiedOnly', String(params.verifiedOnly));
    return apiFetch(`/api/discover?${qs.toString()}`);
  },

  passProfile: (profileUserId: string) =>
    apiFetch(`/api/discover/${profileUserId}/pass`, { method: 'POST' }),

  undoPass: (profileUserId: string) =>
    apiFetch(`/api/discover/${profileUserId}/pass`, { method: 'DELETE' }),

  toggleShortlist: (profileUserId: string) =>
    apiFetch<{ shortlisted: boolean }>(`/api/shortlist/${profileUserId}`, { method: 'POST' }),

  sendInterest: (body: {
    receiverUserId: string;
    anchoredTarget: string;
    note: string;
    isPriority: boolean;
  }) =>
    apiFetch('/api/interests', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  respondInterest: (id: string, action: 'accept' | 'decline', declineReason?: string) =>
    apiFetch(`/api/interests/${id}/respond`, {
      method: 'POST',
      body: JSON.stringify({ action, declineReason }),
    }),

  getConversations: () => apiFetch('/api/conversations'),

  sendMessage: (
    convId: string,
    body: {
      text: string;
      bypassSafetyNudge?: boolean;
      meetingProposal?: { type: 'COFFEE' | 'VIDEO_CALL' | 'FAMILY_INTRO'; dateLabel: string; location: string };
    }
  ) =>
    apiFetch(`/api/conversations/${convId}/messages`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  createFamilyCardToken: (expiresInHours = 72) =>
    apiFetch<{ token: string; expiresAt: string }>('/api/profile/family-card', {
      method: 'POST',
      body: JSON.stringify({ expiresInHours }),
    }),

  connectChatSocket: (token: string, onEvent: (ev: { event: string; payload: unknown }) => void) => {
    const wsUrl = API_BASE.replace(/^http/, 'ws') + `/api/ws/chat?token=${encodeURIComponent(token)}`;
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (msg) => {
      try {
        onEvent(JSON.parse(msg.data));
      } catch {
        // ignore
      }
    };
    return ws;
  },
};
