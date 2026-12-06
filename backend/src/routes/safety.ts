/** 3-layer verification pipeline, admin review, and Report & Block with automatic conversation closure. */
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { createSignedUploadUrl } from '../services/storage.js';
import { getEffectiveUserId, requireAdmin, requireAuth } from '../utils/auth.js';
import { chatSocketHub } from '../ws/chatSocket.js';

export async function safetyRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.post(
    '/api/verification/request',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Safety & Verification'],
        summary: 'Submit Govt ID, Work/Edu, or Selfie verification request with signed S3/R2 upload URL',
        body: z.object({
          kind: z.enum(['GOVT_ID', 'WORK_EDU', 'SELFIE']),
          filename: z.string().min(1),
          contentType: z.string().default('image/jpeg'),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const clean = request.body.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
      const documentKey = `verification/${userId}/${request.body.kind}/${Date.now()}-${clean}`;
      const signed = await createSignedUploadUrl(documentKey, request.body.contentType);

      const reqRecord = await prisma.verificationRequest.create({
        data: {
          userId,
          kind: request.body.kind,
          documentKey,
        },
      });

      return reply.code(201).send({ verificationRequest: reqRecord, uploadUrl: signed.uploadUrl });
    }
  );

  server.get(
    '/api/verification/status',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Safety & Verification'],
        summary: 'Get verification status for authenticated user',
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const [profile, requests] = await Promise.all([
        prisma.profile.findUnique({
          where: { userId },
          select: { verifiedId: true, verifiedWork: true, verifiedSelfie: true },
        }),
        prisma.verificationRequest.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' },
        }),
      ]);
      return reply.send({ flags: profile, requests });
    }
  );

  server.post(
    '/api/admin/verification/:id/review',
    {
      preHandler: [requireAdmin],
      schema: {
        tags: ['Admin'],
        summary: 'Approve or reject a verification request (requires x-admin-key header)',
        params: z.object({ id: z.string() }),
        body: z.object({
          decision: z.enum(['APPROVED', 'REJECTED']),
          reviewNote: z.string().optional(),
        }),
      },
    },
    async (request, reply) => {
      const existing = await prisma.verificationRequest.findUnique({
        where: { id: request.params.id },
      });
      if (!existing) return reply.code(404).send({ error: 'VerificationRequestNotFound' });

      const updated = await prisma.$transaction(async (tx) => {
        const reqRow = await tx.verificationRequest.update({
          where: { id: existing.id },
          data: {
            status: request.body.decision,
            reviewNote: request.body.reviewNote,
            reviewedAt: new Date(),
          },
        });

        if (request.body.decision === 'APPROVED') {
          const patch =
            existing.kind === 'GOVT_ID'
              ? { verifiedId: true }
              : existing.kind === 'WORK_EDU'
              ? { verifiedWork: true }
              : { verifiedSelfie: true };
          await tx.profile.updateMany({
            where: { userId: existing.userId },
            data: patch,
          });
        }
        return reqRow;
      });

      return reply.send({ verificationRequest: updated });
    }
  );

  server.post(
    '/api/safety/report',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Safety & Verification'],
        summary: 'Report & optionally block a user; automatically terminates active conversations',
        body: z.object({
          reportedUserId: z.string().min(1),
          reason: z.string().min(3),
          details: z.string().optional(),
          blockUser: z.boolean().default(true),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const { reportedUserId, reason, details, blockUser } = request.body;

      const report = await prisma.$transaction(async (tx) => {
        const created = await tx.reportBlock.create({
          data: {
            reporterId: userId,
            reportedUserId,
            reason,
            details,
            isBlocked: blockUser,
          },
        });

        if (blockUser) {
          await tx.conversation.updateMany({
            where: {
              closedAt: null,
              OR: [
                { participantAId: userId, participantBId: reportedUserId },
                { participantAId: reportedUserId, participantBId: userId },
              ],
            },
            data: {
              closedById: userId,
              closedReason: 'Closed due to safety block',
              closedAt: new Date(),
            },
          });

          await tx.interestItem.updateMany({
            where: {
              status: 'PENDING',
              OR: [
                { senderId: userId, receiverId: reportedUserId },
                { senderId: reportedUserId, receiverId: userId },
              ],
            },
            data: { status: 'DECLINED', respondedAt: new Date() },
          });
        }
        return created;
      });

      if (blockUser) {
        chatSocketHub.emitToUsers([userId, reportedUserId], 'conversation:closed', {
          reason: 'Safety block applied',
        });
      }

      return reply.code(201).send({ report });
    }
  );

  server.post(
    '/api/safety/block/:targetUserId',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Safety & Verification'],
        summary: 'Block a user directly',
        params: z.object({ targetUserId: z.string() }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const targetUserId = request.params.targetUserId;
      const created = await prisma.reportBlock.create({
        data: {
          reporterId: userId,
          reportedUserId: targetUserId,
          reason: 'User initiated block',
          isBlocked: true,
        },
      });
      await prisma.conversation.updateMany({
        where: {
          closedAt: null,
          OR: [
            { participantAId: userId, participantBId: targetUserId },
            { participantAId: targetUserId, participantBId: userId },
          ],
        },
        data: { closedById: userId, closedReason: 'Blocked', closedAt: new Date() },
      });
      return reply.code(201).send({ block: created });
    }
  );

  server.delete(
    '/api/safety/block/:targetUserId',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Safety & Verification'],
        summary: 'Unblock a user',
        params: z.object({ targetUserId: z.string() }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      await prisma.reportBlock.updateMany({
        where: { reporterId: userId, reportedUserId: request.params.targetUserId, isBlocked: true },
        data: { isBlocked: false },
      });
      return reply.send({ ok: true });
    }
  );
}
