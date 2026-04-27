import ApiKey from '../models/ApiKey.js';
import UserActivity from '../models/UserActivity.js';
import { v4 as uuidv4 } from 'uuid';
import Log from '../models/Log.js';

// Helper to generate a secure API key
const generateSecureKey = () => `ag_${uuidv4().replace(/-/g, '')}`;

// --- User Actions ---

// --- User Actions ---

// Get current user's API keys
export const getMyApiKeys = async (req, res) => {
  try {
    const keys = await ApiKey.find({ userId: req.user._id }).select('-__v').sort({ createdAt: -1 });
    res.json({ success: true, apiKeys: keys });
  } catch (error) {
    console.error('Get my API keys error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve your API keys' });
  }
};

// Create a new API key request (Option A)
export const createApiKeyRequest = async (req, res) => {
  try {
    const existing = await ApiKey.findOne({
      userId: req.user._id,
      status: "pending"
    });

    if (existing) {
      return res.status(400).json({
        message: "You already have a pending request"
      });
    }

    const newKey = await ApiKey.create({
      userId: req.user._id,
      name: req.body.name || "Default App",
      status: "pending"
    });

    res.status(201).json({ success: true, apiKey: newKey });
  } catch (err) {
    console.error("Create key error:", err);
    res.status(500).json({ message: "Failed to request API key" });
  }
};

// Regenerate API key
export const regenerateApiKey = async (req, res) => {
  try {
    const { id } = req.params;
    const apiKey = await ApiKey.findById(id);

    if (!apiKey) {
      return res.status(404).json({ success: false, message: 'API key not found' });
    }

    // Check ownership
    if (req.user.role !== 'admin' && apiKey.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (apiKey.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Only approved keys can be regenerated' });
    }

    apiKey.apiKey = generateSecureKey();
    await apiKey.save();

    await UserActivity.create({
      userId: req.user._id,
      action: 'regenerated_apikey',
      resourceId: apiKey._id,
      resourceType: 'ApiKey',
      details: `Regenerated API key: ${apiKey.name}`
    });

    res.json({ success: true, message: 'API key regenerated successfully', apiKey });
  } catch (error) {
    console.error('Regenerate API key error:', error);
    res.status(500).json({ success: false, message: 'Failed to regenerate API key' });
  }
};

// --- Admin Actions ---

// Get all API keys (Admin only)
export const getAllApiKeys = async (req, res) => {
  try {
    const keys = await ApiKey.find()
      .populate('userId', 'name email username')
      .select('-__v')
      .sort({ createdAt: -1 });
    
    // Return array directly to match Master Prompt standard
    res.json(keys);
  } catch (error) {
    console.error('Get all API keys error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve all API keys' });
  }
};

// Update API key status (Admin only: Approve/Reject/Revoke)
export const updateApiKeyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    console.log("Approve ID:", id);
    console.log("Status:", status);

    if (!['approved', 'rejected', 'revoked'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const key = await ApiKey.findById(id);
    if (!key) {
      return res.status(404).json({ message: 'API key not found' });
    }

    key.status = status;

    if (status === 'approved') {
      if (!key.apiKey) {
        key.apiKey = generateSecureKey();
      }
      key.isActive = true;
      key.approvedAt = new Date();
    } else {
      key.isActive = false;
    }

    await key.save();

    // Log activity
    await UserActivity.create({
      userId: req.user._id,
      action: `${status}_apikey`,
      resourceId: key._id,
      resourceType: 'ApiKey',
      details: `${status.charAt(0).toUpperCase() + status.slice(1)} API key: ${key.name}`
    });

    if (status === 'approved') {
      await Log.create({
        action: "API Key Approved",
        user: req.user.name || req.user.username || "Admin",
        role: req.user.role,
        status: "success"
      });
    }

    res.json({ success: true, key });
  } catch (error) {
    console.error('Approval error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Revoke API key (Admin or User)
export const revokeApiKey = async (req, res) => {
  try {
    const { id } = req.params;
    const apiKey = await ApiKey.findById(id);

    if (!apiKey) {
      return res.status(404).json({ success: false, message: 'API key not found' });
    }

    // Check ownership
    if (req.user.role !== 'admin' && apiKey.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    apiKey.status = 'revoked';
    apiKey.isActive = false;
    await apiKey.save();

    res.json({ success: true, message: 'API key revoked successfully', apiKey });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to revoke API key' });
  }
};

// Revoke/Delete API key
export const deleteApiKey = async (req, res) => {
  try {
    const { id } = req.params;
    
    const apiKey = await ApiKey.findById(id);
    if (!apiKey) {
      return res.status(404).json({ success: false, message: 'API key not found' });
    }

    // Check ownership if not admin
    if (req.user.role !== 'admin' && apiKey.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this key' });
    }

    await ApiKey.findByIdAndDelete(id);

    res.json({ success: true, message: 'API key deleted successfully' });
  } catch (error) {
    console.error('Delete API key error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete API key' });
  }
};
