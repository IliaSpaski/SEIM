// server/models/CspiProfile.js
const mongoose = require("mongoose");

const CspiProfileSchema = new mongoose.Schema({
  gender: { type: String, enum: ["Мужской", "Женский"], required: true },
  age: { type: Number, required: true },
  education: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  activity: { 
    type: String, 
    required: true,
    enum: [
        "образование", 
        "торговля", 
        "сфера услуг", 
        "промышленность", 
        "здравоохранение и соц защита", 
        "сельское, лесное и рыбное хоз-во",
        "не указано"
    ]
  },
  interviewerId: { type: mongoose.Schema.Types.ObjectId, ref: "CspiInterviewer" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("CspiProfile", CspiProfileSchema);