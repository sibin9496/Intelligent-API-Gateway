import mongoose from 'mongoose';

const requestLogSchema = new mongoose.Schema({
  timestamp:    { type: Date, default: Date.now },
  method:       String,
  url:          String,
  apiKey:       { type: String, index: true },
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  ip:           String,
  statusCode:   Number,
  responseTime: Number,
  userAgent:    String,
  abuseScore:   { type: Number, default: 0 }
});

export default mongoose.model('RequestLog', requestLogSchema);