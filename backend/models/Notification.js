import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['info', 'success', 'warning', 'danger'],
    default: 'info'
  },
  sender: { 
    type: String, 
    enum: ["admin", "user"], 
    default: "admin" 
  },
  parentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Notification", 
    default: null 
  },
  read: { 
    type: Boolean, 
    default: false 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

const Notification = mongoose.model('Notification', NotificationSchema);
export default Notification;
