
const mongoose = require('mongoose');

const AnswerSchema = new mongoose.Schema({
    questionId: {
        type: String,
        required: true
    },
    answer: mongoose.Schema.Types.Mixed,
    isSystem: { type: Boolean, default: false }
});

const ResponseSchema = new mongoose.Schema({
    form: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Form',
        required: true
    },
    answers: [AnswerSchema],
    submittedAt: {
        type: Date,
        default: Date.now
    },
    ipAddress: String
});

module.exports = mongoose.model('Response', ResponseSchema);