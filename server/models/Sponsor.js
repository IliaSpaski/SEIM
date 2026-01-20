const mongoose = require("mongoose");
const SponsorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
  smallBannerUrl: { type: String },
  largeBannerUrl: { type: String },
  adIndicator: { type: String, required: true, unique: true },
  isAdActive: { type: Boolean, default: true },
  showInFooter: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});
module.exports = mongoose.model("Sponsor", SponsorSchema);
