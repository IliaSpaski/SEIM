const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Company = require('../models/Company');

const USER_MAX_LOGIN_ATTEMPTS = 5;
const USER_LOCK_TIME = 10 * 60 * 1000;

const COMPANY_MAX_LOGIN_ATTEMPTS = 7; // Slightly more attempts for company
const COMPANY_LOCK_TIME = 15 * 60 * 1000; // Longer lock time for company

// @route   POST api/auth/register-company
// @desc    Register a company
// @access  Public
router.post('/register-company', async (req, res) => {
    const { email, password, name } = req.body;

    try {
        let company = await Company.findOne({ email });

        if (company) {
            return res.status(400).json({ msg: 'Company with this email already exists' });
        }

        company = new Company({
            email,
            password, // Hashing is handled by pre-save hook in model
            name,
            settings: {
                theme: 'light',
                language: 'ru',
                twoFactorAuthEnabled: false
            }
        });

        await company.save();

        const payload = {
            company: {
                id: company.id
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '5h' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, authEntityType: 'company' });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   POST api/auth/login
// @desc    Authenticate user or company & get token
// @access  Public
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Try to find a Company first
        let entity = await Company.findOne({ email });
        let entityType = 'company';
        if (entity) {
            if (entity.lockUntil && entity.lockUntil > Date.now()) {
                const timeLeft = Math.ceil((entity.lockUntil.getTime() - Date.now()) / (1000 * 60));
                return res.status(423).json({ msg: `Account locked. Try again in ${timeLeft} minutes.` });
            }

            const isMatch = await entity.comparePassword(password);
            if (!isMatch) {
                entity.loginAttempts = (entity.loginAttempts || 0) + 1;
                if (entity.loginAttempts >= COMPANY_MAX_LOGIN_ATTEMPTS) {
                    entity.lockUntil = new Date(Date.now() + COMPANY_LOCK_TIME);
                    entity.loginAttempts = 0;
                    await entity.save();
                    const timeLeft = Math.ceil(COMPANY_LOCK_TIME / (1000 * 60));
                    return res.status(423).json({ msg: `Too many failed login attempts. Account locked for ${timeLeft} minutes.` });
                }
                await entity.save();
                return res.status(400).json({ msg: 'Invalid Credentials' });
            }

            entity.loginAttempts = 0;
            entity.lockUntil = null;
            await entity.save();

            const payload = {
                company: {
                    id: entity.id
                }
            };
            jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
                if (err) throw err;
                res.json({ token, authEntityType: entityType });
            });
            return;
        }

        // If not a Company, try to find a User
        entity = await User.findOne({ email });
        entityType = 'user';
        if (entity) {
            if (entity.lockUntil && entity.lockUntil > Date.now()) {
                const timeLeft = Math.ceil((entity.lockUntil.getTime() - Date.now()) / (1000 * 60));
                return res.status(423).json({ msg: `Account locked. Try again in ${timeLeft} minutes.` });
            }

            const isMatch = await entity.comparePassword(password);
            if (!isMatch) {
                entity.loginAttempts = (entity.loginAttempts || 0) + 1;
                if (entity.loginAttempts >= USER_MAX_LOGIN_ATTEMPTS) {
                    entity.lockUntil = new Date(Date.now() + USER_LOCK_TIME);
                    entity.loginAttempts = 0;
                    await entity.save();
                    const timeLeft = Math.ceil(USER_LOCK_TIME / (1000 * 60));
                    return res.status(423).json({ msg: `Too many failed login attempts. Account locked for ${timeLeft} minutes.` });
                }
                await entity.save();
                return res.status(400).json({ msg: 'Invalid Credentials' });
            }

            entity.loginAttempts = 0;
            entity.lockUntil = null;
            await entity.save();

            const payload = {
                user: {
                    id: entity.id
                }
            };
            jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
                if (err) throw err;
                res.json({ token, authEntityType: entityType, companyId: entity.company });
            });
            return;
        }

        return res.status(400).json({ msg: 'Invalid Credentials' });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
