const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const User = require("../models/User");
const Company = require("../models/Company");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { validate, addEmployeeRules } = require("../middleware/validation");
const { sendEmail } = require("../utils/emailService");

const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        const uploadDir = path.join(__dirname, "../uploads/avatars/");

        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function(req, file, cb) {
        const entityId = req.authEntityType === 'user' ? req.user.id : req.company.id;
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `${entityId}-${uniqueSuffix}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only .jpeg, .png, .gif, .webp formats are allowed!'), false);
    }
};
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 1024 * 1024 * 5 }
});


const getBaseUrl = (req) => {
    return process.env.NODE_ENV === 'production' && process.env.PUBLIC_DOMAIN ?
        process.env.PUBLIC_DOMAIN :
        `${req.protocol}://${req.get('host')}`;
};


router.get('/me', auth, async(req, res) => {
    if (req.authEntityType !== 'user') {
        return res.status(403).json({ msg: 'Access denied: Not an employee account' });
    }
    try {
        const user = req.user.toObject();
        delete user.password;

        if (user.avatarUrl) {
            if (!user.avatarUrl.startsWith('http')) {
                user.avatarUrl = `${getBaseUrl(req)}/${user.avatarUrl.replace(/\\/g, '/')}`;
            }
        }
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


router.put('/me', auth, async(req, res) => {
    if (req.authEntityType !== 'user') {
        return res.status(403).json({ msg: 'Access denied: Not an employee account' });
    }
    const { name, email, password } = req.body;

    try {
        let user = req.user;

        if (name !== undefined) user.name = name;

        if (email !== undefined && email !== user.email) {
            const existingUser = await User.findOne({ email, company: user.company });
            if (existingUser && String(existingUser._id) !== String(user._id)) {
                return res.status(400).json({ msg: 'Email already in use by another user in this company' });
            }
            user.email = email;
        }

        if (password && password.length >= 6) {
            user.password = password;
        } else if (password && password.length < 6) {
            return res.status(400).json({ msg: 'Password must be at least 6 characters' });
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


router.put('/me/avatar', auth, upload.single('avatar'), async(req, res) => {
    if (req.authEntityType !== 'user') {
        return res.status(403).json({ msg: 'Access denied: Not an employee account' });
    }
    try {
        if (!req.file) {
            return res.status(400).json({ msg: 'No avatar file provided' });
        }

        let user = req.user;

        if (user.avatarUrl) {
            let relativePath = user.avatarUrl;
            if (relativePath.startsWith('http')) {
                const urlParts = relativePath.split('/uploads/');
                if (urlParts.length > 1) {
                    relativePath = 'uploads/' + urlParts[1];
                }
            }

            const oldPath = path.join(__dirname, '..', relativePath);
            if (fs.existsSync(oldPath)) {
                try { fs.unlinkSync(oldPath); } catch (e) { console.error("Error deleting old avatar:", e); }
            }
        }

        user.avatarUrl = `uploads/avatars/${req.file.filename}`;

        await user.save();

        const fullAvatarUrl = `${getBaseUrl(req)}/${user.avatarUrl}`;
        res.json({ msg: 'Avatar updated successfully', avatarUrl: fullAvatarUrl });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server Error during avatar upload', error: err.message });
    }
});


router.put('/me/settings', auth, async(req, res) => {
    if (req.authEntityType !== 'user') {
        return res.status(403).json({ msg: 'Access denied: Not an employee account' });
    }
    const { settings } = req.body;
    try {
        let user = req.user;
        user.settings = settings;
        await user.save();
        res.json({ msg: 'Settings updated successfully', settings: user.settings });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error updating settings');
    }
});


router.post('/company/:companyId', auth, addEmployeeRules, validate, async(req, res) => {
    if (req.authEntityType !== 'company' || String(req.company._id) !== String(req.params.companyId)) {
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
            password,
            name: name || email,
            settings: {
                theme: 'light',
                language: 'ru',
                twoFactorAuthEnabled: false,
                sendEmailNotifications: true
            },
            isActive: true
        });
        await user.save();

        const company = await Company.findById(req.params.companyId);
        if (company) {
            company.employeesCount = (company.employeesCount || 0) + 1;
            await company.save();

            const loginUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/login`;
            await sendEmail(
                email,
                `Добро пожаловать в ${company.name || 'SEIM'}`,
                `
            <h3>Ваш аккаунт создан</h3>
            <p>Вы были добавлены в систему компании <b>${company.name}</b>.</p>
            <p><b>Ваш логин:</b> ${email}</p>
            <p><b>Ваш пароль:</b> ${password}</p>
            <p><a href="${loginUrl}">Войти в систему</a></p>
            `
            );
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


router.get('/company/:companyId', auth, async(req, res) => {
    if (req.authEntityType !== 'company' || String(req.company._id) !== String(req.params.companyId)) {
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


router.put('/company/:companyId/:userId', auth, async(req, res) => {
    if (req.authEntityType !== 'company' || String(req.company._id) !== String(req.params.companyId)) {
        return res.status(403).json({ msg: 'Access denied: Not authorized to update employees of this company' });
    }
    const { email, name, password, isActive } = req.body;
    const employeeFields = {};
    if (name !== undefined) employeeFields.name = name;
    if (email !== undefined) employeeFields.email = email;
    if (password) employeeFields.password = password;
    if (isActive !== undefined) employeeFields.isActive = isActive;

    try {
        let employee = await User.findOne({ _id: req.params.userId, company: req.params.companyId });
        if (!employee) {
            return res.status(404).json({ msg: 'Employee not found in this company' });
        }

        if (email && email !== employee.email) {
            const existingUserWithEmail = await User.findOne({ email, company: req.params.companyId });
            if (existingUserWithEmail && String(existingUserWithEmail._id) !== String(employee._id)) {
                return res.status(400).json({ msg: 'Email already in use by another employee in this company' });
            }
        }

        const oldIsActive = employee.isActive;

        if (password) {
            employee.password = password;
        }
        if (name !== undefined) employee.name = name;
        if (email !== undefined) employee.email = email;
        if (isActive !== undefined) employee.isActive = isActive;

        await employee.save();

        if (isActive !== undefined && oldIsActive !== employee.isActive) {
            const company = await Company.findById(req.params.companyId);
            if (company) {
                if (employee.isActive) {
                    company.employeesCount = (company.employeesCount || 0) + 1;
                } else {
                    company.employeesCount = Math.max(0, (company.employeesCount || 0) - 1);
                }
                await company.save();
            }
        }

        res.json({ msg: 'Employee updated successfully' });
    } catch (err) {
        console.error(err.message);
        if (err.code === 11000) {
            return res.status(400).json({ msg: 'Email already in use by another employee in this company' });
        }
        res.status(500).send('Server Error');
    }
});


router.delete('/company/:companyId/:userId', auth, async(req, res) => {
    if (req.authEntityType !== 'company' || String(req.company._id) !== String(req.params.companyId)) {
        return res.status(403).json({ msg: 'Access denied: Not authorized to deactivate employees from this company' });
    }
    try {
        const employee = await User.findOne({ _id: req.params.userId, company: req.params.companyId });
        if (!employee) {
            return res.status(404).json({ msg: 'Employee not found in this company' });
        }

        if (employee.isActive) {
            employee.isActive = false;
            await employee.save();

            const company = await Company.findById(req.params.companyId);
            if (company) {
                company.employeesCount = Math.max(0, (company.employeesCount || 0) - 1);
                await company.save();
            }
            res.json({ msg: 'Employee deactivated successfully' });
        } else {
            res.status(400).json({ msg: 'Employee is already deactivated.' });
        }

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


router.get('/company-profile', auth, async(req, res) => {
    if (req.authEntityType !== 'company') {
        return res.status(403).json({ msg: 'Access denied: Not a company account' });
    }
    try {
        const company = req.company.toObject();
        delete company.password;
        if (company.avatarUrl) {
            company.avatarUrl = `${getBaseUrl(req)}/${company.avatarUrl.replace(/\\/g, '/')}`;
        }
        res.json(company);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


router.put('/company-profile', auth, async(req, res) => {
    if (req.authEntityType !== 'company') {
        return res.status(403).json({ msg: 'Access denied: Not a company account' });
    }
    const { name, email, password, settings } = req.body;
    try {
        let company = req.company;

        if (name !== undefined) company.name = name;
        if (email !== undefined && email !== company.email) {
            const existingCompany = await Company.findOne({ email });
            if (existingCompany && String(existingCompany._id) !== String(company._id)) {
                return res.status(400).json({ msg: 'Email already in use by another company' });
            }
            company.email = email;
        }
        if (password && password.length >= 6) {
            company.password = password;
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

router.put('/company-profile/avatar', auth, upload.single('avatar'), async(req, res) => {
    if (req.authEntityType !== 'company') {
        return res.status(403).json({ msg: 'Access denied: Not a company account' });
    }
    try {
        if (!req.file) {
            return res.status(400).json({ msg: 'No avatar file provided' });
        }
        let company = req.company;

        if (company.avatarUrl) {
            const oldPath = path.join(__dirname, '..', company.avatarUrl);
            if (fs.existsSync(oldPath)) {
                try { fs.unlinkSync(oldPath); } catch (e) {}
            }
        }

        company.avatarUrl = `uploads/avatars/${req.file.filename}`;
        await company.save();

        const fullAvatarUrl = `${getBaseUrl(req)}/${company.avatarUrl}`;
        res.json({ msg: 'Company avatar updated successfully', avatarUrl: fullAvatarUrl });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server Error during avatar upload', error: err.message });
    }
});


module.exports = router;