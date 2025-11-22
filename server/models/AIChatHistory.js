const mongoose = require('mongoose');

const AIChatMessageSchema = new mongoose.Schema({
    sender: {
        type: String,
        enum: ['user', 'ai'],
        required: true
    },
    text: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const AIChatHistorySchema = new mongoose.Schema({
    form: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Form',
        required: true
    },
    authEntityId: { 
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    authEntityType: { 
        type: String,
        enum: ['user', 'company'],
        required: true
    },
    messages: [AIChatMessageSchema],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

AIChatHistorySchema.index({ form: 1, authEntityId: 1, authEntityType: 1 }, { unique: true });

module.exports = mongoose.model('AIChatHistory', AIChatHistorySchema);