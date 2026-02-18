/* server/models/PendingRegistration.js */
const mongoose = require("mongoose");

const PendingRegistrationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  verificationCode: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 600 },
  type: {
    type: String,
    enum: ["corporate", "individual"],
    default: "corporate",
  },
});

module.exports = mongoose.model(
  "PendingRegistration",
  PendingRegistrationSchema,
);
