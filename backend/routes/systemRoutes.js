import express from "express";

const router = express.Router();

router.get("/status", (req, res) => {
  res.json({
    success: true,
    maintenanceMode: false
  });
});

export default router;
