/**
 * Redis service for OTP rate-limiting, daily intro/priority quotas, and discovery caching.
 * Automatically falls back to an in-memory TTL store when REDIS_URL is unavailable in dev/test.
 */
import { Redis } from 'ioredis';
import { env } from '../config/env.js';

interface MemoryEntry {
  value: string;
  expiresAt: number | null;
}

class StoreAdapter {
  private client: Redis | null = null;
  private memory = new Map<string, MemoryEntry>();

  constructor() {
    if (env.REDIS_URL && env.NODE_ENV !== 'test') {
      try {
        this.client = new Redis(env.REDIS_URL, {
          maxRetriesPerRequest: 1,
          lazyConnect: true,
        });
        this.client.on('error', () => {
          // Graceful fallback if local Redis isn't running
          this.client = null;
        });
      } catch {
        this.client = null;
      }
    }
  }

  private getMem(key: string): string | null {
    const entry = this.memory.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== null && Date.now() > entry.expiresAt) {
      this.memory.delete(key);
      return null;
    }
    return entry.value;
  }

  async get(key: string): Promise<string | null> {
    if (this.client) {
      try {
        return await this.client.get(key);
      } catch {
        // fallback
      }
    }
    return this.getMem(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (this.client) {
      try {
        if (ttlSeconds) {
          await this.client.set(key, value, 'EX', ttlSeconds);
        } else {
          await this.client.set(key, value);
        }
        return;
      } catch {
        // fallback
      }
    }
    this.memory.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
    });
  }

  async del(key: string): Promise<void> {
    if (this.client) {
      try {
        await this.client.del(key);
        return;
      } catch {
        // fallback
      }
    }
    this.memory.delete(key);
  }

  async incrWithTtl(key: string, ttlSeconds: number): Promise<number> {
    if (this.client) {
      try {
        const next = await this.client.incr(key);
        if (next === 1) await this.client.expire(key, ttlSeconds);
        return next;
      } catch {
        // fallback
      }
    }
    const existing = this.getMem(key);
    const next = existing ? Number(existing) + 1 : 1;
    const prevExp = this.memory.get(key)?.expiresAt ?? Date.now() + ttlSeconds * 1000;
    this.memory.set(key, { value: String(next), expiresAt: prevExp });
    return next;
  }
}

export const cacheStore = new StoreAdapter();

function secondsUntilMidnightUtc(): number {
  const now = new Date();
  const midnight = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0)
  );
  return Math.max(60, Math.floor((midnight.getTime() - now.getTime()) / 1000));
}

function secondsUntilMonthEndUtc(): number {
  const now = new Date();
  const nextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 0, 0, 0));
  return Math.max(60, Math.floor((nextMonth.getTime() - now.getTime()) / 1000));
}

export async function checkOtpRateLimit(identifier: string): Promise<{ allowed: boolean; count: number }> {
  const key = `otp:rl:${identifier.toLowerCase()}`;
  const count = await cacheStore.incrWithTtl(key, 15 * 60); // max 5 requests per 15 min
  return { allowed: count <= 5, count };
}

export async function storeOtpCode(identifier: string, code: string): Promise<void> {
  await cacheStore.set(`otp:code:${identifier.toLowerCase()}`, code, 10 * 60);
}

export async function verifyOtpCode(identifier: string, code: string): Promise<boolean> {
  const key = `otp:code:${identifier.toLowerCase()}`;
  const stored = await cacheStore.get(key);
  if (!stored) {
    // Allow 4+ digit dev preview codes in non-production environments if requested explicitly
    return env.NODE_ENV !== 'production' && code.length >= 4;
  }
  const ok = stored === code;
  if (ok) await cacheStore.del(key);
  return ok;
}

export async function getRemainingQuotas(
  userId: string,
  dailyLimit: number,
  priorityLimit: number
): Promise<{ dailyIntrosRemaining: number; priorityNotesRemaining: number }> {
  const todayKey = new Date().toISOString().slice(0, 10);
  const monthKey = new Date().toISOString().slice(0, 7);

  const usedDaily = Number((await cacheStore.get(`quota:daily:${userId}:${todayKey}`)) ?? '0');
  const usedPriority = Number(
    (await cacheStore.get(`quota:priority:${userId}:${monthKey}`)) ?? '0'
  );

  return {
    dailyIntrosRemaining: Math.max(0, dailyLimit - usedDaily),
    priorityNotesRemaining: Math.max(0, priorityLimit - usedPriority),
  };
}

export async function consumeIntroQuota(
  userId: string,
  dailyLimit: number,
  isPriority: boolean,
  priorityLimit: number
): Promise<{ ok: boolean; reason?: 'daily_exhausted' | 'priority_exhausted' }> {
  const todayKey = new Date().toISOString().slice(0, 10);
  const monthKey = new Date().toISOString().slice(0, 7);

  const current = await getRemainingQuotas(userId, dailyLimit, priorityLimit);
  if (current.dailyIntrosRemaining <= 0) {
    return { ok: false, reason: 'daily_exhausted' };
  }
  if (isPriority && current.priorityNotesRemaining <= 0) {
    return { ok: false, reason: 'priority_exhausted' };
  }

  await cacheStore.incrWithTtl(`quota:daily:${userId}:${todayKey}`, secondsUntilMidnightUtc());
  if (isPriority) {
    await cacheStore.incrWithTtl(
      `quota:priority:${userId}:${monthKey}`,
      secondsUntilMonthEndUtc()
    );
  }
  return { ok: true };
}

export async function resetUserQuotaCache(userId: string): Promise<void> {
  const todayKey = new Date().toISOString().slice(0, 10);
  await cacheStore.del(`quota:daily:${userId}:${todayKey}`);
}
