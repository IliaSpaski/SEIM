const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Project = require('../models/Project');
const Form = require('../models/Form');
const Response = require('../models/Response');
const mongoose = require('mongoose');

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

router.get('/projects', auth, async (req, res) => {
    try {
        let matchQuery = {};
        if (req.authEntityType === 'user') {
            if (!req.user.isActive) { 
                return res.status(403).json({ msg: 'Access denied: Your account is deactivated.' });
            }
            matchQuery = {
                company: new mongoose.Types.ObjectId(req.user.company._id),
                $or: [
                    { creator: new mongoose.Types.ObjectId(req.user._id) },
                    { collaborators: new mongoose.Types.ObjectId(req.user._id) }
                ]
            };
        } else if (req.authEntityType === 'company') {
            matchQuery = { company: new mongoose.Types.ObjectId(req.company._id) };
        } else {
            return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
        }

        const projects = await Project.aggregate([
            { $match: matchQuery },
            {
                $lookup: {
                    from: 'forms',
                    localField: '_id',
                    foreignField: 'project',
                    as: 'forms'
                }
            },
            {
                $addFields: {
                    formsCount: { $size: '$forms' },
                    formIds: '$forms._id'
                }
            },
            {
                $lookup: {
                    from: 'responses',
                    localField: 'formIds',
                    foreignField: 'form',
                    as: 'allResponsesForProject'
                }
            },
            {
                $addFields: {
                    totalResponses: { $size: '$allResponsesForProject' }
                }
            },
            {
                $project: {
                    _id: 1,
                    name: 1,
                    description: 1,
                    formsCount: 1,
                    totalResponses: 1,
                    createdAt: 1
                }
            },
            { $sort: { createdAt: -1 } }
        ]);

        res.json(projects);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/projects/:projectId/forms', auth, async (req, res) => {
    try {
        const { projectId } = req.params;

        let project;
        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({ msg: 'Invalid Project ID' });
        }

        if (req.authEntityType === 'user') {
            if (!req.user.isActive) { 
                return res.status(403).json({ msg: 'Access denied: Your account is deactivated.' });
            }
            project = await checkUserProjectAccess(projectId, req.user._id, req.user.company._id);
        } else if (req.authEntityType === 'company') {
            project = await Project.findOne({ _id: projectId, company: req.company._id });
        } else {
            return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
        }

        if (!project) {
            return res.status(404).json({ msg: 'Project not found or unauthorized access' });
        }

        const formsAnalytics = await Form.aggregate([
            { $match: { project: new mongoose.Types.ObjectId(projectId) } },
            {
                $lookup: {
                    from: 'responses',
                    localField: '_id',
                    foreignField: 'form',
                    as: 'responses'
                }
            },
            {
                $addFields: {
                    responsesCount: { $size: '$responses' }
                }
            },
            {
                $project: {
                    _id: 1,
                    title: 1,
                    description: 1,
                    status: 1,
                    responsesCount: 1,
                    createdAt: 1
                }
            },
            { $sort: { createdAt: -1 } }
        ]);

        res.json(formsAnalytics);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

router.get('/forms/:formId/responses-breakdown', auth, async (req, res) => {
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
            return res.status(403).json({ msg: 'Access denied: Not authorized to view analytics for this form' });
        }

        const responses = await Response.find({ form: formId });

        const questionAnalytics = {};
        for (const question of form.questions) {
            if (['single-choice', 'multiple-choice', 'dropdown', 'scale'].includes(question.type)) {
                const answerDistribution = {};
                responses.forEach(response => {
                    const answer = response.answers.find(a => String(a.questionId) === String(question.id));
                    if (answer && answer.answer !== undefined && answer.answer !== null) {
                        if (Array.isArray(answer.answer)) {
                            answer.answer.forEach(val => {
                                answerDistribution[val] = (answerDistribution[val] || 0) + 1;
                            });
                        } else {
                            answerDistribution[String(answer.answer)] = (answerDistribution[String(answer.answer)] || 0) + 1;
                        }
                    }
                });
                questionAnalytics[question.id] = {
                    questionText: question.text,
                    type: question.type,
                    distribution: answerDistribution,
                    options: question.options,
                    scaleMin: question.scaleMin,
                    scaleMax: question.scaleMax
                };
            }
        }

        const responsesOverTime = {};
        responses.forEach(response => {
            const date = new Date(response.submittedAt).toISOString().split('T')[0];
            responsesOverTime[date] = (responsesOverTime[date] || 0) + 1;
        });

        res.json({
            formTitle: form.title,
            totalResponses: responses.length,
            questions: questionAnalytics,
            responsesOverTime: responsesOverTime
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
