/**
 * Public controllers for generic actions
 */

// @desc    Newsletter subscription
// @route   POST /api/public/subscribe
export const subscribe = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

    // In a real app, you'd save to a subscribers collection
    console.log(`Newsletter subscription: ${email}`);

    res.status(200).json({ 
      success: true, 
      message: 'Subscribed successfully! Welcome to the gateway.' 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during subscription' });
  }
};
