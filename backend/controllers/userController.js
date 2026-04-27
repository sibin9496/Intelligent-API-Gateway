import RequestLog from '../models/RequestLog.js';
import ApiKey from '../models/ApiKey.js';

export const getUserDashboardStats = async (req, res) => {
  try {
    const totalRequests = await RequestLog.countDocuments({ userId: req.user._id });
    const activeKeys = await ApiKey.countDocuments({ userId: req.user._id, status: 'approved' });
    
    // Average response time for this user's requests
    const avgResponseTime = await RequestLog.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: null, avg: { $avg: '$responseTime' } } }
    ]);

    res.json({
      totalRequests,
      activeKeys,
      avgResponse: avgResponseTime[0]?.avg || 0,
    });
  } catch (error) {
    console.error('User dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve your stats' });
  }
};
