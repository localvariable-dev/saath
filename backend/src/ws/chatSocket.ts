/** Real-time WebSocket hub for turn-taking chat, meeting proposals, and graceful exit events. */
import { FastifyInstance } from 'fastify';
import { JwtPayload } from '../utils/auth.js';

interface WsSocket {
  readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  on(event: string, listener: (...args: unknown[]) => void): void;
}

class ChatSocketHub {
  private connections = new Map<string, Set<WsSocket>>();

  register(userId: string, ws: WsSocket) {
    let set = this.connections.get(userId);
    if (!set) {
      set = new Set();
      this.connections.set(userId, set);
    }
    set.add(ws);
    ws.on('close', () => {
      set?.delete(ws);
      if (set?.size === 0) this.connections.delete(userId);
    });
  }

  emitToUsers(userIds: string[], event: string, payload: unknown) {
    const body = JSON.stringify({ event, payload, timestamp: new Date().toISOString() });
    for (const uid of userIds) {
      const sockets = this.connections.get(uid);
      if (!sockets) continue;
      for (const ws of sockets) {
        if (ws.readyState === 1) {
          ws.send(body);
        }
      }
    }
  }
}

export const chatSocketHub = new ChatSocketHub();

export async function registerChatWebSocket(app: FastifyInstance) {
  app.get('/api/ws/chat', { websocket: true }, async (socket, request) => {
    try {
      const token = (request.query as { token?: string }).token;
      if (!token) {
        socket.close(4001, 'Missing token');
        return;
      }
      const decoded = app.jwt.verify<JwtPayload>(token);
      const userId = decoded.actingForUserId || decoded.sub;
      chatSocketHub.register(userId, socket);
      socket.send(JSON.stringify({ event: 'connected', payload: { userId } }));

      socket.on('message', (raw: unknown) => {
        try {
          const text =
            typeof raw === 'string'
              ? raw
              : Buffer.isBuffer(raw)
              ? raw.toString()
              : String(raw);
          const parsed = JSON.parse(text) as { event?: string };
          if (parsed.event === 'ping') {
            socket.send(JSON.stringify({ event: 'pong' }));
          }
        } catch {
          // Ignore malformed client frames
        }
      });
    } catch {
      socket.close(4001, 'Invalid token');
    }
  });
}
