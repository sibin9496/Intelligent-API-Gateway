import express from 'express';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { validateId } from '../middleware/errorMiddleware.js';
import {
  getMyApiKeys,
  createApiKeyRequest,
  regenerateApiKey,
  revokeApiKey,
  getAllApiKeys,
  updateApiKeyStatus,
  deleteApiKey
} from '../controllers/apiKeyController.js';

const router = express.Router();

// --- User Routes ---
router.get('/my',            protect, getMyApiKeys);
router.post('/',             protect, createApiKeyRequest);
router.post('/:id/regenerate', protect, validateId(), regenerateApiKey);
router.post('/:id/revoke',     protect, validateId(), revokeApiKey);
router.delete('/:id',        protect, validateId(), deleteApiKey);

// Admin routes moved to adminRoutes.js for better consolidation under /api/admin/keys

export default router;
