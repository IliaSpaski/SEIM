const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSettingsSchema = new mongoose.Schema({
    theme: { type: String, default: 'light' },
    language: { type: String, default: 'ru' },
    twoFactorAuthEnabled: { type: Boolean, default: false }
});

const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        match: [/.+@.+\..+/, "Пожалуйста, введите действительный email"]
    },
    password: {
        type: String,
        required: true
    },
    name: {
        type: String,
        trim: true,
        default: null
    },
    avatarUrl: {
        type: String,
        default: null
    },
    settings: UserSettingsSchema,
    loginAttempts: {
        type: Number,
        required: true,
        default: 0
    },
    lockUntil: {
        type: Date,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', UserSchema);
