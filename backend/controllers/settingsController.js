import Settings from "../models/Settings.js";

export const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();

    if (!settings) {
      settings = await Settings.create({
        maintenanceMode: false
      });
    }

    res.status(200).json({
      success: true,
      settings
    });

  } catch (error) {
    console.error("Get settings error:", error);
    res.status(500).json({ success: false });
  }
};

export const updateSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();

    if (!settings) {
      settings = new Settings(req.body);
    } else {
      Object.assign(settings, req.body);
    }

    await settings.save();

    res.status(200).json({
      success: true,
      settings
    });

  } catch (error) {
    console.error("Update settings error:", error);
    res.status(500).json({ success: false });
  }
};
