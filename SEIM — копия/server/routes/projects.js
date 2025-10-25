const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Project = require("../models/Project");
const Form = require("../models/Form");

router.get("/", auth, async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.user.id })
      .populate("formsCount")
      .sort({ createdAt: -1 });
    // Всегда возвращаем 200 OK с массивом, даже если он пустой
    res.json(projects);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user.id,
    }).populate("formsCount");

    if (!project) {
      return res.status(404).json({ msg: "Project not found" });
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

router.post("/", auth, async (req, res) => {
  const { name, description } = req.body;

  try {
    const newProject = new Project({
      owner: req.user.id,
      name,
      description,
    });

    const project = await newProject.save();
    res.status(201).json(project); // Возвращаем 201 Created для нового ресурса
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.put("/:id", auth, async (req, res) => {
  const { name, description } = req.body;

  const projectFields = {};
  if (name !== undefined) projectFields.name = name;
  if (description !== undefined) projectFields.description = description;
  projectFields.updatedAt = Date.now();

  try {
    let project = await Project.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!project) {
      return res.status(404).json({ msg: "Project not found" });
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

router.delete("/:id", auth, async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!project) {
      return res.status(404).json({ msg: "Project not found" });
    }

    await Form.deleteMany({ project: req.params.id });

    await Project.findOneAndDelete({ _id: req.params.id });

    res.status(200).json({ msg: "Project and associated forms removed" }); // 200 OK на успешное удаление
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ msg: "Project not found" });
    }
    res.status(500).send("Server Error");
  }
});

module.exports = router;
