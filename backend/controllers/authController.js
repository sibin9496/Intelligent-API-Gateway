import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Log from "../models/Log.js";
import Notification from "../models/Notification.js";
import OTP from "../models/OTP.js";
import { sendEmail, getOTPTemplate } from "../utils/emailHelper.js";
import otpGenerator from "otp-generator";

const signToken = (id, role) =>
  jwt.sign(
    { id, role },
    process.env.JWT_SECRET || "SECRET_KEY",
    { expiresIn: "7d" }
  );

const userPayload = (user) => ({
  id: user._id,
  _id: user._id,
  name: user.name || "",
  email: user.email,
  role: user.role || "user",
});

// ─── REGISTER ────────────────────────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { name, username, email, password, otp } = req.body;

    // Support either name or username from frontend
    const finalName = name || username || "";

    // --- Validation ---
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    // Verify OTP
    if (!otp) {
      return res.status(400).json({ success: false, message: "Verification code is required" });
    }
    const otpRecord = await OTP.findOne({ email: email.toLowerCase().trim(), otp });
    if (!otpRecord) {
      return res.status(400).json({ success: false, message: "Invalid or expired verification code" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: "Invalid email format" });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: "An account with this email already exists" });
    }

    // Delete OTP record after successful verification
    await OTP.deleteOne({ _id: otpRecord._id });

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: finalName.trim(),
      email: email.toLowerCase().trim(),
      password: hashed,
      role: "user",
    });

    const token = signToken(user._id, user.role);

    console.log("✅ REGISTER:", user.email, "→", user._id);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: userPayload(user),
    });

  } catch (error) {
    console.error("❌ REGISTER ERROR:", error.message);
    // Handle MongoDB duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "An account with this email already exists" });
    }
    return res.status(500).json({ success: false, message: "Registration failed. Please try again." });
  }
};

// ─── LOGIN ────────────────────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    // Frontend sends 'identifier' (supports email or phone)
    const { email, identifier, password } = req.body;
    const loginEmail = (email || identifier || "").toLowerCase().trim();

    // --- Validation ---
    if (!loginEmail || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: loginEmail });
    if (!user) {
      // Return generic message to prevent user enumeration
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    if (user.isActive === false) {
      return res.status(403).json({ success: false, message: "Your account has been disabled. Please contact support." });
    }

    const token = signToken(user._id, user.role);

    console.log("✅ LOGIN:", user.email, "→ role:", user.role);

    await Log.create({
      action: "User Login",
      user: user.name || user.email,
      role: user.role,
      status: "success"
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: userPayload(user),
    });

  } catch (error) {
    console.error("❌ LOGIN ERROR:", error.message);
    return res.status(500).json({ success: false, message: "Login failed. Please try again." });
  }
};

// ─── GET ME ───────────────────────────────────────────────────────────────────
export const getMe = async (req, res) => {
  try {
    // req.user is populated by the protect middleware
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("❌ GET ME ERROR:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ─── ACCOUNT SETTINGS (Stubs — implement as needed) ──────────────────────────
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (name) user.name = name.trim();
    if (email) user.email = email.toLowerCase().trim();
    await user.save();
    res.json({ success: true, message: "Profile updated", user: userPayload(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: "Update failed" });
  }
};

export const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Both current and new passwords are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
    }
    const user = await User.findById(req.user._id);
    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Password update failed" });
  }
};

export const updateNotificationSettings = (req, res) => res.json({ success: true, message: "Notification settings updated" });

export const deleteAccount = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.json({ success: true, message: "Account deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Account deletion failed" });
  }
};

// ─── GET NOTIFICATIONS ────────────────────────────────────────────────────────
export const getUserNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      userId: req.user._id
    }).sort({ createdAt: -1 }).limit(10); // Limit to latest 10 for dashboard

    // Add relative time formatting similar to frontend expectations
    const formatted = notifications.map(n => ({
      id: n._id,
      _id: n._id,
      title: n.title,
      message: n.message,
      type: n.type,
      read: n.read,
      time: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAt: n.createdAt
    }));

    res.json(formatted);
  } catch (err) {
    console.error("Fetch notifications error:", err);
    res.status(500).json({ message: "Failed to fetch notifications" });
  }
};

export const respondNotification = async (req, res) => {
  try {
    const { message } = req.body;

    const parent = await Notification.findById(req.params.id);
    if (!parent) {
      return res.status(404).json({ message: "Notification not found" });
    }

    const response = await Notification.create({
      userId: req.user._id,
      title: `Re: ${parent.title}`,
      message,
      type: 'info',
      sender: "user",
      parentId: parent._id
    });

    res.json({ success: true, response });
  } catch (err) {
    console.error("Response error:", err);
    res.status(500).json({ message: "Failed to respond" });
  }
};

// ─── OTP FLOW ────────────────────────────────────────────────────────────────
export const sendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: "Email is required" });

    // Check if user already exists
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) return res.status(400).json({ success: false, message: "Email already registered" });

    // Generate OTP
    const otp = otpGenerator.generate(6, { 
      upperCaseAlphabets: false, 
      specialChars: false, 
      lowerCaseAlphabets: false,
      digits: true 
    });

    // Save to DB
    await OTP.deleteMany({ email: email.toLowerCase().trim() }); // Clear old ones
    await OTP.create({ email: email.toLowerCase().trim(), otp });

    // Send Email
    await sendEmail({
      email: email.toLowerCase().trim(),
      subject: "Your Verification Code - Intelligent API Gateway",
      html: getOTPTemplate(otp)
    });

    res.json({ success: true, message: "Verification code sent to your email" });
  } catch (error) {
    console.error("SEND OTP ERROR:", error);
    res.status(500).json({ success: false, message: "Failed to send verification code" });
  }
};

export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ success: false, message: "Email and code are required" });

    const record = await OTP.findOne({ email: email.toLowerCase().trim(), otp });
    if (!record) return res.status(400).json({ success: false, message: "Invalid or expired verification code" });

    // OTP is valid. We can either delete it now or keep it until registration completes.
    // For "validate before password", we'll just return success.
    res.json({ success: true, message: "Email verified successfully" });
  } catch (error) {
    console.error("VERIFY OTP ERROR:", error);
    res.status(500).json({ success: false, message: "Verification failed" });
  }
};