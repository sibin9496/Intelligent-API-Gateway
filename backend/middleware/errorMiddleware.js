import mongoose from 'mongoose';
import Settings from '../models/Settings.js';

/**
 * Middleware to validate MongoDB ObjectId
 * @param {string} paramName - The name of the parameter containing the ID (default: 'id')
 */
export const validateId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ID format: ${id}`
      });
    }
    
    next();
  };
};

/**
 * Global Async Handler to catch unhandled errors in async routes
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((err) => {
    console.error('ASYNC ERROR:', err);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  });
};
