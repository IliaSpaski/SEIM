const DailyAnalytics = require("../models/DailyAnalytics");

const trackEvent = async (eventType) => {
  try {
    const date = new Date().toISOString().split("T")[0];
    let update = {};

    if (eventType === "visit") update = { $inc: { visits: 1 } };
    else if (eventType === "form_create") update = { $inc: { formCreates: 1 } };
    else if (eventType === "form_submit") update = { $inc: { formSubmits: 1 } };

    await DailyAnalytics.findOneAndUpdate({ date }, update, { upsert: true });
  } catch (e) {
    console.error("Ошибка записи аналитики:", e.message);
  }
};

module.exports = { trackEvent };