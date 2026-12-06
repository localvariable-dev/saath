/** Membership tiers, billing checkout (Razorpay adapter), webhook verification, status, and concierge requests. */
import crypto from 'node:crypto';
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { env } from '../config/env.js';
import { prisma } from '../db/prisma.js';
import { getRemainingQuotas, resetUserQuotaCache } from '../services/redis.js';
import { getEffectiveUserId, requireAuth } from '../utils/auth.js';

export type PlanTier = 'FREE' | 'SAATH_STARTER' | 'SAATH_PLUS' | 'SAATH_CONCIERGE';
export type BillingCycle = 'MONTHLY' | 'QUARTERLY';

export const PLAN_LIMITS: Record<
  PlanTier,
  {
    dailyIntroLimit: number;
    priorityNotesLimit: number;
    monthlyPriceInr: number;
    quarterlyPriceInr: number;
    unlockedAdvancedFilters: boolean;
    unlockedShortlistPreview: boolean;
    unlockedCoManager: boolean;
    unlockedConcierge: boolean;
  }
> = {
  FREE: {
    dailyIntroLimit: 6,
    priorityNotesLimit: 1,
    monthlyPriceInr: 0,
    quarterlyPriceInr: 0,
    unlockedAdvancedFilters: false,
    unlockedShortlistPreview: false,
    unlockedCoManager: false,
    unlockedConcierge: false,
  },
  SAATH_STARTER: {
    dailyIntroLimit: 10,
    priorityNotesLimit: 4,
    monthlyPriceInr: 499,
    quarterlyPriceInr: 1199,
    unlockedAdvancedFilters: true,
    unlockedShortlistPreview: true,
    unlockedCoManager: true,
    unlockedConcierge: false,
  },
  SAATH_PLUS: {
    dailyIntroLimit: 15,
    priorityNotesLimit: 10,
    monthlyPriceInr: 1499,
    quarterlyPriceInr: 2999,
    unlockedAdvancedFilters: true,
    unlockedShortlistPreview: true,
    unlockedCoManager: true,
    unlockedConcierge: false,
  },
  SAATH_CONCIERGE: {
    dailyIntroLimit: 25,
    priorityNotesLimit: 25,
    monthlyPriceInr: 4999,
    quarterlyPriceInr: 11999,
    unlockedAdvancedFilters: true,
    unlockedShortlistPreview: true,
    unlockedCoManager: true,
    unlockedConcierge: true,
  },
};

function computeRenewalDate(tier: PlanTier, cycle: BillingCycle): Date | null {
  if (tier === 'FREE') return null;
  const days = cycle === 'QUARTERLY' ? 90 : 30;
  return new Date(Date.now() + days * 86400 * 1000);
}

export async function membershipRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    '/api/membership/plans',
    {
      schema: {
        tags: ['Membership'],
        summary: 'List transparent membership tiers, monthly/quarterly pricing, and quota limits',
      },
    },
    async (_request, reply) => {
      return reply.send({ plans: PLAN_LIMITS });
    }
  );

  server.get(
    '/api/membership/status',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Membership'],
        summary: 'Get current subscription status, quotas, and shortlisted-by count',
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const [sub, shortlistedByCount] = await Promise.all([
        prisma.subscription.findUnique({ where: { userId } }),
        prisma.shortlist.count({ where: { targetId: userId } }),
      ]);

      const tier = (sub?.tier ?? 'FREE') as PlanTier;
      const limits = PLAN_LIMITS[tier] ?? PLAN_LIMITS.FREE;
      const quotas = await getRemainingQuotas(
        userId,
        sub?.dailyIntroLimit ?? limits.dailyIntroLimit,
        sub?.priorityNotesLimit ?? limits.priorityNotesLimit
      );

      return reply.send({
        tier,
        billingCycle: sub?.billingCycle ?? 'MONTHLY',
        renewsAt: sub?.renewsAt ?? null,
        limits,
        quotas,
        shortlistedByCount,
      });
    }
  );

  server.post(
    '/api/membership/checkout',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Membership'],
        summary: 'Create a Razorpay checkout order (or sandbox order in dev) for upgrading',
        body: z.object({
          tier: z.enum(['FREE', 'SAATH_STARTER', 'SAATH_PLUS', 'SAATH_CONCIERGE']),
          billingCycle: z.enum(['MONTHLY', 'QUARTERLY']).default('MONTHLY'),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const { tier, billingCycle } = request.body;
      const limits = PLAN_LIMITS[tier];
      const amountInr =
        billingCycle === 'QUARTERLY' ? limits.quarterlyPriceInr : limits.monthlyPriceInr;

      if (tier === 'FREE' || amountInr === 0) {
        const subscription = await prisma.subscription.upsert({
          where: { userId },
          update: {
            tier: 'FREE',
            billingCycle: 'MONTHLY',
            dailyIntroLimit: PLAN_LIMITS.FREE.dailyIntroLimit,
            priorityNotesLimit: PLAN_LIMITS.FREE.priorityNotesLimit,
            renewsAt: null,
          },
          create: {
            userId,
            tier: 'FREE',
            dailyIntroLimit: PLAN_LIMITS.FREE.dailyIntroLimit,
            priorityNotesLimit: PLAN_LIMITS.FREE.priorityNotesLimit,
          },
        });
        await resetUserQuotaCache(userId);
        return reply.send({ mode: 'instant_free', amountInr: 0, subscription });
      }

      const amountPaise = amountInr * 100;
      let orderId = `order_saath_${crypto.randomBytes(8).toString('hex')}`;
      let mode: 'razorpay_live' | 'razorpay_sandbox' = 'razorpay_sandbox';

      if (env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET) {
        const authHeader = Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString(
          'base64'
        );
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountPaise,
            currency: 'INR',
            receipt: `saath_${userId.slice(0, 8)}_${Date.now()}`,
            notes: { userId, tier, billingCycle },
          }),
        });
        if (rzpRes.ok) {
          const data = (await rzpRes.json()) as { id: string };
          orderId = data.id;
          mode = 'razorpay_live';
        }
      }

      await prisma.subscription.upsert({
        where: { userId },
        update: { razorpayOrderId: orderId },
        create: {
          userId,
          tier: 'FREE',
          dailyIntroLimit: PLAN_LIMITS.FREE.dailyIntroLimit,
          priorityNotesLimit: PLAN_LIMITS.FREE.priorityNotesLimit,
          razorpayOrderId: orderId,
        },
      });

      return reply.send({
        mode,
        orderId,
        amountInr,
        amountPaise,
        currency: 'INR',
        tier,
        billingCycle,
        razorpayKeyId: env.RAZORPAY_KEY_ID ?? 'rzp_test_saath_sandbox',
      });
    }
  );

  server.post(
    '/api/membership/webhook',
    {
      schema: {
        tags: ['Membership'],
        summary: 'Verify Razorpay payment webhook / signature and activate subscription tier',
        body: z.object({
          orderId: z.string().min(4),
          paymentId: z.string().min(4).default(`pay_sandbox_${Date.now()}`),
          signature: z.string().optional(),
          userId: z.string().optional(),
          tier: z.enum(['SAATH_STARTER', 'SAATH_PLUS', 'SAATH_CONCIERGE']),
          billingCycle: z.enum(['MONTHLY', 'QUARTERLY']).default('MONTHLY'),
        }),
      },
    },
    async (request, reply) => {
      const { orderId, paymentId, signature, userId: explicitUserId, tier, billingCycle } =
        request.body;

      if (env.RAZORPAY_KEY_SECRET) {
        if (!signature) {
          return reply.code(400).send({ error: 'MissingSignature' });
        }
        const expected = crypto
          .createHmac('sha256', env.RAZORPAY_KEY_SECRET)
          .update(`${orderId}|${paymentId}`)
          .digest('hex');
        if (expected !== signature) {
          return reply.code(400).send({ error: 'InvalidRazorpaySignature' });
        }
      }

      const existing = await prisma.subscription.findFirst({
        where: explicitUserId ? { userId: explicitUserId } : { razorpayOrderId: orderId },
      });
      if (!existing) {
        return reply.code(404).send({ error: 'OrderNotFound' });
      }

      const limits = PLAN_LIMITS[tier];
      const subscription = await prisma.subscription.update({
        where: { id: existing.id },
        data: {
          tier,
          billingCycle,
          dailyIntroLimit: limits.dailyIntroLimit,
          priorityNotesLimit: limits.priorityNotesLimit,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          renewsAt: computeRenewalDate(tier, billingCycle),
          canceledAt: null,
        },
      });

      await resetUserQuotaCache(existing.userId);
      const quotas = await getRemainingQuotas(
        existing.userId,
        limits.dailyIntroLimit,
        limits.priorityNotesLimit
      );

      return reply.send({ ok: true, subscription, quotas });
    }
  );

  server.post(
    '/api/membership/subscribe',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Membership'],
        summary: 'Direct tier switch (dev/sandbox) updating daily and priority limits',
        body: z.object({
          tier: z.enum(['FREE', 'SAATH_STARTER', 'SAATH_PLUS', 'SAATH_CONCIERGE']),
          billingCycle: z.enum(['MONTHLY', 'QUARTERLY']).default('MONTHLY'),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const { tier, billingCycle } = request.body;
      const limits = PLAN_LIMITS[tier];

      const subscription = await prisma.subscription.upsert({
        where: { userId },
        update: {
          tier,
          billingCycle,
          dailyIntroLimit: limits.dailyIntroLimit,
          priorityNotesLimit: limits.priorityNotesLimit,
          renewsAt: computeRenewalDate(tier, billingCycle),
          canceledAt: null,
        },
        create: {
          userId,
          tier,
          billingCycle,
          dailyIntroLimit: limits.dailyIntroLimit,
          priorityNotesLimit: limits.priorityNotesLimit,
          renewsAt: computeRenewalDate(tier, billingCycle),
        },
      });

      await resetUserQuotaCache(userId);
      const quotas = await getRemainingQuotas(
        userId,
        limits.dailyIntroLimit,
        limits.priorityNotesLimit
      );
      return reply.send({ subscription, quotas });
    }
  );

  server.post(
    '/api/membership/concierge-request',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Membership'],
        summary: 'Submit an advisor scheduling or profile review request (Saath Concierge)',
        body: z.object({
          requestType: z.enum(['PROFILE_REVIEW', 'ASSISTED_SCHEDULING']),
          note: z.string().min(4).max(500),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const sub = await prisma.subscription.findUnique({ where: { userId } });
      if (sub?.tier !== 'SAATH_CONCIERGE') {
        return reply.code(403).send({
          error: 'ConciergePlanRequired',
          message: 'Upgrade to Saath Concierge to request advisor assistance.',
        });
      }

      const updated = await prisma.subscription.update({
        where: { userId },
        data: { conciergeNote: `[${request.body.requestType}] ${request.body.note}` },
      });
      return reply.send({ ok: true, subscription: updated });
    }
  );
}
