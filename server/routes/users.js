const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Company = require('../models/Company');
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
        const entityId = req.authEntityType === 'user' ? req.user.id : req.company.id;
        cb(null, entityId + '-' + Date.now() + path.extname(file.originalname));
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

// @route   GET api/users/me
// @desc    Get current authenticated user's profile
// @access  Private (User only)
router.get('/me', auth, async (req, res) => {
    if (req.authEntityType !== 'user') {
        return res.status(403).json({ msg: 'Access denied: Not an employee account' });
    }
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

// @route   PUT api/users/me
// @desc    Update current authenticated user's profile
// @access  Private (User only)
router.put('/me', auth, async (req, res) => {
    if (req.authEntityType !== 'user') {
        return res.status(403).json({ msg: 'Access denied: Not an employee account' });
    }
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
            const existingUser = await User.findOne({ email, company: user.company });
            if (existingUser && String(existingUser._id) !== String(user._id)) {
                return res.status(400).json({ msg: 'Email already in use by another user in this company' });
            }
            user.email = email;
        }

        if (password) {
            user.password = password; // Hashing handled by pre-save hook
        }

        await user.save();
        res.json({ msg: 'Profile updated successfully' });
    } catch (err) {
        console.error(err.message);
        if (err.code === 11000) { // Duplicate key error
            return res.status(400).json({ msg: 'Email already in use' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/users/me/avatar
// @desc    Update current authenticated user's avatar
// @access  Private (User only)
router.put('/me/avatar', auth, upload.single('avatar'), async (req, res) => {
    if (req.authEntityType !== 'user') {
        return res.status(403).json({ msg: 'Access denied: Not an employee account' });
    }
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

// @route   PUT api/users/me/settings
// @desc    Update current authenticated user's settings
// @access  Private (User only)
router.put('/me/settings', auth, async (req, res) => {
    if (req.authEntityType !== 'user') {
        return res.status(403).json({ msg: 'Access denied: Not an employee account' });
    }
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


// Company Admin specific routes for managing employees
// @route   POST api/users/company/:companyId
// @desc    Add a new employee to the company
// @access  Private (Company Admin only)
router.post('/company/:companyId', auth, async (req, res) => {
    if (req.authEntityType !== 'company' || req.company.id !== req.params.companyId) {
        return res.status(403).json({ msg: 'Access denied: Not authorized to add employees to this company' });
    }

    const { email, password, name } = req.body;

    try {
        let user = await User.findOne({ email, company: req.params.companyId });
        if (user) {
            return res.status(400).json({ msg: 'Employee with this email already exists in this company' });
        }

        user = new User({
            company: req.params.companyId,
            email,
            password, // Hashing handled by pre-save hook
            name: name || email,
            settings: {
                theme: 'light',
                language: 'ru',
                twoFactorAuthEnabled: false
            }
        });
        await user.save();

        const company = await Company.findById(req.params.companyId);
        if (company) {
            company.employeesCount = (company.employeesCount || 0) + 1;
            await company.save();
        }

        res.status(201).json({ msg: 'Employee added successfully', user: user.id });
    } catch (err) {
        console.error(err.message);
        if (err.code === 11000) {
            return res.status(400).json({ msg: 'Email already exists for another user.' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   GET api/users/company/:companyId
// @desc    Get all employees for a company
// @access  Private (Company Admin only)
router.get('/company/:companyId', auth, async (req, res) => {
    if (req.authEntityType !== 'company' || req.company.id !== req.params.companyId) {
        return res.status(403).json({ msg: 'Access denied: Not authorized to view employees of this company' });
    }

    try {
        const employees = await User.find({ company: req.params.companyId }).select('-password');
        res.json(employees);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/users/company/:companyId/:userId
// @desc    Update employee details by company admin
// @access  Private (Company Admin only)
router.put('/company/:companyId/:userId', auth, async (req, res) => {
    if (req.authEntityType !== 'company' || req.company.id !== req.params.companyId) {
        return res.status(403).json({ msg: 'Access denied: Not authorized to update employees of this company' });
    }

    const { email, name, password } = req.body;
    const employeeFields = {};
    if (name !== undefined) employeeFields.name = name;
    if (email !== undefined) employeeFields.email = email;
    if (password !== undefined) employeeFields.password = password; // Hashing handled by pre-save hook

    try {
        let employee = await User.findOne({ _id: req.params.userId, company: req.params.companyId });
        if (!employee) {
            return res.status(404).json({ msg: 'Employee not found in this company' });
        }

        // Prevent email collisions within the same company
        if (email && email !== employee.email) {
            const existingUserWithEmail = await User.findOne({ email, company: req.params.companyId });
            if (existingUserWithEmail && String(existingUserWithEmail._id) !== String(employee._id)) {
                return res.status(400).json({ msg: 'Email already in use by another employee in this company' });
            }
        }

        employee = await User.findOneAndUpdate(
            { _id: req.params.userId, company: req.params.companyId },
            { $set: employeeFields },
            { new: true }
        ).select('-password');

        res.json({ msg: 'Employee updated successfully', employee });
    } catch (err) {
        console.error(err.message);
        if (err.code === 11000) { // Duplicate key error
            return res.status(400).json({ msg: 'Email already in use by another employee in this company' });
        }
        res.status(500).send('Server Error');
    }
});


// @route   DELETE api/users/company/:companyId/:userId
// @desc    Delete an employee from the company
// @access  Private (Company Admin only)
router.delete('/company/:companyId/:userId', auth, async (req, res) => {
    if (req.authEntityType !== 'company' || req.company.id !== req.params.companyId) {
        return res.status(403).json({ msg: 'Access denied: Not authorized to delete employees from this company' });
    }

    try {
        const employee = await User.findOne({ _id: req.params.userId, company: req.params.companyId });
        if (!employee) {
            return res.status(404).json({ msg: 'Employee not found in this company' });
        }

        await User.findOneAndDelete({ _id: req.params.userId, company: req.params.companyId });

        const company = await Company.findById(req.params.companyId);
        if (company) {
            company.employeesCount = Math.max(0, (company.employeesCount || 0) - 1);
            await company.save();
        }

        res.json({ msg: 'Employee removed successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


// Company profile management routes
// @route   GET api/users/company-profile
// @desc    Get current authenticated company's profile
// @access  Private (Company only)
router.get('/company-profile', auth, async (req, res) => {
    if (req.authEntityType !== 'company') {
        return res.status(403).json({ msg: 'Access denied: Not a company account' });
    }
    try {
        const company = await Company.findById(req.company.id).select('-password');
        if (!company) {
            return res.status(404).json({ msg: 'Company not found' });
        }
        if (company.avatarUrl) {
            company.avatarUrl = `${req.protocol}://${req.get('host')}/${company.avatarUrl.replace(/\\/g, '/')}`;
        }
        res.json(company);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/users/company-profile
// @desc    Update current authenticated company's profile
// @access  Private (Company only)
router.put('/company-profile', auth, async (req, res) => {
    if (req.authEntityType !== 'company') {
        return res.status(403).json({ msg: 'Access denied: Not a company account' });
    }
    const { name, email, password, settings } = req.body;

    try {
        let company = await Company.findById(req.company.id);
        if (!company) {
            return res.status(404).json({ msg: 'Company not found' });
        }

        if (name !== undefined) {
            company.name = name;
        }
        if (email !== undefined && email !== company.email) {
            const existingCompany = await Company.findOne({ email });
            if (existingCompany && String(existingCompany._id) !== String(company._id)) {
                return res.status(400).json({ msg: 'Email already in use by another company' });
            }
            company.email = email;
        }
        if (password) {
            company.password = password; // Hashing handled by pre-save hook
        }
        if (settings) {
            company.settings = settings;
        }

        await company.save();
        res.json({ msg: 'Company profile updated successfully' });
    } catch (err) {
        console.error(err.message);
        if (err.code === 11000) {
            return res.status(400).json({ msg: 'Email already in use' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   PUT api/users/company-profile/avatar
// @desc    Update current authenticated company's avatar
// @access  Private (Company only)
router.put('/company-profile/avatar', auth, upload.single('avatar'), async (req, res) => {
    if (req.authEntityType !== 'company') {
        return res.status(403).json({ msg: 'Access denied: Not a company account' });
    }
    try {
        if (!req.file) {
            return res.status(400).json({ msg: 'No avatar file provided' });
        }

        let company = await Company.findById(req.company.id);
        if (!company) {
            return res.status(404).json({ msg: 'Company not found' });
        }

        if (company.avatarUrl) {
            const oldAvatarRelativePath = company.avatarUrl.replace(`${req.protocol}://${req.get('host')}/`, '');
            const oldAvatarPath = path.join(__dirname, '../', oldAvatarRelativePath);
            if (fs.existsSync(oldAvatarPath)) {
                fs.unlinkSync(oldAvatarPath);
            }
        }

        company.avatarUrl = req.file.path.replace(/\\/g, '/');
        await company.save();

        const fullAvatarUrl = `${req.protocol}://${req.get('host')}/${company.avatarUrl}`;
        res.json({ msg: 'Company avatar updated successfully', avatarUrl: fullAvatarUrl });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server Error during avatar upload', error: err.message });
    }
});

module.exports = router;
