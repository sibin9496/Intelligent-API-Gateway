import Settings from "../models/Settings.js";

export const getSystemStatus = async (req, res) => {
  try {
    const settings = await Settings.findOne();

    res.json({
      success: true,
      maintenanceMode: settings?.maintenanceMode || false
    });

  } catch (error) {
    console.error("System status error:", error);
    res.status(500).json({ success: false });
  }
};
