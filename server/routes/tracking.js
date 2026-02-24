const express = require("express");
const router = express.Router();
const { trackEvent } = require("../utils/analyticsTracker");
const DailyAnalytics = require("../models/DailyAnalytics");
const adminAuth = require("../middleware/adminAuth");

router.post("/visit", async (req, res) => {
  await trackEvent("visit");
  res.status(200).send("OK");
});

router.get("/site-stats", adminAuth, async (req, res) => {
  try {
    const stats = await DailyAnalytics.find().sort({ date: 1 }).limit(30);
    res.json(stats);
  } catch (err) {
    res.status(500).send("Ошибка сервера");
  }
});

module.exports = router;