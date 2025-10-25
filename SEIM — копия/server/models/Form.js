const mongoose = require('mongoose');
const shortid = require('shortid');

const QuestionSchema = new mongoose.Schema({
    id: { type: String, default: shortid.generate },
    type: {
        type: String,
        enum: ['short-text', 'long-text', 'single-choice', 'multiple-choice', 'dropdown', 'scale', 'date', 'time', 'file-upload', 'section', 'description', 'image-video'],
        required: true
    },
    text: { type: String, required: true },
    options: [{ type: String }],
    required: { type: Boolean, default: false },
    validation: {
        minLength: Number,
        maxLength: Number,
        regex: String,
    },
    conditionalLogic: {
        type: mongoose.Schema.Types.Mixed
    },
    mediaUrl: String,
    mediaAltText: String,
});

const FormSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    questions: [QuestionSchema],
    status: {
        type: String,
        enum: ['draft', 'active', 'completed'],
        default: 'draft'
    },
    shareSlug: {
        type: String,
        required: true,
        unique: true,
        default: shortid.generate
    },
    responseLimit: { type: Number },
    startDate: { type: Date },
    endDate: { type: Date },
    collectIpAddress: { type: Boolean, default: false },
    postSubmitMessage: { type: String, default: 'Спасибо за ваш ответ!' },
    displayPiiConsentBlock: { type: Boolean, default: false },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

FormSchema.virtual('responsesCount', {
    ref: 'Response',
    localField: '_id',
    foreignField: 'form',
    count: true
});

module.exports = mongoose.model('Form', FormSchema);

