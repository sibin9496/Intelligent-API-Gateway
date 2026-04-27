import { client, isConnected } from '../config/redis.js';

export const rateLimiter = (maxRequests, windowSeconds) => {
  return async (req, res, next) => {
    if (!req.apiKey || !isConnected) {
      return next(); // skip if no API key or Redis not available
    }

    try {
      const key = `rate:${req.apiKey}`;
      const current = await client.incr(key);
      if (current === 1) await client.expire(key, windowSeconds);
      if (current > maxRequests) {
        return res.status(429).json({ message: 'Rate limit exceeded' });
      }
    } catch (error) {
      console.warn('⚠️ Rate limiter error, skipping:', error.message);
      // Continue without rate limiting if Redis fails
    }
    next();
  };
};