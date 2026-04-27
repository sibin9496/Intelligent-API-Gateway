import mongoose from 'mongoose';

const userActivitySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true }, // e.g., 'created_option', 'updated_option', 'deleted_option'
  resourceId: { type: mongoose.Schema.Types.ObjectId },
  resourceType: { type: String }, // e.g., 'Option', 'User'
  details: { type: String },
  ipAddress: { type: String },
  timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('UserActivity', userActivitySchema);
