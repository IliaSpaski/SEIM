const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const CompanySettingsSchema = new mongoose.Schema({
  theme: { type: String, default: "light" },
  language: { type: String, default: "ru" },
  twoFactorAuthEnabled: { type: Boolean, default: false },
  sendEmailNotifications: { type: Boolean, default: true },
});

const CompanySchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      match: [/.+@.+\..+/, "Пожалуйста, введите действительный email"],
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["corporate", "individual"],
      default: "corporate",
    },
    avatarUrl: {
      type: String,
      default: null,
    },
    settings: {
      type: CompanySettingsSchema,
      default: () => ({}),
    },
    twoFactorSecret: { type: String },
    twoFactorTempSecret: { type: String },

    loginAttempts: {
      type: Number,
      required: true,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    employeesCount: {
      type: Number,
      default: 0,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

CompanySchema.virtual("projectsCount", {
  ref: "Project",
  localField: "_id",
  foreignField: "company",
  count: true,
});

CompanySchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

CompanySchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("Company", CompanySchema);
