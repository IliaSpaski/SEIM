const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/avatars/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, req.user.id + '-' + Date.now() + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const upload = multer({ storage: storage, fileFilter: fileFilter, limits: { fileSize: 1024 * 1024 * 5 } });

router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        if (user.avatarUrl) {
            user.avatarUrl = `${req.protocol}://${req.get('host')}/${user.avatarUrl.replace(/\\/g, '/')}`;
        }
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.put('/me', auth, async (req, res) => {
    const { name, email, password } = req.body;

    try {
        let user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        if (name !== undefined) {
            user.name = name;
        }

        if (email !== undefined && email !== user.email) {
            const existingUser = await User.findOne({ email });
            if (existingUser && String(existingUser._id) !== String(user._id)) {
                return res.status(400).json({ msg: 'Email already in use' });
            }
            user.email = email;
        }

        if (password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
        }

        await user.save();
        res.json({ msg: 'Profile updated successfully' });
    } catch (err) {
        console.error(err.message);
        if (err.code === 11000) {
            return res.status(400).json({ msg: 'Email already in use' });
        }
        res.status(500).send('Server Error');
    }
});

router.put('/me/avatar', auth, upload.single('avatar'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ msg: 'No avatar file provided' });
        }

        let user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        if (user.avatarUrl) {
            const oldAvatarRelativePath = user.avatarUrl.replace(`${req.protocol}://${req.get('host')}/`, '');
            const oldAvatarPath = path.join(__dirname, '../', oldAvatarRelativePath);
            if (fs.existsSync(oldAvatarPath)) {
                fs.unlinkSync(oldAvatarPath);
            }
        }

        user.avatarUrl = req.file.path.replace(/\\/g, '/');
        await user.save();

        const fullAvatarUrl = `${req.protocol}://${req.get('host')}/${user.avatarUrl}`;
        res.json({ msg: 'Avatar updated successfully', avatarUrl: fullAvatarUrl });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server Error during avatar upload', error: err.message });
    }
});

router.put('/me/settings', auth, async (req, res) => {
    const { settings } = req.body;

    try {
        let user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        user.settings = settings;
        await user.save();

        res.json({ msg: 'Settings updated successfully', settings: user.settings });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error updating settings');
    }
});

module.exports = router;
