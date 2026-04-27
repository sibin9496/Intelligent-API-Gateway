import mongoose from 'mongoose';

const LogSchema = new mongoose.Schema({
  action: String,
  user: String,
  role: String,
  status: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Log = mongoose.model('Log', LogSchema);

export default Log;
