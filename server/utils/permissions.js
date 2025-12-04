const Project = require('../models/Project');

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

module.exports = { checkUserProjectAccess };