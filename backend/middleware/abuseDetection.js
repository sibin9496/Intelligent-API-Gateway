import { addNotification } from '../utils/notificationHelper.js';

const failedAttempts = new Map(); // IP -> { count, last }

export const abuseDetection = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const record = failedAttempts.get(ip) || { count: 0, last: now };

  // Reset after 1 hour
  if (now - record.last > 3600000) {
    record.count = 0;
  }

  // Attach a method to increment on failure
  req.incrementAbuse = () => {
    record.count++;
    record.last = now;
    failedAttempts.set(ip, record);
    
    // Calculate real-time score based on frequency
    req.abuseScore = (req.abuseScore || 0) + (record.count * 10);

    if (record.count > 10) {
      // Block this request immediately
      console.warn(`⚠️ Blocking IP ${ip} due to abusive behavior (${record.count} attempts)`);
      
      addNotification(
        'High Abuse Score Alert',
        `Access blocked for IP ${ip}. Calculated Abuse Score: ${req.abuseScore}. Excessive unauthorized attempts.`,
        'warning'
      );

      res.status(429).json({ 
        message: 'Too many failed attempts. Your IP has been temporarily blocked.',
        retryAfter: 3600,
        abuseScore: req.abuseScore
      });
      return true; // indicates blocked
    }
    return false;
  };

  // Base score for every request
  req.abuseScore = (record.count > 0) ? (record.count * 2) : 0;
  
  next();
};