import express from 'express';
import {
  getMe as getUserProfile,
  updateProfile as updateUserProfile,
  updatePassword,
  updateNotificationSettings,
  deleteAccount,
} from '../controllers/authController.js';
import { getUserDashboardStats } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Account Settings Routes
router.get('/me', protect, getUserProfile);
router.put('/update-profile', protect, updateUserProfile);
router.put('/update-password', protect, updatePassword);
router.put('/update-notifications', protect, updateNotificationSettings);
router.delete('/delete-account', protect, deleteAccount);
router.get('/stats', protect, getUserDashboardStats);

export default router;

