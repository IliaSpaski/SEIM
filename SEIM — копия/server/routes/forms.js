const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Form = require('../models/Form');
const Project = require('../models/Project');
const Response = require('../models/Response');
const shortid = require('shortid');

router.get('/project/:projectId', auth, async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.projectId, owner: req.user.id });
        if (!project) {
            return res.status(404).json({ msg: 'Project not found or user not authorized' });
        }

        const forms = await Form.find({ project: req.params.projectId, owner: req.user.id })
            .populate('responsesCount')
            .sort({ createdAt: -1 });
        res.json(forms);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/:id', auth, async (req, res) => {
    try {
        const form = await Form.findOne({ _id: req.params.id, owner: req.user.id });

        if (!form) {
            return res.status(404).json({ msg: 'Form not found or user not authorized' });
        }
        res.json(form);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Form not found' });
        }
        res.status(500).send('Server Error');
    }
});

router.get('/:formId/responses', auth, async (req, res) => {
    try {
        const form = await Form.findOne({ _id: req.params.formId, owner: req.user.id });
        if (!form) {
            return res.status(404).json({ msg: 'Form not found or user not authorized' });
        }

        const responses = await Response.find({ form: req.params.formId }).sort({ submittedAt: -1 });
        res.json(responses);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Form or responses not found' });
        }
        res.status(500).send('Server Error');
    }
});

router.get('/:formId/responses/:responseId', auth, async (req, res) => {
    try {
        const form = await Form.findOne({ _id: req.params.formId, owner: req.user.id });
        if (!form) {
            return res.status(404).json({ msg: 'Form not found or user not authorized' });
        }

        const response = await Response.findOne({ _id: req.params.responseId, form: req.params.formId });
        if (!response) {
            return res.status(404).json({ msg: 'Response not found' });
        }
        res.json(response);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Response not found' });
        }
        res.status(500).send('Server Error');
    }
});

router.post('/project/:projectId', auth, async (req, res) => {
    const { title, description, questions, status, displayPiiConsentBlock } = req.body;

    try {
        const project = await Project.findOne({ _id: req.params.projectId, owner: req.user.id });
        if (!project) {
            return res.status(404).json({ msg: 'Project not found or user not authorized' });
        }

        const newForm = new Form({
            owner: req.user.id,
            project: req.params.projectId,
            title,
            description,
            questions: questions || [],
            status: status || 'draft',
            shareSlug: shortid.generate(),
            displayPiiConsentBlock: displayPiiConsentBlock || false
        });

        const form = await newForm.save();
        res.json(form);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.put('/:id', auth, async (req, res) => {
    const { title, description, questions, status, responseLimit, startDate, endDate, collectIpAddress, postSubmitMessage, displayPiiConsentBlock } = req.body;

    const formFields = {};
    if (title !== undefined) formFields.title = title;
    if (description !== undefined) formFields.description = description;
    if (questions !== undefined) formFields.questions = questions;
    if (status !== undefined) formFields.status = status;
    if (responseLimit !== undefined) formFields.responseLimit = responseLimit;
    if (startDate !== undefined) formFields.startDate = startDate;
    if (endDate !== undefined) formFields.endDate = endDate;
    if (collectIpAddress !== undefined) formFields.collectIpAddress = collectIpAddress;
    if (postSubmitMessage !== undefined) formFields.postSubmitMessage = postSubmitMessage;
    if (displayPiiConsentBlock !== undefined) formFields.displayPiiConsentBlock = displayPiiConsentBlock;
    formFields.updatedAt = Date.now();


    try {
        let form = await Form.findOne({ _id: req.params.id, owner: req.user.id });

        if (!form) {
            return res.status(404).json({ msg: 'Form not found or user not authorized' });
        }

        form = await Form.findOneAndUpdate(
            { _id: req.params.id },
            { $set: formFields },
            { new: true }
        );

        res.json(form);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Form not found' });
        }
        res.status(500).send('Server Error');
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        const form = await Form.findOne({ _id: req.params.id, owner: req.user.id });

        if (!form) {
            return res.status(404).json({ msg: 'Form not found or user not authorized' });
        }
        await Response.deleteMany({ form: req.params.id });
        await Form.findOneAndDelete({ _id: req.params.id });

        res.json({ msg: 'Form removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Form not found' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
