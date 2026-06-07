import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import env from './config/env';
import passport from './config/passport';
import routes from './routes/index';
import { errorHandler } from './middlewares/error-handler';
import { generalLimiter, apiLimiter } from './middlewares/rate-limiter';
import { logger } from './utils/logger';
import { startJobs, stopJobs } from './jobs/index';
import prisma from './config/database';
import jwt from 'jsonwebtoken';

const app = express();
const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: env.FRONTEND_URL,
    credentials: true,
  },
});

app.use(helmet());
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('combined', { stream: { write: (message: string) => logger.info(message.trim()) } }));
app.use(passport.initialize());

app.use(generalLimiter);
app.use('/api/', apiLimiter);
app.use('/api', routes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (token) {
    try {
      const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as any;
      (socket as any).user = decoded;
    } catch {
      // Allow connection without auth for public rooms
    }
  }
  next();
});

io.on('connection', (socket) => {
  const user = (socket as any).user;
  if (user) {
    socket.join(`user:${user.userId}`);
    logger.info(`User ${user.userId} connected via socket`);
  }

  socket.on('join:conversation', (conversationId: string) => {
    socket.join(`conversation:${conversationId}`);
  });

  socket.on('leave:conversation', (conversationId: string) => {
    socket.leave(`conversation:${conversationId}`);
  });

  socket.on('disconnect', () => {
    if (user) {
      logger.info(`User ${user.userId} disconnected`);
    }
  });
});

export { io };

async function start(): Promise<void> {
  try {
    await prisma.$connect();
    logger.info('Database connected');

    startJobs();

    httpServer.listen(env.PORT, () => {
      logger.info(`API server running on port ${env.PORT}`);
      logger.info(`Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

async function shutdown(): Promise<void> {
  logger.info('Shutting down gracefully...');

  stopJobs();
  io.close();
  httpServer.close();

  await prisma.$disconnect();
  logger.info('Database disconnected');

  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

process.on('unhandledRejection', (reason: Error) => {
  logger.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

start();

export default app;
