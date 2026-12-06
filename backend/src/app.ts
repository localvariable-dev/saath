/** Fastify application factory with Zod validation, JWT, rate-limiting, Swagger OpenAPI, and WebSockets. */
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import websocket from '@fastify/websocket';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
} from 'fastify-type-provider-zod';
import { env } from './config/env.js';
import { authRoutes } from './routes/auth.js';
import { profileRoutes } from './routes/profile.js';
import { discoverRoutes } from './routes/discover.js';
import { interestsRoutes } from './routes/interests.js';
import { chatRoutes } from './routes/chat.js';
import { safetyRoutes } from './routes/safety.js';
import { membershipRoutes } from './routes/membership.js';
import { registerChatWebSocket } from './ws/chatSocket.js';

export async function buildApp() {
  const app = Fastify({
    logger: env.NODE_ENV !== 'test',
  });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  await app.register(cors, {
    origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()),
    credentials: true,
  });

  await app.register(rateLimit, {
    max: 120,
    timeWindow: '1 minute',
  });

  await app.register(jwt, {
    secret: env.JWT_ACCESS_SECRET,
    sign: { expiresIn: env.JWT_ACCESS_TTL },
  });

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Saath Matrimony API',
        description:
          'Bilingual (Marathi + English) production API for Saath intentional matrimony platform.',
        version: '1.0.0',
      },
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
      },
    },
    transform: jsonSchemaTransform,
  });

  await app.register(swaggerUi, {
    routePrefix: '/docs',
  });

  await app.register(websocket);

  app.get('/health', async () => ({ ok: true, service: 'saath-backend', timestamp: new Date().toISOString() }));

  await app.register(authRoutes);
  await app.register(profileRoutes);
  await app.register(discoverRoutes);
  await app.register(interestsRoutes);
  await app.register(chatRoutes);
  await app.register(safetyRoutes);
  await app.register(membershipRoutes);
  await app.register(registerChatWebSocket);

  return app;
}
