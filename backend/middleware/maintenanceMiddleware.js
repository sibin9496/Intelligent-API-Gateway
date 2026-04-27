import Settings from "../models/Settings.js";

/**
 * Middleware to enforce maintenance mode restrictions.
 * Admins have full access.
 * Non-admins (users/guests) are limited to public routes and auth endpoints.
 */
export const checkMaintenance = async (req, res, next) => {
  try {
    // 1. Check if the request is for the system status (MUST always be allowed)
    // Using includes to be safe with trailing slashes or varying base paths
    if (req.path.includes('/api/system/status')) {
      return next();
    }

    // 2. Fetch global settings
    let settings;
    try {
      settings = await Settings.findOne();
    } catch (dbErr) {
      console.warn("Maintenance check: DB error, assuming false.", dbErr.message);
      return next();
    }

    // 3. If maintenance mode is OFF, proceed as normal
    if (!settings?.maintenanceMode) {
      return next();
    }

    // 4. Check if the user is an admin
    // Note: req.user is populated by the 'protect' middleware
    // If it's not populated yet, we allow public routes to proceed to 'protect'
    const user = req.user;
    if (user && user.role === "admin") {
      return next();
    }

    // 5. Define strictly allowed routes for non-admins during maintenance
    // We allow auth routes so they can login/register to check their status
    const allowedPublicPaths = [
      "/api/auth/login",
      "/api/auth/register",
      "/api/auth/verify-otp",
      "/api/auth/resend-otp"
    ];

    // Check if the current request path starts with any allowed path
    const isAllowed = allowedPublicPaths.some(path => req.path.startsWith(path));

    if (isAllowed) {
      return next();
    }

    // 6. Block all other requests
    return res.status(503).json({
      success: false,
      message: "🚧 System is under maintenance. Limited access for non-admin users.",
      maintenanceMode: true
    });

  } catch (error) {
    console.error("Maintenance middleware error:", error);
    next();
  }
};
