const express = require('express');
const router = express.Router();
const Form = require('../models/Form');
const Response = require('../models/Response');
const User = require('../models/User'); 
const { sendEmail } = require('../utils/emailService');

router.get('/:shareSlug', async (req, res) => {
    try {
        const form = await Form.findOne({ shareSlug: req.params.shareSlug }).select('-owner -status -responseLimit -createdAt -updatedAt');

        if (!form) {
            return res.status(404).json({ msg: 'Form not found or not published' });
        }

        if (form.status === 'draft') {
            return res.status(403).json({ msg: 'This form is not yet published' });
        }

        const now = new Date();
        if (form.startDate && form.startDate > now) {
            return res.status(403).json({ msg: 'This form is not active yet.' });
        }
        if (form.endDate && form.endDate < now) {
            return res.status(403).json({ msg: 'This form has closed.' });
        }

        res.json(form);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.post('/:shareSlug/submit', async (req, res) => {
    const { answers } = req.body;
    const ipAddress = req.ip;

    try {
        const form = await Form.findOne({ shareSlug: req.params.shareSlug });

        if (!form) {
            return res.status(404).json({ msg: 'Form not found' });
        }

        const now = new Date();
        if (form.status === 'draft' || (form.startDate && form.startDate > now) || (form.endDate && form.endDate < now)) {
            return res.status(403).json({ msg: 'This form is not accepting responses.' });
        }

        if (form.responseLimit) {
             const existingResponsesCount = await Response.countDocuments({ form: form._id });
             if (existingResponsesCount >= form.responseLimit) {
                 return res.status(403).json({ msg: 'This form has reached its response limit.' });
             }
        }

        const newResponse = new Response({
            form: form._id,
            answers,
            ipAddress: form.collectIpAddress ? ipAddress : undefined
        });

        await newResponse.save();

        const owner = await User.findById(form.owner);
        
        if (owner && owner.settings && owner.settings.sendEmailNotifications) {
            const dashboardLink = `${process.env.CLIENT_URL || 'http://localhost:3000'}/forms/${form._id}/responses/${newResponse._id}`;
            await sendEmail(
                owner.email,
                `Новый ответ: ${form.title}`,
                `
                <h3>Получен новый ответ на форму "${form.title}"</h3>
                <p>Всего ответов: ${await Response.countDocuments({ form: form._id })}</p>
                <p><a href="${dashboardLink}">Посмотреть детали ответа</a></p>
                `
            );
        }

        res.status(200).json({ msg: form.postSubmitMessage });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;