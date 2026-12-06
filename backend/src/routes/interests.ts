/** Context-anchored Interest sending (atomic quota check) and Accept/Decline response routes. */
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { SYSTEM_MESSAGES } from '../services/matching.js';
import { consumeIntroQuota } from '../services/redis.js';
import { getEffectiveUserId, requireAuth } from '../utils/auth.js';

export async function interestsRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    '/api/interests',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Interests'],
        summary: 'List received and sent interests with anchored prompt/photo context',
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const [received, sent] = await Promise.all([
        prisma.interestItem.findMany({
          where: { receiverId: userId },
          include: {
            sender: {
              include: { profile: { include: { photos: { orderBy: { sortOrder: 'asc' }, take: 1 } } } },
            },
          },
          orderBy: [{ isPriority: 'desc' }, { createdAt: 'desc' }],
        }),
        prisma.interestItem.findMany({
          where: { senderId: userId },
          include: {
            receiver: {
              include: { profile: { include: { photos: { orderBy: { sortOrder: 'asc' }, take: 1 } } } },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      return reply.send({ received, sent });
    }
  );

  server.post(
    '/api/interests',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Interests'],
        summary: 'Send an anchored interest with note (consumes daily intro quota)',
        body: z.object({
          receiverUserId: z.string().min(1),
          anchoredTarget: z.string().min(2),
          note: z.string().default(''),
          isPriority: z.boolean().default(false),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const { receiverUserId, anchoredTarget, note, isPriority } = request.body;

      if (receiverUserId === userId) {
        return reply.code(400).send({ error: 'CannotSendInterestToSelf' });
      }

      const blocked = await prisma.reportBlock.findFirst({
        where: {
          isBlocked: true,
          OR: [
            { reporterId: userId, reportedUserId: receiverUserId },
            { reporterId: receiverUserId, reportedUserId: userId },
          ],
        },
      });
      if (blocked) {
        return reply.code(403).send({ error: 'UserBlocked' });
      }

      const sub = await prisma.subscription.findUnique({ where: { userId } });
      const quota = await consumeIntroQuota(
        userId,
        sub?.dailyIntroLimit ?? 6,
        isPriority,
        sub?.priorityNotesLimit ?? 1
      );
      if (!quota.ok) {
        return reply.code(429).send({
          error: quota.reason === 'priority_exhausted' ? 'PriorityQuotaExhausted' : 'DailyQuotaExhausted',
        });
      }

      const interest = await prisma.interestItem.upsert({
        where: {
          senderId_receiverId: { senderId: userId, receiverId: receiverUserId },
        },
        update: { anchoredTarget, note, isPriority, status: 'PENDING' },
        create: {
          senderId: userId,
          receiverId: receiverUserId,
          anchoredTarget,
          note,
          isPriority,
        },
      });

      return reply.code(201).send({ interest });
    }
  );

  server.post(
    '/api/interests/:id/respond',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Interests'],
        summary: 'Accept (creates Conversation with turn = YOURS) or politely decline an interest',
        params: z.object({ id: z.string() }),
        body: z.object({
          action: z.enum(['accept', 'decline']),
          declineReason: z.string().optional(),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const interest = await prisma.interestItem.findUnique({
        where: { id: request.params.id },
        include: {
          sender: { include: { profile: true } },
          receiver: true,
        },
      });

      if (!interest || interest.receiverId !== userId) {
        return reply.code(404).send({ error: 'InterestNotFound' });
      }

      if (request.body.action === 'decline') {
        const updated = await prisma.interestItem.update({
          where: { id: interest.id },
          data: {
            status: 'DECLINED',
            declineReason: request.body.declineReason,
            respondedAt: new Date(),
          },
        });
        return reply.send({ interest: updated });
      }

      // Accept & create Conversation atomically
      const result = await prisma.$transaction(async (tx) => {
        const updated = await tx.interestItem.update({
          where: { id: interest.id },
          data: { status: 'ACCEPTED', respondedAt: new Date() },
        });

        const senderName = interest.sender.profile?.name ?? 'Member';
        const sysText = SYSTEM_MESSAGES.acceptedInterest(
          senderName,
          interest.receiver.preferredLocale
        );

        const conversation = await tx.conversation.create({
          data: {
            participantAId: interest.receiverId,
            participantBId: interest.senderId,
            lastTurnUserId: interest.senderId,
            turnState: 'YOURS',
            anchoredContext: interest.anchoredTarget,
            messages: {
              create: [
                { isSystem: true, text: sysText },
                {
                  senderId: interest.senderId,
                  text: interest.note || sysText,
                  anchoredTo: interest.anchoredTarget,
                },
              ],
            },
          },
          include: { messages: true },
        });

        return { updated, conversation };
      });

      return reply.send(result);
    }
  );
}
