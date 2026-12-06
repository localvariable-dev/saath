/** Typed REST & WebSocket client connecting the React frontend to the Fastify backend. */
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

export function getStoredAccessToken(): string | null {
  if (accessToken) return accessToken;
  try {
    return typeof window !== 'undefined' ? localStorage.getItem('saath_access_token') : null;
  } catch {
    return null;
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

export async function isBackendReachable(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1400);
    const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredAccessToken();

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
    apiFetch<{
      accessToken: string;
      refreshToken: string;
      user: { id: string; emailOrPhone: string; preferredLocale: Locale };
    }>('/api/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ identifier, code, preferredLocale }),
    }),

  updateLocale: (preferredLocale: Locale) =>
    apiFetch('/api/auth/locale', {
      method: 'PATCH',
      body: JSON.stringify({ preferredLocale }),
    }),

  getMe: () =>
    apiFetch<{
      id: string;
      emailOrPhone: string;
      preferredLocale: Locale;
      profile: unknown;
      preferences: unknown;
      subscription: {
        tier: string;
        billingCycle?: string;
        dailyIntroLimit: number;
        priorityNotesLimit: number;
      } | null;
      user?: {
        id: string;
        emailOrPhone: string;
        preferredLocale: Locale;
        profile: unknown;
        preferences: unknown;
        subscription: {
          tier: string;
          billingCycle?: string;
          dailyIntroLimit: number;
          priorityNotesLimit: number;
        } | null;
      };
    }>('/api/profile/me'),

  updateMe: (payload: unknown) =>
    apiFetch<{ profile: unknown }>('/api/profile/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  updatePreferences: (payload: unknown) =>
    apiFetch<{ preferences: unknown }>('/api/profile/preferences', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getDiscover: (params?: { city?: string; subCommunity?: string; diet?: string; verifiedOnly?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.city) qs.set('city', params.city);
    if (params?.subCommunity) qs.set('subCommunity', params.subCommunity);
    if (params?.diet) qs.set('diet', params.diet);
    if (params?.verifiedOnly !== undefined) qs.set('verifiedOnly', String(params.verifiedOnly));
    return apiFetch<{
      profiles: unknown[];
      quotas: { dailyIntrosRemaining: number; priorityNotesRemaining: number };
    }>(`/api/discover?${qs.toString()}`);
  },

  passProfile: (profileUserId: string) =>
    apiFetch(`/api/discover/${profileUserId}/pass`, { method: 'POST' }),

  undoPass: (profileUserId: string) =>
    apiFetch(`/api/discover/${profileUserId}/pass`, { method: 'DELETE' }),

  toggleShortlist: (profileUserId: string) =>
    apiFetch<{ shortlisted: boolean }>(`/api/shortlist/${profileUserId}`, { method: 'POST' }),

  getInterests: () =>
    apiFetch<{ received: unknown[]; sent: unknown[] }>('/api/interests'),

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
    apiFetch<{ interest: unknown; conversationId?: string }>(`/api/interests/${id}/respond`, {
      method: 'POST',
      body: JSON.stringify({ action, declineReason }),
    }),

  getConversations: () => apiFetch<{ conversations: unknown[] }>('/api/conversations'),

  getConversationMessages: (convId: string) =>
    apiFetch<{ conversation: { messages: unknown[] } }>(`/api/conversations/${convId}/messages`),

  sendMessage: (
    convId: string,
    body: {
      text: string;
      bypassSafetyNudge?: boolean;
      meetingProposal?: { type: 'COFFEE' | 'VIDEO_CALL' | 'FAMILY_INTRO'; dateLabel: string; location: string };
    }
  ) =>
    apiFetch<{ message: unknown }>(`/api/conversations/${convId}/messages`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  respondMeeting: (convId: string, messageId: string, status: 'ACCEPTED' | 'DECLINED') =>
    apiFetch(`/api/conversations/${convId}/meetings/${messageId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),

  updateWeMet: (convId: string, status: 'NOT_YET' | 'MET_POSITIVE' | 'MET_NO_SPARK') =>
    apiFetch(`/api/conversations/${convId}/we-met`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),

  closeConversation: (convId: string, reason: string) =>
    apiFetch(`/api/conversations/${convId}/close`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  reportUser: (body: { reportedUserId: string; reason: string; isBlocked?: boolean }) =>
    apiFetch('/api/safety/report', {
      method: 'POST',
      body: JSON.stringify({ ...body, isBlocked: body.isBlocked ?? true }),
    }),

  createFamilyCardToken: (expiresInHours = 72) =>
    apiFetch<{ token: string; expiresAt: string }>('/api/profile/family-card', {
      method: 'POST',
      body: JSON.stringify({ expiresInHours }),
    }),

  getMembershipStatus: () =>
    apiFetch<{
      tier: 'FREE' | 'SAATH_STARTER' | 'SAATH_PLUS' | 'SAATH_CONCIERGE';
      billingCycle: 'MONTHLY' | 'QUARTERLY';
      renewsAt: string | null;
      quotas: { dailyIntrosRemaining: number; priorityNotesRemaining: number };
      shortlistedByCount: number;
    }>('/api/membership/status'),

  checkoutMembership: (
    tier: 'FREE' | 'SAATH_STARTER' | 'SAATH_PLUS' | 'SAATH_CONCIERGE',
    billingCycle: 'MONTHLY' | 'QUARTERLY'
  ) =>
    apiFetch<{
      mode: 'instant_free' | 'razorpay_live' | 'razorpay_sandbox';
      orderId?: string;
      amountInr: number;
      amountPaise?: number;
      currency?: string;
      razorpayKeyId?: string;
    }>('/api/membership/checkout', {
      method: 'POST',
      body: JSON.stringify({ tier, billingCycle }),
    }),

  confirmMembershipWebhook: (body: {
    orderId: string;
    paymentId?: string;
    signature?: string;
    tier: 'SAATH_STARTER' | 'SAATH_PLUS' | 'SAATH_CONCIERGE';
    billingCycle: 'MONTHLY' | 'QUARTERLY';
  }) =>
    apiFetch<{
      ok: boolean;
      quotas: { dailyIntrosRemaining: number; priorityNotesRemaining: number };
    }>('/api/membership/webhook', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  subscribeMembership: (
    tier: 'FREE' | 'SAATH_STARTER' | 'SAATH_PLUS' | 'SAATH_CONCIERGE',
    billingCycle: 'MONTHLY' | 'QUARTERLY' = 'MONTHLY'
  ) =>
    apiFetch<{
      subscription: { tier: string; dailyIntroLimit: number; priorityNotesLimit: number };
      quotas: { dailyIntrosRemaining: number; priorityNotesRemaining: number };
    }>('/api/membership/subscribe', {
      method: 'POST',
      body: JSON.stringify({ tier, billingCycle }),
    }),

  requestConcierge: (requestType: 'PROFILE_REVIEW' | 'ASSISTED_SCHEDULING', note: string) =>
    apiFetch<{ ok: boolean }>('/api/membership/concierge-request', {
      method: 'POST',
      body: JSON.stringify({ requestType, note }),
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
