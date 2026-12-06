import crypto from 'node:crypto';
import { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../config/env.js';

export interface JwtPayload {
  sub: string;
  role?: 'user' | 'co_manager';
  actingForUserId?: string;
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateRandomCode(length = 6): string {
  const digits = '0123456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += digits[crypto.randomInt(0, digits.length)];
  }
  return out;
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
  } catch {
    return reply.code(401).send({ error: 'Unauthorized', message: 'Valid access token required' });
  }
}

export async function requireAdmin(request: FastifyRequest, reply: FastifyReply) {
  const key = request.headers['x-admin-key'];
  if (key !== env.ADMIN_API_KEY) {
    return reply.code(403).send({ error: 'Forbidden', message: 'Invalid admin API key' });
  }
}

export function getEffectiveUserId(request: FastifyRequest): string {
  const payload = request.user as JwtPayload;
  return payload.actingForUserId || payload.sub;
}
