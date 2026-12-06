/** Membership tiers and quota refresh endpoints. */
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { resetUserQuotaCache } from '../services/redis.js';
import { getEffectiveUserId, requireAuth } from '../utils/auth.js';

const PLAN_LIMITS = {
  FREE: { dailyIntroLimit: 6, priorityNotesLimit: 2, priceInr: 0 },
  SAATH_PLUS: { dailyIntroLimit: 15, priorityNotesLimit: 10, priceInr: 1499 },
  SAATH_CONCIERGE: { dailyIntroLimit: 25, priorityNotesLimit: 25, priceInr: 4999 },
} as const;

export async function membershipRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    '/api/membership/plans',
    {
      schema: {
        tags: ['Membership'],
        summary: 'List transparent membership tiers and daily quota limits',
      },
    },
    async (_request, reply) => {
      return reply.send({ plans: PLAN_LIMITS });
    }
  );

  server.post(
    '/api/membership/subscribe',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Membership'],
        summary: 'Switch subscription tier and update daily/priority limits',
        body: z.object({ tier: z.enum(['FREE', 'SAATH_PLUS', 'SAATH_CONCIERGE']) }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const limits = PLAN_LIMITS[request.body.tier];

      const subscription = await prisma.subscription.upsert({
        where: { userId },
        update: {
          tier: request.body.tier,
          dailyIntroLimit: limits.dailyIntroLimit,
          priorityNotesLimit: limits.priorityNotesLimit,
          renewsAt: request.body.tier === 'FREE' ? null : new Date(Date.now() + 30 * 86400 * 1000),
          canceledAt: null,
        },
        create: {
          userId,
          tier: request.body.tier,
          dailyIntroLimit: limits.dailyIntroLimit,
          priorityNotesLimit: limits.priorityNotesLimit,
        },
      });

      await resetUserQuotaCache(userId);
      return reply.send({ subscription });
    }
  );
}
