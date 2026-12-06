import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import { computeCompatibility } from '../src/services/matching.js';
import { checkOtpRateLimit, consumeIntroQuota, getRemainingQuotas, storeOtpCode, verifyOtpCode } from '../src/services/redis.js';
import { resolvePhotoUrlForViewer } from '../src/services/storage.js';

describe('Saath Backend Core & API', () => {
  it('responds on /health and serves OpenAPI /docs/json', async () => {
    const app = await buildApp();
    const health = await app.inject({ method: 'GET', url: '/health' });
    expect(health.statusCode).toBe(200);
    expect(health.json().ok).toBe(true);

    const spec = await app.inject({ method: 'GET', url: '/docs/json' });
    expect(spec.statusCode).toBe(200);
    const json = spec.json();
    expect(json.info.title).toBe('Saath Matrimony API');
    expect(json.paths['/api/discover']).toBeDefined();
    expect(json.paths['/api/interests']).toBeDefined();
    expect(json.paths['/api/family-card/{token}']).toBeDefined();
    expect(json.paths['/api/membership/checkout']).toBeDefined();
    expect(json.paths['/api/membership/webhook']).toBeDefined();
    expect(json.paths['/api/membership/status']).toBeDefined();

    const plans = await app.inject({ method: 'GET', url: '/api/membership/plans' });
    expect(plans.statusCode).toBe(200);
    expect(plans.json().plans.FREE.priorityNotesLimit).toBe(1);
    expect(plans.json().plans.SAATH_STARTER.monthlyPriceInr).toBe(499);
    expect(plans.json().plans.SAATH_PLUS.quarterlyPriceInr).toBe(2999);
    await app.close();
  });

  it('rejects unauthenticated access to protected endpoints', async () => {
    const app = await buildApp();
    const res = await app.inject({ method: 'GET', url: '/api/discover' });
    expect(res.statusCode).toBe(401);
    await app.close();
  });

  it('enforces OTP storage, verification, and rate-limiting', async () => {
    await storeOtpCode('aditya@example.com', '654321');
    expect(await verifyOtpCode('aditya@example.com', '000000')).toBe(false);
    expect(await verifyOtpCode('aditya@example.com', '654321')).toBe(true);

    const id = `rl-${Date.now()}`;
    for (let i = 1; i <= 5; i++) {
      expect((await checkOtpRateLimit(id)).allowed).toBe(true);
    }
    expect((await checkOtpRateLimit(id)).allowed).toBe(false);
  });

  it('tracks and enforces daily intro & priority quotas', async () => {
    const uid = `u-${Date.now()}`;
    const q1 = await getRemainingQuotas(uid, 2, 1);
    expect(q1).toEqual({ dailyIntrosRemaining: 2, priorityNotesRemaining: 1 });

    expect((await consumeIntroQuota(uid, 2, true, 1)).ok).toBe(true);
    expect((await consumeIntroQuota(uid, 2, true, 1)).reason).toBe('priority_exhausted');
    expect((await consumeIntroQuota(uid, 2, false, 1)).ok).toBe(true);
    expect((await consumeIntroQuota(uid, 2, false, 1)).reason).toBe('daily_exhausted');
  });

  it('computes compatibility score & sharedGround in Marathi and English', () => {
    const viewer = {
      city: 'पुणे',
      cityEn: 'Pune',
      diet: 'VEGETARIAN',
      timeline: 'WITHIN_1_YEAR',
      motherTongue: 'मराठी',
    } as never;
    const candidate = {
      city: 'पुणे',
      cityEn: 'Pune',
      diet: 'VEGETARIAN',
      timeline: 'WITHIN_1_YEAR',
      motherTongue: 'मराठी',
      verifiedId: true,
      verifiedWork: true,
      manglik: 'NO',
    } as never;

    const mrRes = computeCompatibility(viewer, null, candidate, 'mr');
    expect(mrRes.compatibilityScore).toBeGreaterThanOrEqual(90);
    expect(mrRes.sharedGround.some((s) => s.includes('पुणे'))).toBe(true);

    const enRes = computeCompatibility(viewer, null, candidate, 'en');
    expect(enRes.sharedGround.some((s) => s.includes('Pune'))).toBe(true);
  });

  it('enforces PrivacyMode photo blurring when no mutual connection exists', async () => {
    const photo = {
      objectKey: 'profiles/u1/p1.jpg',
      blurredKey: 'profiles/u1/p1-blur.jpg',
      publicUrl: 'https://cdn.example.com/p1.jpg',
    };

    const blurred = await resolvePhotoUrlForViewer({
      photo,
      ownerPrivacyMode: 'BLURRED_UNTIL_INTEREST',
      hasMutualConnection: false,
    });
    expect(blurred.isBlurred).toBe(true);
    expect(blurred.url).toContain('blur=40');

    const clear = await resolvePhotoUrlForViewer({
      photo,
      ownerPrivacyMode: 'BLURRED_UNTIL_INTEREST',
      hasMutualConnection: true,
    });
    expect(clear.isBlurred).toBe(false);
    expect(clear.url).toBe('https://cdn.example.com/p1.jpg');
  });
});
