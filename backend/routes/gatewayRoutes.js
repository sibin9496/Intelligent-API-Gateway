import express from 'express';
import { validateApiKey, proxyRequest } from '../controllers/gatewayController.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { logger } from '../middleware/logger.js';
import { abuseDetection } from '../middleware/abuseDetection.js';

const router = express.Router();

// Apply middleware to all gateway routes in the order from project diagram
router.use(validateApiKey);
router.use(rateLimiter(100, 60)); // 100 requests per minute
router.use(abuseDetection);
router.use(logger);

// Catch-all for any service path
router.all('/:service/*', proxyRequest);

export default router;