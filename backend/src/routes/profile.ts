/** Profile CRUD, Marathi cultural fields, S3/R2 photo presigning, preferences, and Family Biodata Card endpoints. */
import crypto from 'node:crypto';
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { createSignedUploadUrl, resolvePhotoUrlForViewer } from '../services/storage.js';
import { getEffectiveUserId, requireAuth } from '../utils/auth.js';

const profilePayloadSchema = z.object({
  name: z.string().min(2),
  nameEn: z.string().optional(),
  age: z.number().int().min(18).max(80),
  gender: z.string(),
  height: z.string(),
  city: z.string(),
  cityEn: z.string().optional(),
  hometown: z.string(),
  hometownEn: z.string().optional(),
  relocation: z
    .enum(['OPEN_TO_RELOCATE', 'PREFER_SAME_CITY', 'FLEXIBLE_GLOBALLY'])
    .default('OPEN_TO_RELOCATE'),
  managedBy: z.enum(['SELF', 'PARENT_GUARDIAN', 'SIBLING', 'CLOSE_FRIEND']).default('SELF'),
  timeline: z
    .enum(['WITHIN_6_MONTHS', 'WITHIN_1_YEAR', 'ONE_TO_TWO_YEARS', 'GETTING_TO_KNOW_FIRST'])
    .default('WITHIN_1_YEAR'),
  faith: z.string(),
  community: z.string(),
  subCommunity: z.string().optional(),
  gotra: z.string().optional(),
  rashi: z.string().optional(),
  nakshatra: z.string().optional(),
  manglik: z.enum(['NO', 'YES', 'ANSHIK', 'DO_NOT_BELIEVE']).optional(),
  nativePlace: z.string().optional(),
  mamakul: z.string().optional(),
  familyBackground: z
    .object({
      fatherOccupation: z.string().optional(),
      motherOccupation: z.string().optional(),
      siblings: z.string().optional(),
      familyValues: z.enum(['TRADITIONAL', 'MODERATE', 'PROGRESSIVE']).optional(),
    })
    .optional(),
  annualIncomeRange: z.string().optional(),
  motherTongue: z.string().default('मराठी'),
  education: z.string(),
  profession: z.string(),
  company: z.string(),
  diet: z.enum(['VEGETARIAN', 'EGGETARIAN', 'NON_VEGETARIAN', 'VEGAN', 'JAIN']).default('VEGETARIAN'),
  habits: z.string(),
  privacyMode: z
    .enum(['OPEN_TO_VERIFIED', 'BLURRED_UNTIL_INTEREST', 'DISCREET_NO_PUBLIC_SEARCH'])
    .default('OPEN_TO_VERIFIED'),
  matchNote: z.string().optional(),
  matchNoteEn: z.string().optional(),
  prompts: z
    .array(
      z.object({
        category: z.enum(['VALUES', 'LIFESTYLE', 'FAMILY', 'FUTURE']),
        question: z.string(),
        questionEn: z.string().optional(),
        answer: z.string(),
        answerEn: z.string().optional(),
      })
    )
    .optional(),
});

export async function profileRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    '/api/prompts/templates',
    {
      schema: {
        tags: ['Profile'],
        summary: 'Fetch bilingual (mr / en) prompt templates',
      },
    },
    async (_request, reply) => {
      const templates = await prisma.promptTemplate.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      });
      return reply.send({ templates });
    }
  );

  server.get(
    '/api/profile/me',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Profile'],
        summary: 'Get authenticated user profile, preferences, and subscription',
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          profile: {
            include: {
              photos: { orderBy: { sortOrder: 'asc' } },
              prompts: { orderBy: { sortOrder: 'asc' } },
              familyTake: true,
            },
          },
          preferences: true,
          subscription: true,
        },
      });
      if (!user) return reply.code(404).send({ error: 'UserNotFound' });
      return reply.send(user);
    }
  );

  server.put(
    '/api/profile/me',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Profile'],
        summary: 'Create or update user profile with Marathi cultural fields and prompts',
        body: profilePayloadSchema,
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const { prompts, familyBackground, ...rest } = request.body;

      const profile = await prisma.profile.upsert({
        where: { userId },
        update: {
          ...rest,
          familyBackground: familyBackground ?? undefined,
          lastActiveAt: new Date(),
        },
        create: {
          userId,
          ...rest,
          familyBackground: familyBackground ?? undefined,
        },
      });

      if (prompts) {
        await prisma.promptItem.deleteMany({ where: { profileId: profile.id } });
        if (prompts.length > 0) {
          await prisma.promptItem.createMany({
            data: prompts.map((p, idx) => ({
              profileId: profile.id,
              category: p.category,
              question: p.question,
              questionEn: p.questionEn,
              answer: p.answer,
              answerEn: p.answerEn,
              sortOrder: idx,
            })),
          });
        }
      }

      const full = await prisma.profile.findUnique({
        where: { id: profile.id },
        include: { photos: true, prompts: true, familyTake: true },
      });
      return reply.send({ profile: full });
    }
  );

  server.put(
    '/api/profile/preferences',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Profile'],
        summary: 'Update partner preferences',
        body: z.object({
          ageMin: z.number().int().min(18).max(75),
          ageMax: z.number().int().min(18).max(80),
          cities: z.array(z.string()),
          faiths: z.array(z.string()),
          subCommunities: z.array(z.string()).default([]),
          diets: z.array(z.enum(['VEGETARIAN', 'EGGETARIAN', 'NON_VEGETARIAN', 'VEGAN', 'JAIN'])),
          manglikPreference: z.string().default('Any'),
          familyValues: z.array(z.enum(['TRADITIONAL', 'MODERATE', 'PROGRESSIVE'])).default([]),
          minIncomeRange: z.string().optional(),
          verifiedOnly: z.boolean(),
          timeline: z.string(),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const prefs = await prisma.partnerPreferences.upsert({
        where: { userId },
        update: request.body,
        create: { userId, ...request.body },
      });
      return reply.send({ preferences: prefs });
    }
  );

  server.post(
    '/api/profile/photos/presign',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Profile'],
        summary: 'Get S3 / Cloudflare R2 signed upload URL for a profile photo',
        body: z.object({
          filename: z.string().min(1),
          contentType: z.string().default('image/jpeg'),
          caption: z.string().default(''),
          captionEn: z.string().optional(),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const profile = await prisma.profile.findUnique({ where: { userId } });
      if (!profile) return reply.code(404).send({ error: 'ProfileNotFound' });

      const cleanName = request.body.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
      const objectKey = `profiles/${userId}/${Date.now()}-${cleanName}`;
      const signed = await createSignedUploadUrl(objectKey, request.body.contentType);

      const photo = await prisma.photoItem.create({
        data: {
          profileId: profile.id,
          objectKey,
          blurredKey: `${objectKey}-blur`,
          caption: request.body.caption,
          captionEn: request.body.captionEn,
        },
      });

      return reply.code(201).send({ ...signed, photo });
    }
  );

  server.post(
    '/api/profile/family-take/invite',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Profile'],
        summary: 'Generate an invite token for a family member or friend to add their Family Take',
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const profile = await prisma.profile.findUnique({ where: { userId } });
      if (!profile) return reply.code(404).send({ error: 'ProfileNotFound' });

      const inviteToken = crypto.randomBytes(16).toString('hex');
      const take = await prisma.familyTake.upsert({
        where: { profileId: profile.id },
        update: { inviteToken },
        create: {
          profileId: profile.id,
          authorName: '',
          relation: '',
          quote: '',
          inviteToken,
        },
      });

      return reply.send({ inviteToken: take.inviteToken });
    }
  );

  server.post(
    '/api/profile/family-take/:token',
    {
      schema: {
        tags: ['Profile'],
        summary: 'Submit a Family & Friends Take via shared invite token',
        params: z.object({ token: z.string() }),
        body: z.object({
          authorName: z.string().min(2),
          relation: z.string().min(2),
          quote: z.string().min(10),
          quoteEn: z.string().optional(),
        }),
      },
    },
    async (request, reply) => {
      const existing = await prisma.familyTake.findUnique({
        where: { inviteToken: request.params.token },
      });
      if (!existing) return reply.code(404).send({ error: 'InvalidInviteToken' });

      const updated = await prisma.familyTake.update({
        where: { id: existing.id },
        data: { ...request.body, inviteToken: null },
      });
      return reply.send({ familyTake: updated });
    }
  );

  server.post(
    '/api/profile/family-card',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Profile'],
        summary: 'Create an expiring shareable family-safe biodata card token',
        body: z.object({ expiresInHours: z.number().int().min(1).max(168).default(72) }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const token = crypto.randomBytes(20).toString('hex');
      const expiresAt = new Date(Date.now() + request.body.expiresInHours * 3600 * 1000);
      const created = await prisma.familyCardToken.create({
        data: { userId, token, expiresAt },
      });
      return reply.code(201).send({ token: created.token, expiresAt: created.expiresAt });
    }
  );

  server.get(
    '/api/family-card/:token',
    {
      schema: {
        tags: ['Profile'],
        summary: 'Public read-only family-safe biodata card respecting PrivacyMode',
        params: z.object({ token: z.string() }),
      },
    },
    async (request, reply) => {
      const record = await prisma.familyCardToken.findUnique({
        where: { token: request.params.token },
        include: {
          user: {
            include: {
              profile: {
                include: { photos: { orderBy: { sortOrder: 'asc' }, take: 1 } },
              },
            },
          },
        },
      });

      if (!record || record.expiresAt < new Date() || !record.user.profile) {
        return reply.code(404).send({ error: 'FamilyCardExpiredOrInvalid' });
      }

      const p = record.user.profile;
      const photo = p.photos[0]
        ? await resolvePhotoUrlForViewer({
            photo: p.photos[0],
            ownerPrivacyMode: p.privacyMode,
            hasMutualConnection: false,
          })
        : null;

      return reply.send({
        biodata: {
          name: p.name,
          nameEn: p.nameEn,
          age: p.age,
          height: p.height,
          education: p.education,
          profession: p.profession,
          company: p.company,
          annualIncomeRange: p.annualIncomeRange,
          city: p.city,
          nativePlace: p.nativePlace ?? p.hometown,
          mamakul: p.mamakul,
          faith: p.faith,
          community: p.community,
          subCommunity: p.subCommunity,
          gotra: p.gotra,
          rashi: p.rashi,
          nakshatra: p.nakshatra,
          manglik: p.manglik,
          diet: p.diet,
          familyBackground: p.familyBackground,
          verifiedId: p.verifiedId,
          verifiedWork: p.verifiedWork,
          privacyMode: p.privacyMode,
          photo,
        },
        expiresAt: record.expiresAt,
      });
    }
  );
}
