import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/email',
})
export class EmailGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(EmailGateway.name);
  private readonly userSockets = new Map<string, Set<string>>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: this.config.get<string>('jwt.accessSecret'),
      }) as { sub: string };

      client.data.userId = payload.sub;
      if (!this.userSockets.has(payload.sub)) {
        this.userSockets.set(payload.sub, new Set());
      }
      this.userSockets.get(payload.sub)!.add(client.id);
      client.join(`user:${payload.sub}`);
      this.logger.log(`Client connected: ${client.id} (user: ${payload.sub})`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket): void {
    const userId = client.data.userId as string | undefined;
    if (userId) {
      this.userSockets.get(userId)?.delete(client.id);
      if (this.userSockets.get(userId)?.size === 0) {
        this.userSockets.delete(userId);
      }
    }
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('subscribeThread')
  handleSubscribeThread(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { threadId: string },
  ): void {
    client.join(`thread:${data.threadId}`);
  }

  @SubscribeMessage('unsubscribeThread')
  handleUnsubscribeThread(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { threadId: string },
  ): void {
    client.leave(`thread:${data.threadId}`);
  }

  emitNewEmail(userId: string, message: unknown): void {
    this.server.to(`user:${userId}`).emit('newEmail', message);
  }

  emitThreadUpdated(userId: string, threadId: string, thread?: unknown): void {
    this.server.to(`user:${userId}`).emit('threadUpdated', { threadId, thread });
    this.server.to(`thread:${threadId}`).emit('threadUpdated', { threadId, thread });
  }

  emitSyncStatus(userId: string, accountId: string, status: string, error?: string): void {
    this.server.to(`user:${userId}`).emit('syncStatusChanged', {
      accountId,
      status,
      lastSyncAt: new Date(),
      error,
    });
  }

  emitNotification(userId: string, notification: unknown): void {
    this.server.to(`user:${userId}`).emit('notificationReceived', notification);
  }
}
