import express from "express";
import { register, login, getMe, getUserNotifications, respondNotification } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe); // Quick self-check via auth token
router.get("/notifications", protect, getUserNotifications);
router.post("/notifications/:id/respond", protect, respondNotification);

export default router;