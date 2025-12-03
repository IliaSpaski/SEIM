const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Form = require('../models/Form');
const Project = require('../models/Project');
const Response = require('../models/Response');
const shortid = require('shortid');
const mongoose = require('mongoose');

// Helper to check user access to a project
const checkUserProjectAccess = async (projectId, userId, companyId) => {
    const project = await Project.findOne({
        _id: projectId,
        company: companyId,
        $or: [
            { creator: userId },
            { collaborators: userId }
        ]
    });
    return project;
};

// @route   GET /api/forms/project/:projectId
// @desc    Get all forms for a specific project
// @access  Private (Company Admin or Project Collaborator)
router.get('/project/:projectId', auth, async (req, res) => {
    try {
        const { projectId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({ msg: 'Invalid Project ID' });
        }

        let project;
        if (req.authEntityType === 'company') {
            project = await Project.findOne({ _id: projectId, company: req.company._id });
        } else if (req.authEntityType === 'user') {
            if (!req.user.isActive) {
                return res.status(403).json({ msg: 'Access denied: Your account is deactivated.' });
            }
            project = await checkUserProjectAccess(projectId, req.user._id, req.user.company._id);
        } else {
            return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
        }

        if (!project) {
            return res.status(404).json({ msg: 'Project not found or unauthorized access' });
        }

        const forms = await Form.find({ project: projectId })
            .populate('responsesCount')
            .populate('owner', 'name email')
            .sort({ createdAt: -1 });
        res.json(forms);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ msg: 'Invalid Form ID' });
        }

        const form = await Form.findById(id);
        if (!form) {
            return res.status(404).json({ msg: 'Form not found' });
        }

        let project;
        if (req.authEntityType === 'company') {
            project = await Project.findOne({ _id: form.project, company: req.company._id });
        } else if (req.authEntityType === 'user') {
            if (!req.user.isActive) {
                return res.status(403).json({ msg: 'Access denied: Your account is deactivated.' });
            }
            project = await checkUserProjectAccess(form.project, req.user._id, req.user.company._id);
        } else {
            return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
        }

        if (!project) {
            return res.status(403).json({ msg: 'Access denied: Not authorized to view this form' });
        }

        res.json(form);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/:formId/responses', auth, async (req, res) => {
    try {
        const { formId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(formId)) {
            return res.status(400).json({ msg: 'Invalid Form ID' });
        }

        const form = await Form.findById(formId);
        if (!form) {
            return res.status(404).json({ msg: 'Form not found' });
        }

        let project;
        if (req.authEntityType === 'company') {
            project = await Project.findOne({ _id: form.project, company: req.company._id });
        } else if (req.authEntityType === 'user') {
            if (!req.user.isActive) {
                return res.status(403).json({ msg: 'Access denied: Your account is deactivated.' });
            }
            project = await checkUserProjectAccess(form.project, req.user._id, req.user.company._id);
        } else {
            return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
        }

        if (!project) {
            return res.status(403).json({ msg: 'Access denied: Not authorized to view responses for this form' });
        }

        const responses = await Response.find({ form: formId }).sort({ submittedAt: -1 });
        res.json(responses);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/:formId/responses/:responseId', auth, async (req, res) => {
    try {
        const { formId, responseId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(formId) || !mongoose.Types.ObjectId.isValid(responseId)) {
            return res.status(400).json({ msg: 'Invalid IDs provided' });
        }

        const form = await Form.findById(formId);
        if (!form) {
            return res.status(404).json({ msg: 'Form not found' });
        }

        let project;
        if (req.authEntityType === 'company') {
            project = await Project.findOne({ _id: form.project, company: req.company._id });
        } else if (req.authEntityType === 'user') {
            if (!req.user.isActive) {
                return res.status(403).json({ msg: 'Access denied: Your account is deactivated.' });
            }
            project = await checkUserProjectAccess(form.project, req.user._id, req.user.company._id);
        } else {
            return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
        }

        if (!project) {
            return res.status(403).json({ msg: 'Access denied: Not authorized to view this response' });
        }

        const response = await Response.findOne({ _id: responseId, form: formId });
        if (!response) {
            return res.status(404).json({ msg: 'Response not found' });
        }
        res.json(response);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.post('/project/:projectId', auth, async (req, res) => {
    if (req.authEntityType !== 'user') {
        return res.status(403).json({ msg: 'Access denied: Only employees can create forms' });
    }
    if (!req.user.isActive) {
        return res.status(403).json({ msg: 'Access denied: Your account is deactivated.' });
    }

    const { title, description, questions, status, displayPiiConsentBlock } = req.body;
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({ msg: 'Invalid Project ID' });
    }

    try {
        const project = await checkUserProjectAccess(projectId, req.user._id, req.user.company._id);
        if (!project) {
            return res.status(404).json({ msg: 'Project not found or user not authorized' });
        }

        const newForm = new Form({
            owner: req.user._id,
            project: projectId,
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
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ msg: 'Invalid Form ID' });
    }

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
        let form = await Form.findById(id);
        if (!form) {
            return res.status(404).json({ msg: 'Form not found' });
        }

        let project;
        if (req.authEntityType === 'company') {
            project = await Project.findOne({ _id: form.project, company: req.company._id });
        } else if (req.authEntityType === 'user') {
            if (!req.user.isActive) {
                return res.status(403).json({ msg: 'Access denied: Your account is deactivated.' });
            }
            project = await checkUserProjectAccess(form.project, req.user._id, req.user.company._id);
        } else {
            return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
        }

        if (!project) {
            return res.status(403).json({ msg: 'Access denied: Not authorized to update this form' });
        }

        form = await Form.findOneAndUpdate(
            { _id: id },
            { $set: formFields },
            { new: true }
        );

        res.json(form);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ msg: 'Invalid Form ID' });
        }

        let form = await Form.findById(id);
        if (!form) {
            return res.status(404).json({ msg: 'Form not found' });
        }

        let isAuthorized = false;
        if (req.authEntityType === 'company') {
            const project = await Project.findOne({ _id: form.project, company: req.company._id });
            isAuthorized = !!project;
        } else if (req.authEntityType === 'user') {
            if (!req.user.isActive) {
                return res.status(403).json({ msg: 'Access denied: Your account is deactivated.' });
            }
            isAuthorized = String(form.owner) === String(req.user._id);
        }

        if (!isAuthorized) {
            return res.status(403).json({ msg: 'Access denied: Not authorized to delete this form' });
        }

        await Response.deleteMany({ form: id });
        await Form.findOneAndDelete({ _id: id });

        res.json({ msg: 'Form removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


router.get('/:formId/responses/export/csv', auth, async (req, res) => {
    const { formId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(formId)) {
        return res.status(400).json({ msg: 'Invalid Form ID' });
    }

    try {
        const form = await Form.findById(formId);
        if (!form) {
            return res.status(404).json({ msg: 'Form not found' });
        }

        let project;
        if (req.authEntityType === 'company') {
            project = await Project.findOne({ _id: form.project, company: req.company._id });
        } else if (req.authEntityType === 'user') {
            if (!req.user.isActive) {
                return res.status(403).json({ msg: 'Access denied: Your account is deactivated.' });
            }
            project = await checkUserProjectAccess(form.project, req.user._id, req.user.company._id);
        } else {
            return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
        }

        if (!project) {
            return res.status(403).json({ msg: 'Access denied: Not authorized to export responses for this form' });
        }

        const responses = await Response.find({ form: formId }).lean(); 
        
        if (responses.length === 0) {
            return res.status(404).json({ msg: 'No responses found for this form.' });
        }

        const headers = ['Response ID', 'Submitted At', 'IP Address'];
        const questionMap = new Map();
        form.questions.forEach(q => {
            if (!['section', 'description', 'image-video'].includes(q.type)) { 
                headers.push(q.text);
                questionMap.set(q.id.toString(), q.text);
            }
        });

        let csvContent = headers.map(header => `"${header.replace(/"/g, '""')}"`).join(',') + '\n';

        responses.forEach(response => {
            const row = [
                `"${response._id}"`,
                `"${new Date(response.submittedAt).toLocaleString()}"`,
                `"${response.ipAddress || 'N/A'}"`
            ];
            
            const answerMap = new Map();
            response.answers.forEach(ans => answerMap.set(ans.questionId.toString(), ans.answer));

            form.questions.forEach(q => {
                if (!['section', 'description', 'image-video'].includes(q.type)) {
                    let answer = answerMap.get(q.id.toString());
                    if (Array.isArray(answer)) {
                        answer = answer.join(';'); 
                    } else if (answer instanceof Date) {
                        answer = new Date(answer).toLocaleString();
                    }
                    row.push(`"${String(answer || '').replace(/"/g, '""')}"`);
                }
            });
            csvContent += row.join(',') + '\n';
        });

        res.header('Content-Type', 'text/csv');
        res.attachment(`${form.title.replace(/[^a-z0-9]/gi, '_')}_responses.csv`);
        res.send(csvContent);

    } catch (err) {
        console.error('Error exporting responses to CSV:', err.message);
        res.status(500).send('Server Error during CSV export');
    }
});

module.exports = router;
