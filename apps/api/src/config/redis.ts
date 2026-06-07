import Redis from 'ioredis';
import env from './env';
import { logger } from '../utils/logger';

let redis: Redis | null = null;

try {
  redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      if (times > 3) {
        logger.error('Redis connection failed after 3 retries');
        return null;
      }
      return Math.min(times * 200, 2000);
    },
    lazyConnect: true,
  });

  redis.on('connect', () => {
    logger.info('Redis connected');
  });

  redis.on('error', (err) => {
    logger.error('Redis error:', err);
  });
} catch (error) {
  logger.warn('Redis not available, running without cache');
}

export async function getRedisClient(): Promise<Redis | null> {
  if (redis && !redis.status.includes('ready')) {
    try {
      await redis.connect();
    } catch {
      return null;
    }
  }
  return redis;
}

export default redis;
