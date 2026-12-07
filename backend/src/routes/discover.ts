/** Curated discovery feed, server-side compatibility scoring, privacy-safe photos, pass/undo, and shortlist. */
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { computeCompatibility } from '../services/matching.js';
import { getRemainingQuotas } from '../services/redis.js';
import { resolvePhotoUrlForViewer } from '../services/storage.js';
import { getEffectiveUserId, requireAuth } from '../utils/auth.js';

export async function discoverRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    '/api/discover',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Discover'],
        summary: 'Fetch curated introductions filtered by PartnerPreferences & PrivacyMode',
        querystring: z.object({
          q: z.string().trim().min(1).max(80).optional(),
          city: z.string().optional(),
          subCommunity: z.string().optional(),
          diet: z.enum(['VEGETARIAN', 'EGGETARIAN', 'NON_VEGETARIAN', 'VEGAN', 'JAIN']).optional(),
          verifiedOnly: z.coerce.boolean().optional(),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const viewer = await prisma.user.findUnique({
        where: { id: userId },
        include: { profile: true, preferences: true, subscription: true },
      });
      if (!viewer) return reply.code(404).send({ error: 'UserNotFound' });

      const prefs = viewer.preferences;
      const tier = viewer.subscription?.tier ?? 'FREE';
      const dailyLimit = viewer.subscription?.dailyIntroLimit ?? 6;
      const priorityLimit = viewer.subscription?.priorityNotesLimit ?? 1;
      const quotas = await getRemainingQuotas(userId, dailyLimit, priorityLimit);
      const hasPaidFilters = tier !== 'FREE';

      const [passed, sent, received, blocksA, blocksB, shortlists] = await Promise.all([
        prisma.discoverPass.findMany({ where: { ownerId: userId }, select: { targetId: true } }),
        prisma.interestItem.findMany({ where: { senderId: userId }, select: { receiverId: true } }),
        prisma.interestItem.findMany({ where: { receiverId: userId }, select: { senderId: true } }),
        prisma.reportBlock.findMany({
          where: { reporterId: userId, isBlocked: true },
          select: { reportedUserId: true },
        }),
        prisma.reportBlock.findMany({
          where: { reportedUserId: userId, isBlocked: true },
          select: { reporterId: true },
        }),
        prisma.shortlist.findMany({ where: { ownerId: userId }, select: { targetId: true } }),
      ]);

      const excludedIds = new Set<string>([
        userId,
        ...passed.map((x) => x.targetId),
        ...sent.map((x) => x.receiverId),
        ...received.map((x) => x.senderId),
        ...blocksA.map((x) => x.reportedUserId),
        ...blocksB.map((x) => x.reporterId),
      ]);

      const mustBeVerified = request.query.verifiedOnly ?? prefs?.verifiedOnly ?? false;
      const viewerGender = viewer.profile?.gender;
      const targetGender =
        viewerGender === 'Man' ? 'Woman' : viewerGender === 'Woman' ? 'Man' : undefined;

      const searchTerm = request.query.q;
      const candidates = await prisma.profile.findMany({
        where: {
          userId: { notIn: Array.from(excludedIds) },
          privacyMode: { not: 'DISCREET_NO_PUBLIC_SEARCH' },
          ...(targetGender ? { gender: targetGender } : {}),
          age: prefs ? { gte: prefs.ageMin, lte: prefs.ageMax } : undefined,
          city: request.query.city || undefined,
          subCommunity: hasPaidFilters ? request.query.subCommunity || undefined : undefined,
          diet: hasPaidFilters
            ? request.query.diet || (prefs?.diets?.length ? { in: prefs.diets } : undefined)
            : undefined,
          ...(mustBeVerified ? { verifiedId: true, verifiedWork: true } : {}),
          ...(searchTerm
            ? {
                OR: [
                  { name: { contains: searchTerm, mode: 'insensitive' } },
                  { nameEn: { contains: searchTerm, mode: 'insensitive' } },
                  { city: { contains: searchTerm, mode: 'insensitive' } },
                  { cityEn: { contains: searchTerm, mode: 'insensitive' } },
                  { profession: { contains: searchTerm, mode: 'insensitive' } },
                  { company: { contains: searchTerm, mode: 'insensitive' } },
                  { education: { contains: searchTerm, mode: 'insensitive' } },
                  { community: { contains: searchTerm, mode: 'insensitive' } },
                  { subCommunity: { contains: searchTerm, mode: 'insensitive' } },
                  { gotra: { contains: searchTerm, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        include: {
          photos: { orderBy: { sortOrder: 'asc' } },
          prompts: { orderBy: { sortOrder: 'asc' } },
          familyTake: true,
        },
        take: dailyLimit,
      });

      const enriched = await Promise.all(
        candidates.map(async (c) => {
          const { compatibilityScore, sharedGround } = computeCompatibility(
            viewer.profile,
            prefs,
            c,
            viewer.preferredLocale
          );
          const resolvedPhotos = await Promise.all(
            c.photos.map(async (ph) => {
              const resolved = await resolvePhotoUrlForViewer({
                photo: ph,
                ownerPrivacyMode: c.privacyMode,
                hasMutualConnection: false,
              });
              return {
                id: ph.id,
                url: resolved.url,
                isBlurred: resolved.isBlurred,
                caption: viewer.preferredLocale === 'en' && ph.captionEn ? ph.captionEn : ph.caption,
              };
            })
          );
          return {
            ...c,
            compatibilityScore,
            sharedGround,
            photos: resolvedPhotos,
            isShortlisted: shortlists.some((s) => s.targetId === c.userId),
          };
        })
      );

      enriched.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

      return reply.send({
        profiles: enriched,
        quotas,
      });
    }
  );

  server.post(
    '/api/discover/:profileUserId/pass',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Discover'],
        summary: 'Pass on a profile in discovery',
        params: z.object({ profileUserId: z.string() }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      await prisma.discoverPass.upsert({
        where: {
          ownerId_targetId: { ownerId: userId, targetId: request.params.profileUserId },
        },
        update: {},
        create: { ownerId: userId, targetId: request.params.profileUserId },
      });
      return reply.send({ ok: true });
    }
  );

  server.delete(
    '/api/discover/:profileUserId/pass',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Discover'],
        summary: 'Undo pass on a profile',
        params: z.object({ profileUserId: z.string() }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      await prisma.discoverPass.deleteMany({
        where: { ownerId: userId, targetId: request.params.profileUserId },
      });
      return reply.send({ ok: true });
    }
  );

  server.post(
    '/api/shortlist/:profileUserId',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Discover'],
        summary: 'Toggle shortlist bookmark on a profile',
        params: z.object({ profileUserId: z.string() }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const targetId = request.params.profileUserId;
      const existing = await prisma.shortlist.findUnique({
        where: { ownerId_targetId: { ownerId: userId, targetId } },
      });
      if (existing) {
        await prisma.shortlist.delete({ where: { id: existing.id } });
        return reply.send({ shortlisted: false });
      }
      await prisma.shortlist.create({ data: { ownerId: userId, targetId } });
      return reply.send({ shortlisted: true });
    }
  );

  server.get(
    '/api/shortlist',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Discover'],
        summary: 'List all shortlisted profiles',
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const items = await prisma.shortlist.findMany({
        where: { ownerId: userId },
        include: {
          target: {
            include: {
              profile: { include: { photos: { orderBy: { sortOrder: 'asc' }, take: 1 } } },
            },
          },
        },
      });
      return reply.send({
        shortlisted: items.map((i) => i.target.profile).filter(Boolean),
      });
    }
  );
}
