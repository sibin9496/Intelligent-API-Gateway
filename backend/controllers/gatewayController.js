import ApiKey from '../models/ApiKey.js';

export const validateApiKey = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      req.incrementAbuse();
      return res.status(401).json({ success: false, message: 'API key is required in X-API-Key header' });
    }

    const keyDoc = await ApiKey.findOne({ key: apiKey, isActive: true });
    
    if (!keyDoc) {
      req.incrementAbuse();
      return res.status(403).json({ success: false, message: 'Invalid or inactive API key' });
    }

    if (keyDoc.expiresAt && new Date(keyDoc.expiresAt) < new Date()) {
      req.incrementAbuse();
      return res.status(403).json({ success: false, message: 'API key has expired' });
    }

    req.apiKey = apiKey;
    req.user = { _id: keyDoc.userId };
    next();
  } catch (error) {
    console.error('API key validation error:', error);
    res.status(500).json({ success: false, message: 'Failed to validate API key' });
  }
};

// This handles the actual proxying to backend services (mock here)
export const proxyRequest = (req, res) => {
  try {
    res.json({
      service: req.params.service,
      path: req.params[0],
      method: req.method,
      message: 'Request passed through Intelligent API Gateway',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Proxy request error:', error);
    res.status(500).json({ message: 'Internal gateway error' });
  }
};