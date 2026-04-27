import mongoose from 'mongoose';

const optionSchema = new mongoose.Schema({
  name:        { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  value:       { type: mongoose.Schema.Types.Mixed, default: '' },
  category:    { type: String, required: true },
  type:        { type: String, enum: ['text', 'number', 'boolean', 'select'], default: 'text' },
  createdBy:   { type: mongoose.Schema.Types.Mixed, default: 'system' }, // String 'system' or ObjectId
  updatedBy:   { type: mongoose.Schema.Types.Mixed },
  createdAt:   { type: Date, default: Date.now },
  updatedAt:   { type: Date, default: Date.now },
}, { timestamps: false });

export default mongoose.model('Option', optionSchema);
