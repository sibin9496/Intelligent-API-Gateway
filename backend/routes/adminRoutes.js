import express from 'express';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { validateId } from '../middleware/errorMiddleware.js';
import {
  getDashboardStats,
  getLogs,
  createOption,
  getOptions,
  updateOption,
  deleteOption,
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  deleteUser,
  getUserInsights,
  notifyUser,
  impersonateUser,
  getResponses,
  getSentNotifications,
  getSubscriptions,
} from '../controllers/adminController.js';
import {
  getAllApiKeys,
  updateApiKeyStatus,
  regenerateApiKey,
  revokeApiKey
} from '../controllers/apiKeyController.js';
const router = express.Router();

router.use(protect, adminOnly);

// Dashboard
router.get('/stats', getDashboardStats);
router.get('/logs', getLogs);

// Options Management
router.post('/options', createOption);
router.get('/options', getOptions);
router.put('/options/:id', validateId(), updateOption);
router.delete('/options/:id', validateId(), deleteOption);

// Users Management
router.post('/users', createUser);
router.get('/users', getAllUsers);
router.get('/users/:id', validateId(), getUserById);
router.put('/users/:id', validateId(), updateUser);
router.patch('/users/:id/status', validateId(), updateUserStatus);
router.delete('/users/:id', validateId(), deleteUser);
router.get('/users/:id/insights', validateId(), getUserInsights);
router.post('/users/:id/notify', validateId(), notifyUser);
router.post('/users/:id/impersonate', validateId(), impersonateUser);
router.get('/notifications/sent', getSentNotifications);
router.get('/notifications/:id/responses', validateId(), getResponses);

// API Key Management (Approved keys)
router.get('/keys', getAllApiKeys);
router.patch('/keys/:id', validateId(), updateApiKeyStatus);
router.post('/keys/:id/regenerate', validateId(), regenerateApiKey);
router.post('/keys/:id/revoke', validateId(), revokeApiKey);

// Subscriptions
router.get('/subscriptions', getSubscriptions);

export default router;
