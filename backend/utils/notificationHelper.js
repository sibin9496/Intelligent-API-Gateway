import mongoose from 'mongoose';
import Notification from '../models/Notification.js';

/**
 * Stores a notification for a user.
 * Only stores in MongoDB.
 * @param {string} title
 * @param {string} message
 * @param {'info'|'success'|'warning'|'system'} type
 * @param {string} userId  - target user's _id string
 */
export const addNotification = async (title, message, type = 'info', userId) => {
  if (!userId) return false;

  const payload = { userId, type, title, message, read: false };

  try {
    if (mongoose.connection.readyState === 1) {
      const notif = new Notification(payload);
      await notif.save();
      return true;
    } else {
      console.warn('Notification skipped: MongoDB not connected.');
      return false;
    }
  } catch (err) {
    console.error('Notification Helper Error:', err.message);
    return false;
  }
};
