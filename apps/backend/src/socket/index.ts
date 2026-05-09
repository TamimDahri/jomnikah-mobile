import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { Message } from '../models/Message';
import { Match } from '../models/Match';
import { User } from '../models/User';
import { translateToAll } from '../services/translation';
import { SupportedLanguage } from '@jomnikah/shared';

export function initSocket(io: Server): void {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('No token'));
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as { userId: string };
      (socket as any).userId = decoded.userId;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = (socket as any).userId as string;

    socket.on('join_match', (matchId: string) => {
      socket.join(`match_${matchId}`);
    });

    socket.on('send_message', async (data: {
      matchId: string;
      content: string;
      originalLanguage: SupportedLanguage;
    }) => {
      try {
        const match = await Match.findById(data.matchId);
        if (!match || match.status !== 'accepted') return;

        const user = await User.findById(userId);
        if (!user || !user.hasFeature('chat')) {
          socket.emit('error', { message: 'Chat subscription required', upgradeRequired: true });
          return;
        }

        const translations = await translateToAll(data.content, data.originalLanguage);

        const message = await Message.create({
          matchId: data.matchId,
          senderId: userId,
          content: data.content,
          originalLanguage: data.originalLanguage,
          translations,
        });

        io.to(`match_${data.matchId}`).emit('new_message', message);
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('mark_read', async (matchId: string) => {
      await Message.updateMany(
        { matchId, senderId: { $ne: userId }, read: false },
        { read: true }
      );
      socket.to(`match_${matchId}`).emit('messages_read', { matchId });
    });

    socket.on('typing', (matchId: string) => {
      socket.to(`match_${matchId}`).emit('user_typing', { userId, matchId });
    });

    socket.on('disconnect', () => {
      User.findByIdAndUpdate(userId, { lastSeen: new Date() }).exec();
    });
  });
}
