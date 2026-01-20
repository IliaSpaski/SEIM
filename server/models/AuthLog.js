const mongoose = require('mongoose');

const AuthLogSchema = new mongoose.Schema({
    email: { type: String, required: true },
    role: { type: String, enum: ['user', 'company'], required: true },
    ip: { type: String },
    userAgent: { type: String },
    status: { type: String, enum: ['success', 'failed'], default: 'success' },
    details: { type: String }, 
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AuthLog', AuthLogSchema);