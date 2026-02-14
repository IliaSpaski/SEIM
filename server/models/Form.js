const mongoose = require("mongoose");
const { nanoid } = require("nanoid");

const QuestionSchema = new mongoose.Schema({
  id: { type: String, default: () => nanoid(10) },
  type: {
    type: String,
    enum: [
      "short-text",
      "long-text",
      "single-choice",
      "multiple-choice",
      "dropdown",
      "scale",
      "date",
      "time",
      "file-upload",
      "section",
      "description",
      "image-video",
    ],
    required: true,
  },
  text: { type: String, required: true },
  options: [{ type: String }],
  required: { type: Boolean, default: false },
  validation: {
    minLength: Number,
    maxLength: Number,
    regex: String,
  },
  scaleMin: { type: Number, default: 1 },
  scaleMax: { type: Number, default: 5 },
  conditionalLogic: { type: mongoose.Schema.Types.Mixed },
  mediaUrl: String,
  mediaAltText: String,
  isInput: { type: Boolean, default: true },
});

QuestionSchema.pre("save", function (next) {
  if (["section", "description", "image-video"].includes(this.type)) {
    this.isInput = false;
    this.required = false;
  } else {
    this.isInput = true;
  }
  next();
});

const FormSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    description: { type: String },
    questions: [QuestionSchema],
    status: {
      type: String,
      enum: ["draft", "active", "completed"],
      default: "draft",
      index: true,
    },
    shareSlug: {
      type: String,
      required: true,
      unique: true,
      default: () => nanoid(12),
      index: true,
    },
    adIndicator: { type: String, default: "belforms_promo" },
    responseLimit: { type: Number },
    actualResponseCount: { type: Number, default: 0 },
    startDate: { type: Date },
    endDate: { type: Date },
    collectIpAddress: { type: Boolean, default: false },
    limitOneResponsePerIp: { type: Boolean, default: false },
    systemQuestionEnabled: { type: Boolean, default: false },
    systemQuestionText: { type: String, default: "" },
    postSubmitMessage: { type: String, default: "Спасибо за ваш ответ!" },
    displayPiiConsentBlock: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

FormSchema.virtual("responsesCount", {
  ref: "Response",
  localField: "_id",
  foreignField: "form",
  count: true,
});

module.exports = mongoose.model("Form", FormSchema);
