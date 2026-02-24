const mongoose = require("mongoose");

const DailyAnalyticsSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true }, // Формат YYYY-MM-DD
  visits: { type: Number, default: 0 },
  formCreates: { type: Number, default: 0 },
  formSubmits: { type: Number, default: 0 },
});

module.exports = mongoose.model("DailyAnalytics", DailyAnalyticsSchema);