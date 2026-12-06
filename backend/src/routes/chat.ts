/** Turn-taking Chat REST endpoints + Meeting Proposals + WeMet + Graceful Exit + WebSocket broadcast. */
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { SYSTEM_MESSAGES } from '../services/matching.js';
import { getEffectiveUserId, requireAuth } from '../utils/auth.js';
import { chatSocketHub } from '../ws/chatSocket.js';

const RISKY_KEYWORDS = ['idiot', 'stupid', 'ugly', 'send money', 'upi', 'shut up', 'पैसे पाठवा'];

export async function chatRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    '/api/conversations',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Chat'],
        summary: 'List active conversations with explicit turn-taking state for viewer',
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const list = await prisma.conversation.findMany({
        where: {
          closedAt: null,
          OR: [{ participantAId: userId }, { participantBId: userId }],
        },
        include: {
          participantA: { include: { profile: { include: { photos: { take: 1 } } } } },
          participantB: { include: { profile: { include: { photos: { take: 1 } } } } },
          messages: { orderBy: { createdAt: 'desc' }, take: 1, include: { meetingProposal: true } },
        },
        orderBy: { lastMessageAt: 'desc' },
      });

      const formatted = list.map((c) => {
        const isA = c.participantAId === userId;
        const partner = isA ? c.participantB : c.participantA;
        const turn =
          c.lastTurnUserId === null
            ? 'new'
            : c.lastTurnUserId === userId
            ? 'theirs'
            : 'yours';
        return {
          id: c.id,
          partnerProfile: partner.profile,
          turn,
          anchoredContext: c.anchoredContext,
          weMetStatus: isA ? c.weMetStatusA : c.weMetStatusB,
          lastMessage: c.messages[0] ?? null,
          lastMessageAt: c.lastMessageAt,
        };
      });

      return reply.send({ conversations: formatted });
    }
  );

  server.get(
    '/api/conversations/:id/messages',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Chat'],
        summary: 'Get messages in a conversation',
        params: z.object({ id: z.string() }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const conv = await prisma.conversation.findUnique({
        where: { id: request.params.id },
        include: {
          messages: { orderBy: { createdAt: 'asc' }, include: { meetingProposal: true } },
        },
      });
      if (!conv || (conv.participantAId !== userId && conv.participantBId !== userId)) {
        return reply.code(404).send({ error: 'ConversationNotFound' });
      }
      return reply.send({ conversation: conv });
    }
  );

  server.post(
    '/api/conversations/:id/messages',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Chat'],
        summary: 'Send a chat message or MeetingProposal, updating turn-taking & broadcasting over WS',
        params: z.object({ id: z.string() }),
        body: z.object({
          text: z.string().min(1),
          bypassSafetyNudge: z.boolean().default(false),
          meetingProposal: z
            .object({
              type: z.enum(['COFFEE', 'VIDEO_CALL', 'FAMILY_INTRO']),
              dateLabel: z.string(),
              location: z.string(),
            })
            .optional(),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const conv = await prisma.conversation.findUnique({ where: { id: request.params.id } });
      if (!conv || conv.closedAt || (conv.participantAId !== userId && conv.participantBId !== userId)) {
        return reply.code(404).send({ error: 'ConversationNotFoundOrClosed' });
      }

      const lower = request.body.text.toLowerCase();
      const hit = RISKY_KEYWORDS.find((kw) => lower.includes(kw));
      if (hit && !request.body.bypassSafetyNudge) {
        return reply.code(422).send({
          error: 'SafetyNudgeTriggered',
          keyword: hit,
          message: 'Message flagged by pre-send safety check. Pass bypassSafetyNudge=true to confirm.',
        });
      }

      const message = await prisma.chatMessage.create({
        data: {
          conversationId: conv.id,
          senderId: userId,
          text: request.body.text,
          meetingProposal: request.body.meetingProposal
            ? { create: request.body.meetingProposal }
            : undefined,
        },
        include: { meetingProposal: true },
      });

      await prisma.conversation.update({
        where: { id: conv.id },
        data: {
          lastTurnUserId: userId,
          turnState: 'THEIRS',
          lastMessageAt: new Date(),
        },
      });

      chatSocketHub.emitToUsers([conv.participantAId, conv.participantBId], 'message:new', {
        conversationId: conv.id,
        message,
        lastTurnUserId: userId,
      });

      return reply.code(201).send({ message });
    }
  );

  server.post(
    '/api/conversations/:id/meetings/:messageId/respond',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Chat'],
        summary: 'Accept or decline a meeting proposal',
        params: z.object({ id: z.string(), messageId: z.string() }),
        body: z.object({ status: z.enum(['ACCEPTED', 'DECLINED']) }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const conv = await prisma.conversation.findUnique({ where: { id: request.params.id } });
      if (!conv || (conv.participantAId !== userId && conv.participantBId !== userId)) {
        return reply.code(404).send({ error: 'ConversationNotFound' });
      }

      const updated = await prisma.meetingProposal.update({
        where: { messageId: request.params.messageId },
        data: { status: request.body.status },
      });

      chatSocketHub.emitToUsers([conv.participantAId, conv.participantBId], 'meeting:updated', {
        conversationId: conv.id,
        meetingProposal: updated,
      });

      return reply.send({ meetingProposal: updated });
    }
  );

  server.post(
    '/api/conversations/:id/we-met',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Chat'],
        summary: 'Record We Met outcome feedback',
        params: z.object({ id: z.string() }),
        body: z.object({ status: z.enum(['NOT_YET', 'MET_POSITIVE', 'MET_NO_SPARK']) }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const conv = await prisma.conversation.findUnique({ where: { id: request.params.id } });
      if (!conv || (conv.participantAId !== userId && conv.participantBId !== userId)) {
        return reply.code(404).send({ error: 'ConversationNotFound' });
      }

      const isA = conv.participantAId === userId;
      const updated = await prisma.conversation.update({
        where: { id: conv.id },
        data: isA ? { weMetStatusA: request.body.status } : { weMetStatusB: request.body.status },
      });
      return reply.send({ conversation: updated });
    }
  );

  server.post(
    '/api/conversations/:id/close',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Chat'],
        summary: 'Graceful Exit: archive conversation with respectful closing note',
        params: z.object({ id: z.string() }),
        body: z.object({ reason: z.string().min(2) }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const conv = await prisma.conversation.findUnique({
        where: { id: request.params.id },
        include: { participantA: { include: { profile: true } }, participantB: { include: { profile: true } } },
      });
      if (!conv || (conv.participantAId !== userId && conv.participantBId !== userId)) {
        return reply.code(404).send({ error: 'ConversationNotFound' });
      }

      const actor = conv.participantAId === userId ? conv.participantA : conv.participantB;
      const sysNote = SYSTEM_MESSAGES.gracefulExit(
        actor.profile?.name ?? 'Member',
        request.body.reason,
        actor.preferredLocale
      );

      const updated = await prisma.$transaction(async (tx) => {
        await tx.chatMessage.create({
          data: { conversationId: conv.id, isSystem: true, text: sysNote },
        });
        return tx.conversation.update({
          where: { id: conv.id },
          data: {
            closedById: userId,
            closedReason: request.body.reason,
            closedAt: new Date(),
          },
        });
      });

      chatSocketHub.emitToUsers([conv.participantAId, conv.participantBId], 'conversation:closed', {
        conversationId: conv.id,
        reason: request.body.reason,
      });

      return reply.send({ conversation: updated });
    }
  );
}
