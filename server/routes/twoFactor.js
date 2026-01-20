const express = require('express');
const router = express.Router();
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Company = require('../models/Company');

const getEntity = async (req) => {
    if (req.authEntityType === 'user') return await User.findById(req.user.id);
    if (req.authEntityType === 'company') return await Company.findById(req.company.id);
    return null;
};

router.post('/setup', auth, async (req, res) => {
    try {
        const entity = await getEntity(req);
        if (!entity) return res.status(404).json({ msg: 'User not found' });

        const secret = speakeasy.generateSecret({
            name: `BelForms (${entity.email})`
        });

        entity.twoFactorTempSecret = secret.base32;
        await entity.save();

        qrcode.toDataURL(secret.otpauth_url, (err, data_url) => {
            if (err) return res.status(500).json({ msg: 'Error generating QR' });
            res.json({ secret: secret.base32, qrCode: data_url });
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

router.post('/verify', auth, async (req, res) => {
    const { token } = req.body;
    try {
        const entity = await getEntity(req);
        if (!entity) return res.status(404).json({ msg: 'User not found' });

        const verified = speakeasy.totp.verify({
            secret: entity.twoFactorTempSecret,
            encoding: 'base32',
            token: token
        });

        if (verified) {
            entity.twoFactorSecret = entity.twoFactorTempSecret;
            entity.twoFactorTempSecret = undefined;
            entity.settings.twoFactorAuthEnabled = true;
            await entity.save();
            res.json({ msg: '2FA Enabled Successfully' });
        } else {
            res.status(400).json({ msg: 'Invalid Token' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

router.post('/disable', auth, async (req, res) => {
    try {
        const entity = await getEntity(req);
        entity.settings.twoFactorAuthEnabled = false;
        entity.twoFactorSecret = undefined;
        await entity.save();
        res.json({ msg: '2FA Disabled' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;