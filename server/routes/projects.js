const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Project = require("../models/Project");
const Form = require("../models/Form");
const User = require("../models/User");
const mongoose = require("mongoose");
const { checkUserProjectAccess } = require("../utils/permissions");
const { validate, projectRules } = require("../middleware/validation");
const AdClick = require("../models/AdClick");
const Response = require("../models/Response");

/**
 * @swagger
 * tags:
 *   name: Projects
 *   description: Project management API
 */

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: Get all projects for current user/company
 *     tags: [Projects]
 *     responses:
 *       200:
 *         description: List of projects
 */
router.get("/", auth, async (req, res) => {
  try {
    let projects;
    if (req.authEntityType === "company") {
      projects = await Project.find({ company: req.company._id })
        .populate("formsCount")
        .populate("creator", "name email")
        .sort({ createdAt: -1 });
    } else if (req.authEntityType === "user") {
      if (!req.user.isActive) {
        return res
          .status(403)
          .json({ msg: "Access denied: Your account is deactivated." });
      }
      projects = await Project.find({
        company: req.user.company._id,
        $or: [{ creator: req.user._id }, { collaborators: req.user._id }],
      })
        .populate("formsCount")
        .populate("creator", "name email")
        .sort({ createdAt: -1 });
    } else {
      return res
        .status(403)
        .json({ msg: "Access denied: Invalid authentication type" });
    }
    res.json(projects);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: "Invalid Project ID" });
    }

    let project;
    if (req.authEntityType === "company") {
      project = await Project.findOne({
        _id: id,
        company: req.company._id,
      })
        .populate("formsCount")
        .populate("creator", "name email");
    } else if (req.authEntityType === "user") {
      if (!req.user.isActive) {
        return res
          .status(403)
          .json({ msg: "Access denied: Your account is deactivated." });
      }
      project = await checkUserProjectAccess(
        id,
        req.user._id,
        req.user.company._id,
      );
      if (project) {
        await project.populate("formsCount");
        await project.populate("creator", "name email");
      }
    } else {
      return res
        .status(403)
        .json({ msg: "Access denied: Invalid authentication type" });
    }

    if (!project) {
      return res
        .status(404)
        .json({ msg: "Project not found or unauthorized access" });
    }
    res.json(project);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

/**
 * @swagger
 * /projects:
 *   post:
 *     summary: Create a new project
 *     tags: [Projects]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Project created
 */
router.post("/", auth, projectRules, validate, async (req, res) => {
  if (req.authEntityType !== "user") {
    return res
      .status(403)
      .json({ msg: "Access denied: Only employees can create projects" });
  }
  if (!req.user.isActive) {
    return res
      .status(403)
      .json({ msg: "Access denied: Your account is deactivated." });
  }

  const { name, description } = req.body;

  try {
    const newProject = new Project({
      company: req.user.company._id,
      creator: req.user._id,
      name,
      description,
      collaborators: [req.user._id],
    });

    const project = await newProject.save();
    res.status(201).json(project);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.put("/:id", auth, projectRules, validate, async (req, res) => {
  const { name, description, collaborators } = req.body;
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ msg: "Invalid Project ID" });
  }

  const projectFields = {};
  if (name !== undefined) projectFields.name = name;
  if (description !== undefined) projectFields.description = description;
  projectFields.updatedAt = Date.now();

  try {
    let project;
    if (req.authEntityType === "company") {
      project = await Project.findOne({ _id: id, company: req.company._id });
      if (!project) {
        return res
          .status(404)
          .json({ msg: "Project not found or unauthorized for this company" });
      }
      if (collaborators !== undefined) {
        const validCollaborators = await User.find({
          _id: { $in: collaborators },
          company: req.company._id,
          isActive: true,
        }).select("_id");
        projectFields.collaborators = validCollaborators.map((u) => u._id);
      }
    } else if (req.authEntityType === "user") {
      if (!req.user.isActive) {
        return res
          .status(403)
          .json({ msg: "Access denied: Your account is deactivated." });
      }
      project = await checkUserProjectAccess(
        id,
        req.user._id,
        req.user.company._id,
      );
      if (!project) {
        return res
          .status(404)
          .json({ msg: "Project not found or unauthorized for this user" });
      }
      if (collaborators !== undefined) {
        return res.status(403).json({
          msg: "Access denied: Only company administrators can manage collaborators",
        });
      }
    } else {
      return res
        .status(403)
        .json({ msg: "Access denied: Invalid authentication type" });
    }

    project = await Project.findOneAndUpdate(
      { _id: id },
      { $set: projectFields },
      { new: true },
    );

    res.json(project);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.delete("/:id", auth, async (req, res) => {
  if (req.authEntityType !== "company") {
    return res.status(403).json({
      msg: "Access denied: Only company administrators can delete projects",
    });
  }
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ msg: "Invalid Project ID" });
  }

  try {
    const project = await Project.findOne({
      _id: id,
      company: req.company._id,
    });

    if (!project) {
      return res.status(404).json({ msg: "Project not found or unauthorized" });
    }

    const forms = await Form.find({ project: id });
    const formIds = forms.map((f) => f._id);
    await AdClick.deleteMany({ form: { $in: formIds } });
    await Response.deleteMany({ form: { $in: formIds } });
    await Form.deleteMany({ project: id });

    // Затем удаляем сам проект
    await Project.findOneAndDelete({ _id: id });

    res.status(200).json({ msg: "Project and associated forms removed" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.get("/:projectId/employees", auth, async (req, res) => {
  if (req.authEntityType !== "company") {
    return res.status(403).json({
      msg: "Access denied: Only company administrators can view employees for project assignment",
    });
  }
  const { projectId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return res.status(400).json({ msg: "Invalid Project ID" });
  }

  try {
    const project = await Project.findById(projectId);
    if (!project || String(project.company) !== String(req.company._id)) {
      return res
        .status(404)
        .json({ msg: "Project not found or not in your company" });
    }
    const employees = await User.find({
      company: req.company._id,
      isActive: true,
    }).select("name email");
    res.json(employees);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
