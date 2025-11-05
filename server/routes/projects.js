const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Project = require("../models/Project");
const Form = require("../models/Form");
const User = require("../models/User"); // To check for collaborators

// @route   GET api/projects
// @desc    Get all projects for authenticated company OR projects collaborated by user
// @access  Private (Company or User)
router.get("/", auth, async (req, res) => {
  try {
    let projects;
    if (req.authEntityType === 'company') {
      projects = await Project.find({ company: req.company.id })
        .populate("formsCount")
        .sort({ createdAt: -1 });
    } else if (req.authEntityType === 'user') {
      projects = await Project.find({
        company: req.user.company,
        $or: [
          { creator: req.user.id },
          { collaborators: req.user.id }
        ]
      })
        .populate("formsCount")
        .sort({ createdAt: -1 });
    } else {
      return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
    }
    res.json(projects);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET api/projects/:id
// @desc    Get a single project by ID
// @access  Private (Company or User)
router.get("/:id", auth, async (req, res) => {
  try {
    let project;
    if (req.authEntityType === 'company') {
      project = await Project.findOne({
        _id: req.params.id,
        company: req.company.id,
      }).populate("formsCount");
    } else if (req.authEntityType === 'user') {
      project = await Project.findOne({
        _id: req.params.id,
        company: req.user.company,
        $or: [
            { creator: req.user.id },
            { collaborators: req.user.id }
        ]
      }).populate("formsCount");
    } else {
        return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
    }

    if (!project) {
      return res.status(404).json({ msg: "Project not found or unauthorized access" });
    }
    res.json(project);
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Project not found" });
    }
    res.status(500).send("Server Error");
  }
});

// @route   POST api/projects
// @desc    Create a new project
// @access  Private (User only for now, can be company admin)
router.post("/", auth, async (req, res) => {
  if (req.authEntityType !== 'user') {
    return res.status(403).json({ msg: 'Access denied: Only employees can create projects' });
  }

  const { name, description } = req.body;

  try {
    const newProject = new Project({
      company: req.user.company,
      creator: req.user.id,
      name,
      description,
      collaborators: [req.user.id] // Creator is automatically a collaborator
    });

    const project = await newProject.save();
    res.status(201).json(project);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Helper to check project access for a user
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
}

// @route   PUT api/projects/:id
// @desc    Update a project
// @access  Private (Company or User)
router.put("/:id", auth, async (req, res) => {
  const { name, description, collaborators } = req.body;

  const projectFields = {};
  if (name !== undefined) projectFields.name = name;
  if (description !== undefined) projectFields.description = description;
  projectFields.updatedAt = Date.now();

  try {
    let project;
    if (req.authEntityType === 'company') {
        project = await Project.findOne({ _id: req.params.id, company: req.company.id });
        if (!project) {
            return res.status(404).json({ msg: "Project not found or unauthorized for this company" });
        }
        if (collaborators !== undefined) {
             const validCollaborators = await User.find({_id: {$in: collaborators}, company: req.company.id}).select('_id');
             projectFields.collaborators = validCollaborators.map(u => u._id);
        }
    } else if (req.authEntityType === 'user') {
        project = await checkUserProjectAccess(req.params.id, req.user.id, req.user.company);
        if (!project) {
            return res.status(404).json({ msg: "Project not found or unauthorized for this user" });
        }
        // Users can only update basic fields, not collaborators (for simplicity in this refactor)
        // If collaborators are sent by a user, ignore them
        if (collaborators !== undefined) {
            return res.status(403).json({ msg: 'Access denied: Only company administrators can manage collaborators' });
        }
    } else {
        return res.status(403).json({ msg: 'Access denied: Invalid authentication type' });
    }

    project = await Project.findOneAndUpdate(
      { _id: req.params.id },
      { $set: projectFields },
      { new: true }
    );

    res.json(project);
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Project not found" });
    }
    res.status(500).send("Server Error");
  }
});

// @route   DELETE api/projects/:id
// @desc    Delete a project
// @access  Private (Company only)
router.delete("/:id", auth, async (req, res) => {
  if (req.authEntityType !== 'company') {
    return res.status(403).json({ msg: 'Access denied: Only company administrators can delete projects' });
  }

  try {
    const project = await Project.findOne({
      _id: req.params.id,
      company: req.company.id,
    });

    if (!project) {
      return res.status(404).json({ msg: "Project not found or unauthorized" });
    }

    await Form.deleteMany({ project: req.params.id });
    await Project.findOneAndDelete({ _id: req.params.id });

    res.status(200).json({ msg: "Project and associated forms removed" });
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Project not found" });
    }
    res.status(500).send("Server Error");
  }
});

// @route   PUT api/projects/:id/collaborators
// @desc    Update collaborators for a project
// @access  Private (Company only)
router.put('/:id/collaborators', auth, async (req, res) => {
    if (req.authEntityType !== 'company') {
        return res.status(403).json({ msg: 'Access denied: Only company administrators can manage collaborators' });
    }

    const { collaborators } = req.body; // Array of user IDs

    try {
        let project = await Project.findOne({ _id: req.params.id, company: req.company.id });
        if (!project) {
            return res.status(404).json({ msg: 'Project not found or not owned by your company' });
        }

        const validCollaborators = await User.find({ _id: { $in: collaborators }, company: req.company.id }).select('_id');
        project.collaborators = validCollaborators.map(u => u._id);
        await project.save();

        res.json({ msg: 'Collaborators updated successfully', project });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});


module.exports = router;
