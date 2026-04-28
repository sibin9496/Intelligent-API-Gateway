import mongoose from 'mongoose';

const apiKeySchema = new mongoose.Schema({
  apiKey:      { type: String, unique: true, sparse: true }, // Sparse allows multiple nulls if unique is true
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:        { type: String, required: true },
  permissions: [{ type: String }],
  rateLimit:   { type: Number, default: 100 },
  createdAt:   { type: Date, default: Date.now },
  expiresAt:   { type: Date },
  approvedAt:  { type: Date },
  lastUsedAt:  { type: Date },
  usageCount:  { type: Number, default: 0 },
  isActive:    { type: Boolean, default: false },
  status:      {
    type: String,
    enum: ['pending', 'approved', 'revoked', 'rejected'],
    default: 'pending'
  }
});

// Virtual: masked key for non-approved keys
apiKeySchema.virtual('maskedKey').get(function () {
  if (this.status === 'approved' && this.apiKey) return this.apiKey;
  if (!this.apiKey) return '****************';
  const last4 = this.apiKey.slice(-4);
  return last4.padStart(this.apiKey.length, '*');
});

apiKeySchema.set('toJSON', { virtuals: true });
apiKeySchema.set('toObject', { virtuals: true });

export default mongoose.model('ApiKey', apiKeySchema);