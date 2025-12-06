const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSettingsSchema = new mongoose.Schema({
    theme: { type: String, default: 'light' },
    language: { type: String, default: 'ru' },
    twoFactorAuthEnabled: { type: Boolean, default: false },
    sendEmailNotifications: { type: Boolean, default: true }
});

const UserSchema = new mongoose.Schema({
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },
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
    settings: {
        type: UserSettingsSchema,
        default: () => ({})
    },
    loginAttempts: {
        type: Number,
        required: true,
        default: 0
    },
    lockUntil: {
        type: Date,
        default: null
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

UserSchema.pre('save', async function (next) {
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }
    next();
});

UserSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);