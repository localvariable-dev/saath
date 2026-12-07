/** Authentication, JWT access/refresh rotation, locale persistence, and family co-manager routes. */
import crypto from 'node:crypto';
import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { env } from '../config/env.js';
import { notificationService } from '../services/notifications.js';
import { checkOtpRateLimit, storeOtpCode, verifyOtpCode } from '../services/redis.js';
import {
  generateRandomCode,
  getEffectiveUserId,
  hashToken,
  JwtPayload,
  requireAuth,
} from '../utils/auth.js';

export async function authRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  app.get('/api/auth/email-template/otp', async (_request, reply) => {
    reply.type('text/html; charset=utf-8');
    return reply.send(`<!doctype html>
<html lang="en">
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #FAF7F2; color: #1F1A17; padding: 32px;">
    <div style="max-width: 480px; margin: 0 auto; background: #FFFFFF; border: 1px solid #EAE2D6; border-radius: 16px; padding: 28px;">
      <h2 style="margin: 0 0 8px; color: #8B2635;">Saath (साथ)</h2>
      <p style="margin: 0 0 18px; color: #4A413B; font-size: 15px;">
        Use this 6-digit verification code to sign in:
      </p>
      <div style="background: #F4EFE6; border-radius: 12px; padding: 16px; text-align: center; font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #1F1A17;">
        {{ .Token }}
      </div>
      <p style="margin: 18px 0 0; color: #6B615A; font-size: 13px;">
        This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.
      </p>
    </div>
  </body>
</html>`);
  });

  server.post(
    '/api/auth/otp/request',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Request mobile SMS or email OTP',
        body: z.object({
          identifier: z.string().min(4),
          locale: z.enum(['mr', 'en']).default('mr'),
        }),
        response: {
          200: z.object({ ok: z.boolean(), channel: z.enum(['sms', 'email']), expiresInSeconds: z.number() }),
          429: z.object({ error: z.string(), message: z.string() }),
          502: z.object({ error: z.string(), message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const { identifier, locale } = request.body;
      const rl = await checkOtpRateLimit(identifier);
      if (!rl.allowed) {
        return reply.code(429).send({
          error: 'TooManyRequests',
          message:
            locale === 'mr'
              ? 'खूप वेळा OTP मागवला गेला आहे. कृपया १५ मिनिटांनी पुन्हा प्रयत्न करा.'
              : 'Too many OTP requests. Please try again in 15 minutes.',
        });
      }

      const isEmail = identifier.includes('@');
      if (isEmail && env.EMAIL_PROVIDER === 'supabase' && env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        const baseUrl = env.SUPABASE_URL.replace(/\/$/, '');
        const supaRes = await fetch(`${baseUrl}/auth/v1/otp`, {
          method: 'POST',
          headers: {
            apikey: env.SUPABASE_SERVICE_ROLE_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: identifier, create_user: true }),
        });
        if (!supaRes.ok) {
          const errText = await supaRes.text().catch(() => '');
          request.log.error({ status: supaRes.status, errText }, 'Supabase /auth/v1/otp failed');
          if (supaRes.status === 429) {
            return reply.code(429).send({
              error: 'TooManyRequests',
              message:
                locale === 'mr'
                  ? 'OTP आधीच पाठवला आहे. कृपया ६० सेकंदांनी पुन्हा प्रयत्न करा.'
                  : 'OTP already sent. Please wait 60 seconds before requesting another.',
            });
          }
          return reply.code(502).send({
            error: 'SupabaseOtpFailed',
            message:
              locale === 'mr'
                ? 'ईमेल OTP पाठवण्यात अडचण आली. कृपया पुन्हा प्रयत्न करा.'
                : 'Failed to send email OTP via Supabase.',
          });
        }
        return reply.send({ ok: true, channel: 'email', expiresInSeconds: 600 });
      }

      const code = generateRandomCode(6);
      await storeOtpCode(identifier, code);
      if (isEmail) {
        await notificationService.sendOtpEmail(identifier, code, locale);
      } else {
        await notificationService.sendOtpSms(identifier, code, locale);
      }

      return reply.send({ ok: true, channel: isEmail ? 'email' : 'sms', expiresInSeconds: 600 });
    }
  );

  async function upsertUserAndIssueSession(params: {
    email: string | null;
    phone: string | null;
    emailVerified: boolean;
    phoneVerified: boolean;
    preferredLocale: 'mr' | 'en';
    actingForUserId?: string;
  }) {
    const { email, phone, emailVerified, phoneVerified, preferredLocale, actingForUserId } = params;
    const orFilters = [...(email ? [{ email }] : []), ...(phone ? [{ phone }] : [])];
    let user = await prisma.user.findFirst({
      where: orFilters.length > 1 ? { OR: orFilters } : orFilters[0],
      include: { profile: true, subscription: true },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          phone,
          emailVerified,
          phoneVerified,
          preferredLocale,
          subscription: {
            create: { tier: 'FREE', dailyIntroLimit: 6, priorityNotesLimit: 2 },
          },
          preferences: {
            create: {
              ageMin: 24,
              ageMax: 34,
              cities: ['पुणे', 'मुंबई', 'नाशिक'],
              faiths: ['हिंदू'],
              subCommunities: [],
              diets: ['VEGETARIAN'],
              verifiedOnly: true,
            },
          },
        },
        include: { profile: true, subscription: true },
      });
    } else if (user.preferredLocale !== preferredLocale) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { preferredLocale },
        include: { profile: true, subscription: true },
      });
    }

    let payload: JwtPayload = { sub: user.id, role: 'user' };
    if (actingForUserId && actingForUserId !== user.id) {
      const access = await prisma.coManagerAccess.findFirst({
        where: { ownerId: actingForUserId, managerId: user.id },
      });
      if (!access) {
        return { error: 'Forbidden' as const };
      }
      payload = { sub: user.id, role: 'co_manager', actingForUserId };
    }

    const accessToken = app.jwt.sign(payload);
    const rawRefresh = crypto.randomBytes(40).toString('hex');
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(rawRefresh),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      session: {
        accessToken,
        refreshToken: rawRefresh,
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          preferredLocale: user.preferredLocale,
          hasProfile: Boolean(user.profile),
          membership: user.subscription?.tier ?? 'FREE',
        },
      },
    };
  }

  server.post(
    '/api/auth/otp/verify',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Verify OTP and issue JWT access + refresh tokens',
        body: z.object({
          identifier: z.string().min(4),
          code: z.string().min(4).max(8),
          preferredLocale: z.enum(['mr', 'en']).default('mr'),
          actingForUserId: z.string().optional(),
        }),
      },
    },
    async (request, reply) => {
      const { identifier, code, preferredLocale, actingForUserId } = request.body;
      const isEmail = identifier.includes('@');

      if (isEmail && env.EMAIL_PROVIDER === 'supabase' && env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        const baseUrl = env.SUPABASE_URL.replace(/\/$/, '');
        const verifyRes = await fetch(`${baseUrl}/auth/v1/verify`, {
          method: 'POST',
          headers: {
            apikey: env.SUPABASE_SERVICE_ROLE_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: identifier, token: code, type: 'email' }),
        });
        if (!verifyRes.ok) {
          return reply.code(401).send({ error: 'InvalidOtp', message: 'Invalid or expired OTP code' });
        }
      } else {
        const valid = await verifyOtpCode(identifier, code);
        if (!valid) {
          return reply.code(401).send({ error: 'InvalidOtp', message: 'Invalid or expired OTP code' });
        }
      }

      const result = await upsertUserAndIssueSession({
        email: isEmail ? identifier : null,
        phone: isEmail ? null : identifier,
        emailVerified: isEmail,
        phoneVerified: !isEmail,
        preferredLocale,
        actingForUserId,
      });

      if ('error' in result) {
        return reply.code(403).send({ error: 'Forbidden', message: 'No co-manager access granted' });
      }
      return reply.send(result.session);
    }
  );

  server.post(
    '/api/auth/supabase/exchange',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Exchange a Supabase Auth access token (OAuth / Magic Link / Phone OTP) for Saath JWT tokens',
        body: z.object({
          supabaseAccessToken: z.string().min(10),
          preferredLocale: z.enum(['mr', 'en']).default('mr'),
          actingForUserId: z.string().optional(),
        }),
      },
    },
    async (request, reply) => {
      if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
        return reply.code(501).send({
          error: 'SupabaseNotConfigured',
          message: 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured',
        });
      }

      const baseUrl = env.SUPABASE_URL.replace(/\/$/, '');
      const authRes = await fetch(`${baseUrl}/auth/v1/user`, {
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${request.body.supabaseAccessToken}`,
        },
      });
      if (!authRes.ok) {
        return reply.code(401).send({
          error: 'InvalidSupabaseToken',
          message: 'Supabase Auth token could not be verified',
        });
      }

      const supaUser = (await authRes.json()) as {
        email?: string;
        phone?: string;
        email_confirmed_at?: string | null;
        phone_confirmed_at?: string | null;
      };
      if (!supaUser.email && !supaUser.phone) {
        return reply.code(400).send({
          error: 'MissingIdentifier',
          message: 'Supabase user must have an email or phone number',
        });
      }

      const result = await upsertUserAndIssueSession({
        email: supaUser.email ?? null,
        phone: supaUser.phone ?? null,
        emailVerified: Boolean(supaUser.email_confirmed_at),
        phoneVerified: Boolean(supaUser.phone_confirmed_at),
        preferredLocale: request.body.preferredLocale,
        actingForUserId: request.body.actingForUserId,
      });

      if ('error' in result) {
        return reply.code(403).send({ error: 'Forbidden', message: 'No co-manager access granted' });
      }
      return reply.send(result.session);
    }
  );

  server.post(
    '/api/auth/refresh',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Rotate refresh token and issue new access token',
        body: z.object({ refreshToken: z.string().min(10) }),
      },
    },
    async (request, reply) => {
      const { refreshToken } = request.body;
      const tokenHash = hashToken(refreshToken);
      const record = await prisma.refreshToken.findUnique({ where: { tokenHash } });
      if (!record || record.revokedAt || record.expiresAt < new Date()) {
        return reply.code(401).send({ error: 'InvalidRefreshToken' });
      }

      await prisma.refreshToken.update({
        where: { id: record.id },
        data: { revokedAt: new Date() },
      });

      const nextRawRefresh = crypto.randomBytes(40).toString('hex');
      await prisma.refreshToken.create({
        data: {
          userId: record.userId,
          tokenHash: hashToken(nextRawRefresh),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });

      const accessToken = app.jwt.sign({ sub: record.userId, role: 'user' } satisfies JwtPayload);
      return reply.send({ accessToken, refreshToken: nextRawRefresh });
    }
  );

  server.post(
    '/api/auth/logout',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Auth'],
        summary: 'Revoke refresh token',
        body: z.object({ refreshToken: z.string().optional() }),
      },
    },
    async (request, reply) => {
      const { refreshToken } = request.body;
      if (refreshToken) {
        await prisma.refreshToken.updateMany({
          where: { tokenHash: hashToken(refreshToken) },
          data: { revokedAt: new Date() },
        });
      }
      return reply.send({ ok: true });
    }
  );

  server.patch(
    '/api/auth/locale',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Auth'],
        summary: 'Persist preferredLocale (mr | en) for user',
        body: z.object({ preferredLocale: z.enum(['mr', 'en']) }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const user = await prisma.user.update({
        where: { id: userId },
        data: { preferredLocale: request.body.preferredLocale },
        select: { id: true, preferredLocale: true },
      });
      return reply.send(user);
    }
  );

  server.get(
    '/api/auth/co-managers',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Auth'],
        summary: 'List family co-managers with account permissions',
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const list = await prisma.coManagerAccess.findMany({
        where: { ownerId: userId },
      });
      return reply.send({ coManagers: list });
    }
  );

  server.post(
    '/api/auth/co-managers',
    {
      preHandler: [requireAuth],
      schema: {
        tags: ['Auth'],
        summary: 'Invite a parent, sibling, or close friend as co-manager',
        body: z.object({
          inviteEmail: z.string().email().optional(),
          invitePhone: z.string().min(6).optional(),
          role: z.enum(['SELF', 'PARENT_GUARDIAN', 'SIBLING', 'CLOSE_FRIEND']),
          canRespond: z.boolean().default(false),
        }),
      },
    },
    async (request, reply) => {
      const userId = getEffectiveUserId(request);
      const { inviteEmail, invitePhone, role, canRespond } = request.body;
      if (!inviteEmail && !invitePhone) {
        return reply.code(400).send({ error: 'Invite contact email or phone is required' });
      }
      const manager = await prisma.user.findFirst({
        where: inviteEmail ? { email: inviteEmail } : { phone: invitePhone },
      });
      const created = await prisma.coManagerAccess.create({
        data: {
          ownerId: userId,
          managerId: manager?.id ?? null,
          inviteEmail,
          invitePhone,
          role,
          canRespond,
          acceptedAt: manager ? new Date() : null,
        },
      });
      return reply.code(201).send(created);
    }
  );
}
