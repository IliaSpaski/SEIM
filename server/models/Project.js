const mongoose = require('mongoose');
const shortid = require('shortid');

const ProjectSchema = new mongoose.Schema({
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        required: true
    },
    creator: { // The user who created this project within the company
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        default: shortid.generate
    },
    collaborators: [{ // Users within the company who can work on this project
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

ProjectSchema.virtual('formsCount', {
    ref: 'Form',
    localField: '_id',
    foreignField: 'project',
    count: true
});

module.exports = mongoose.model('Project', ProjectSchema);
