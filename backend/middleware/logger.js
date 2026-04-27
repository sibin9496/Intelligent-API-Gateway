import RequestLog from '../models/RequestLog.js';

export const logger = async (req, res, next) => {
  const start = Date.now();
  res.on('finish', async () => {
    try {
      const log = new RequestLog({
        method: req.method,
        url: req.originalUrl,
        apiKey: req.apiKey || 'none',
        userId: req.user?._id || null, // Convert 'guest' to null for ObjectId
        ip: req.ip || '127.0.0.1',
        statusCode: res.statusCode,
        responseTime: Date.now() - start,
        userAgent: req.headers['user-agent'] || 'Unknown',
        abuseScore: req.abuseScore || 0
      });

      await log.save();
    } catch (err) {
      console.error('Log save error to MongoDB:', err);
    }
  });
  next();
};