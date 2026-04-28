import ApiKey from '../models/ApiKey.js';

import User from '../models/User.js';
import Option from '../models/Option.js';
import Settings from '../models/Settings.js';
import UserActivity from '../models/UserActivity.js';
import Log from '../models/Log.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Notification from '../models/Notification.js';
import Subscription from '../models/Subscription.js';

// Dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalKeys = await ApiKey.countDocuments();
    const approvedKeys = await ApiKey.countDocuments({ status: "approved" });
    const revokedKeys = await ApiKey.countDocuments({ status: "revoked" });
    const pendingKeys = await ApiKey.countDocuments({ status: "pending" });

    console.log("Approved count:", approvedKeys);

    const recentLogs = await Log.find()
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      totalUsers,
      totalKeys,
      approvedKeys,
      revokedKeys,
      pendingKeys,
      recentLogs,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to retrieve dashboard stats' });
  }
};

export const getLogs = async (req, res) => {
  try {
    const logs = await Log.find().sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    console.error("Log error:", err);
    res.status(500).json({ message: "Failed to fetch logs" });
  }
};

// Options Management
export const createOption = async (req, res) => {
  try {
    const { name, description, value, category, type } = req.body;

    // Validate required fields
    if (!name || !description || !value || !category) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if option already exists
    const existing = await Option.findOne({ name });
    if (existing) {
      return res.status(400).json({ message: 'Option already exists' });
    }

    const option = await Option.create({
      name,
      description,
      value,
      category,
      type: type || 'text',
      createdBy: req.user._id
    });

    // Log the activity
    await UserActivity.create({
      userId: req.user._id,
      action: 'created_option',
      resourceId: option._id,
      resourceType: 'Option',
      details: `Created option: ${name}`
    });

    res.status(201).json(option);
  } catch (error) {
    console.error('Create option error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

export const getOptions = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};
    
    const options = await Option.find(filter)
      .populate('createdBy', 'name')
      .populate('updatedBy', 'name')
      .sort({ createdAt: -1 });
    
    res.json(options);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateOption = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, value, category, type } = req.body;

    const option = await Option.findById(id);
    if (!option) {
      return res.status(404).json({ success: false, message: 'Option not found' });
    }

    // Update fields
    if (name) option.name = name;
    if (description) option.description = description;
    if (value) option.value = value;
    if (category) option.category = category;
    if (type) option.type = type;
    option.updatedBy = req.user._id;
    option.updatedAt = new Date();

    await option.save();

    // Log the activity
    await UserActivity.create({
      userId: req.user._id,
      action: 'updated_option',
      resourceId: option._id,
      resourceType: 'Option',
      details: `Updated option: ${option.name}`
    });

    res.json(option);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteOption = async (req, res) => {
  try {
    const { id } = req.params;
    const option = await Option.findById(id);
    if (!option) {
      return res.status(404).json({ success: false, message: 'Option not found' });
    }

    const name = option.name;
    await Option.findByIdAndDelete(id);

    // Log the activity
    await UserActivity.create({
      userId: req.user._id,
      action: 'deleted_option',
      resourceType: 'Option',
      details: `Deleted option: ${name}`
    });

    res.json({ message: 'Option deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Users Management

export const createUser = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: username, // Mapping frontend 'username' to 'name'
      email,
      password: hashedPassword,
      role: role || 'user'
    });

    // Log the activity
    await UserActivity.create({
      userId: req.user._id,
      action: 'created_user',
      resourceId: user._id,
      resourceType: 'User',
      details: `Created user: ${user.name}`
    });

    res.status(201).json({ success: true, message: 'User created successfully', user });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Server error creating user' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;

    await user.save();

    // Log the activity
    await UserActivity.create({
      userId: req.user._id,
      action: 'updated_user',
      resourceId: user._id,
      resourceType: 'User',
      details: `Updated user: ${user.name}`
    });

    res.json({ message: 'User updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Don't allow an admin to block themselves
    if (id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot block your own account' });
    }

    user.isActive = isActive;
    await user.save();

    await Log.create({
      action: isActive ? "User Unblocked" : "User Blocked",
      user: req.user.name || "Admin",
      role: req.user.role,
      status: "success"
    });

    res.json({ success: true, message: `User ${isActive ? 'unblocked' : 'blocked'} successfully`, user });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Don't allow deleting yourself
    if (id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const name = user.name;
    await User.findByIdAndDelete(id);

    // Log the activity
    await UserActivity.create({
      userId: req.user._id,
      action: 'deleted_user',
      resourceType: 'User',
      details: `Deleted user: ${name}`
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUserInsights = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const keyCount = await ApiKey.countDocuments({ userId });
    const activeKeys = await ApiKey.countDocuments({ userId, status: "approved" });

    // Mock recent activity for now, since we don't have a granular API traffic log for individual users yet
    res.json({
      security: {
        role: user.role,
        isActive: user.isActive,
        accountCreated: user.createdAt
      },
      apiUsage: {
        keyCount,
        activeKeys,
        recentActivity: [] 
      }
    });
  } catch (err) {
    console.error("Insights error:", err);
    res.status(500).json({ message: "Insights failed" });
  }
};

export const notifyUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message, type } = req.body;
    
    if (!title || !message) {
      return res.status(400).json({ message: "Title and message are required" });
    }

    // Save actual notification for the user to view
    const notification = await Notification.create({
      userId: id,
      title,
      message,
      type: type || 'info'
    });

    // Keep the audit log for admins
    await UserActivity.create({
      userId: id,
      action: 'admin_notification',
      resourceType: 'User',
      details: `Notified user: ${title}`
    });

    res.json({ success: true, message: "Notification sent successfully", notification });
  } catch (err) {
    console.error("Notify error:", err);
    res.status(500).json({ message: "Failed to send notification" });
  }
};

export const impersonateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "SECRET_KEY",
      { expiresIn: "1h" }
    );

    // Provide the normalized user object the frontend expects
    res.json({ 
      token,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name || "",
        username: user.username || user.name || "",
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error("Impersonate error:", err);
    res.status(500).json({ message: "Failed to initiate impersonation" });
  }
};

export const getResponses = async (req, res) => {
  try {
    const responses = await Notification.find({
      parentId: req.params.id
    }).sort({ createdAt: 1 });

    res.json(responses);
  } catch (err) {
    console.error("Fetch responses error:", err);
    res.status(500).json({ message: "Failed to fetch responses" });
  }
};

export const getSentNotifications = async (req, res) => {
  try {
    const sent = await Notification.find({ parentId: null }).sort({ createdAt: -1 }).limit(20);
    res.json(sent);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch sent notifications" });
  }
};

// Activity Logs
export const getActivityLogs = async (req, res) => {
  try {
    const activities = await UserActivity.find()
      .populate('userId', 'name')
      .sort({ timestamp: -1 })
      .limit(50);
    
    res.json(activities);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ─── Centralized Settings ───────────────────────────────────────────────────

export const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({});
    res.status(200).json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const updates = req.body;
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings(updates);
    else Object.assign(settings, updates);
    await settings.save();
    res.status(200).json({ success: true, message: "Settings updated successfully", settings });
  } catch (error) {
    res.status(500).json({ success: false, message: "Update failed" });
  }
};

export const getSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find().sort({ createdAt: -1 });
    res.json(subscriptions);
  } catch (error) {
    console.error("Get subscriptions error:", error);
    res.status(500).json({ message: "Failed to fetch subscriptions" });
  }
};
