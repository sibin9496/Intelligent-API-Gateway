import mongoose from 'mongoose';

const rateLimitRuleSchema = new mongoose.Schema({
  path:       String,
  method:     String,
  maxRequests: Number,
  timeWindow: Number,
  createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

export default mongoose.model('RateLimitRule', rateLimitRuleSchema);