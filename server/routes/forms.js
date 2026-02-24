const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Form = require("../models/Form");
const Project = require("../models/Project");
const Response = require("../models/Response");
const shortid = require("shortid");
const mongoose = require("mongoose");
const { Parser } = require("json2csv");
const { checkUserProjectAccess } = require("../utils/permissions");
const AdClick = require("../models/AdClick");
const { trackEvent } = require("../utils/analyticsTracker");

router.get("/project/:projectId", auth, async (req, res) => {
  try {
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ msg: "Invalid Project ID" });
    }

    let project;
    if (req.authEntityType === "company") {
      project = await Project.findOne({
        _id: projectId,
        company: req.company._id,
      });
    } else if (req.authEntityType === "user") {
      if (!req.user.isActive) {
        return res
          .status(403)
          .json({ msg: "Access denied: Your account is deactivated." });
      }
      project = await checkUserProjectAccess(
        projectId,
        req.user._id,
        req.user.company._id,
      );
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
    let forms = await Form.find({ project: projectId })
      .populate("responsesCount")
      .populate("owner", "name email")
      .lean();
    const formsWithLastResponse = await Promise.all(
      forms.map(async (form) => {
        const lastResponse = await Response.findOne({ form: form._id })
          .sort({ submittedAt: -1 })
          .select("submittedAt");

        return {
          ...form,
          lastResponseAt: lastResponse ? lastResponse.submittedAt : null,
        };
      }),
    );

    formsWithLastResponse.sort((a, b) => {
      const dateA = a.lastResponseAt
        ? new Date(a.lastResponseAt)
        : new Date(a.createdAt);
      const dateB = b.lastResponseAt
        ? new Date(b.lastResponseAt)
        : new Date(b.createdAt);
      return dateB - dateA;
    });

    res.json(formsWithLastResponse);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: "Invalid Form ID" });
    }

    const form = await Form.findById(id);
    if (!form) {
      return res.status(404).json({ msg: "Form not found" });
    }

    let project;
    if (req.authEntityType === "company") {
      project = await Project.findOne({
        _id: form.project,
        company: req.company._id,
      });
    } else if (req.authEntityType === "user") {
      if (!req.user.isActive) {
        return res
          .status(403)
          .json({ msg: "Access denied: Your account is deactivated." });
      }
      project = await checkUserProjectAccess(
        form.project,
        req.user._id,
        req.user.company._id,
      );
    } else {
      return res
        .status(403)
        .json({ msg: "Access denied: Invalid authentication type" });
    }

    if (!project) {
      return res
        .status(403)
        .json({ msg: "Access denied: Not authorized to view this form" });
    }

    res.json(form);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.get("/:formId/responses", auth, async (req, res) => {
  try {
    const { formId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    if (!mongoose.Types.ObjectId.isValid(formId)) {
      return res.status(400).json({ msg: "Invalid Form ID" });
    }

    const form = await Form.findById(formId);
    if (!form) {
      return res.status(404).json({ msg: "Form not found" });
    }

    let project;
    if (req.authEntityType === "company") {
      project = await Project.findOne({
        _id: form.project,
        company: req.company._id,
      });
    } else if (req.authEntityType === "user") {
      if (!req.user.isActive) {
        return res
          .status(403)
          .json({ msg: "Access denied: Your account is deactivated." });
      }
      project = await checkUserProjectAccess(
        form.project,
        req.user._id,
        req.user.company._id,
      );
    } else {
      return res
        .status(403)
        .json({ msg: "Access denied: Invalid authentication type" });
    }

    if (!project) {
      return res.status(403).json({
        msg: "Access denied: Not authorized to view responses for this form",
      });
    }

    const total = await Response.countDocuments({ form: formId });

    const responses = await Response.find({ form: formId })
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      data: responses,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.get("/:formId/responses/:responseId", auth, async (req, res) => {
  try {
    const { formId, responseId } = req.params;
    if (
      !mongoose.Types.ObjectId.isValid(formId) ||
      !mongoose.Types.ObjectId.isValid(responseId)
    ) {
      return res.status(400).json({ msg: "Invalid IDs provided" });
    }

    const form = await Form.findById(formId);
    if (!form) {
      return res.status(404).json({ msg: "Form not found" });
    }

    let project;
    if (req.authEntityType === "company") {
      project = await Project.findOne({
        _id: form.project,
        company: req.company._id,
      });
    } else if (req.authEntityType === "user") {
      if (!req.user.isActive) {
        return res
          .status(403)
          .json({ msg: "Access denied: Your account is deactivated." });
      }
      project = await checkUserProjectAccess(
        form.project,
        req.user._id,
        req.user.company._id,
      );
    } else {
      return res
        .status(403)
        .json({ msg: "Access denied: Invalid authentication type" });
    }

    if (!project) {
      return res
        .status(403)
        .json({ msg: "Access denied: Not authorized to view this response" });
    }

    const response = await Response.findOne({ _id: responseId, form: formId });
    if (!response) {
      return res.status(404).json({ msg: "Response not found" });
    }
    res.json(response);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.post("/project/:projectId", auth, async (req, res) => {
  if (req.authEntityType !== "user") {
    return res
      .status(403)
      .json({ msg: "Access denied: Only employees can create forms" });
  }
  if (!req.user.isActive) {
    return res
      .status(403)
      .json({ msg: "Access denied: Your account is deactivated." });
  }
  const {
    title,
    description,
    questions,
    status,
    displayPiiConsentBlock,
    adIndicator,
  } = req.body;
  const { projectId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return res.status(400).json({ msg: "Invalid Project ID" });
  }

  try {
    const project = await checkUserProjectAccess(
      projectId,
      req.user._id,
      req.user.company._id,
    );
    if (!project) {
      return res
        .status(404)
        .json({ msg: "Project not found or user not authorized" });
    }

    const newForm = new Form({
      owner: req.user._id,
      project: projectId,
      title,
      description,
      questions: questions || [],
      status: status || "draft",
      shareSlug: shortid.generate(),
      displayPiiConsentBlock: displayPiiConsentBlock || false,
      adIndicator: adIndicator || "belforms_promo",
    });

    const form = await newForm.save();
    await trackEvent("form_create");
    res.json(form);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.put("/:id", auth, async (req, res) => {
  const {
    title,
    description,
    questions,
    status,
    responseLimit,
    startDate,
    endDate,
    collectIpAddress,
    postSubmitMessage,
    displayPiiConsentBlock,
    adIndicator,
    limitOneResponsePerIp,
  } = req.body;
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ msg: "Invalid Form ID" });
  }
  const formFields = {};
  if (title !== undefined) formFields.title = title;
  if (description !== undefined) formFields.description = description;
  if (questions !== undefined) formFields.questions = questions;
  if (status !== undefined) formFields.status = status;
  if (responseLimit !== undefined) formFields.responseLimit = responseLimit;
  if (startDate !== undefined) formFields.startDate = startDate;
  if (endDate !== undefined) formFields.endDate = endDate;
  if (collectIpAddress !== undefined)
    formFields.collectIpAddress = collectIpAddress;
  if (limitOneResponsePerIp !== undefined)
    formFields.limitOneResponsePerIp = limitOneResponsePerIp;
  if (postSubmitMessage !== undefined)
    formFields.postSubmitMessage = postSubmitMessage;
  if (displayPiiConsentBlock !== undefined)
    formFields.displayPiiConsentBlock = displayPiiConsentBlock;
  if (adIndicator !== undefined) formFields.adIndicator = adIndicator;
  formFields.updatedAt = Date.now();

  try {
    let form = await Form.findById(id);
    if (!form) {
      return res.status(404).json({ msg: "Form not found" });
    }

    let project;
    if (req.authEntityType === "company") {
      project = await Project.findOne({
        _id: form.project,
        company: req.company._id,
      });
    } else if (req.authEntityType === "user") {
      if (!req.user.isActive) {
        return res
          .status(403)
          .json({ msg: "Access denied: Your account is deactivated." });
      }
      project = await checkUserProjectAccess(
        form.project,
        req.user._id,
        req.user.company._id,
      );
    } else {
      return res
        .status(403)
        .json({ msg: "Access denied: Invalid authentication type" });
    }

    if (!project) {
      return res
        .status(403)
        .json({ msg: "Access denied: Not authorized to update this form" });
    }

    form = await Form.findOneAndUpdate(
      { _id: id },
      { $set: formFields },
      { new: true },
    );

    res.json(form);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.delete("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: "Invalid Form ID" });
    }

    let form = await Form.findById(id);
    if (!form) {
      return res.status(404).json({ msg: "Form not found" });
    }

    let isAuthorized = false;
    if (req.authEntityType === "company") {
      const project = await Project.findOne({
        _id: form.project,
        company: req.company._id,
      });
      isAuthorized = !!project;
    } else if (req.authEntityType === "user") {
      if (!req.user.isActive) {
        return res
          .status(403)
          .json({ msg: "Access denied: Your account is deactivated." });
      }
      isAuthorized = String(form.owner) === String(req.user._id);
    }

    if (!isAuthorized) {
      return res
        .status(403)
        .json({ msg: "Access denied: Not authorized to delete this form" });
    }

    await AdClick.deleteMany({ form: id });
    await Response.deleteMany({ form: id });
    await Form.findOneAndDelete({ _id: id });

    res.json({ msg: "Form removed" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.get("/:formId/responses/export/csv", auth, async (req, res) => {
  const { formId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(formId)) {
    return res.status(400).json({ msg: "Invalid Form ID" });
  }

  try {
    const form = await Form.findById(formId);
    if (!form) return res.status(404).json({ msg: "Form not found" });
    let project;
    if (req.authEntityType === "company") {
      project = await Project.findOne({
        _id: form.project,
        company: req.company._id,
      });
    } else if (req.authEntityType === "user") {
      if (!req.user.isActive)
        return res.status(403).json({ msg: "Access denied" });
      project = await checkUserProjectAccess(
        form.project,
        req.user._id,
        req.user.company._id,
      );
    }
    if (!project) return res.status(403).json({ msg: "Access denied" });

    const responses = await Response.find({ form: formId }).lean();

    if (responses.length === 0) {
      return res.status(404).json({ msg: "No responses found" });
    }

    const fields = [
      { label: "ID Ответа", value: (row) => row._id.toString() },
      {
        label: "Дата и Время",
        value: (row) => new Date(row.submittedAt).toLocaleString("ru-RU"),
      },
      { label: "IP Адрес", value: (row) => row.ipAddress || "-" },
    ];

    form.questions.forEach((q) => {
      if (!["section", "description", "image-video"].includes(q.type)) {
        fields.push({
          label: q.text,
          value: (row) => {
            const ans = row.answers.find(
              (a) => String(a.questionId) === String(q.id),
            );
            if (!ans || ans.answer === undefined || ans.answer === null)
              return "";

            let rawValue = ans.answer;

            if (Array.isArray(rawValue)) {
              return rawValue.join(" | ");
            } else if (rawValue instanceof Date) {
              return new Date(rawValue).toLocaleString("ru-RU");
            } else if (typeof rawValue === "string") {
              return rawValue.replace(/(\r\n|\n|\r)/gm, " ");
            }
            return String(rawValue);
          },
        });
      }
    });

    const json2csvParser = new Parser({
      fields,
      withBOM: true,
      delimiter: ";",
    });
    const csv = json2csvParser.parse(responses);

    const safeTitle = form.title.replace(/[^a-z0-9а-яё]/gi, "_");
    const filename = `${safeTitle}_${
      new Date().toISOString().split("T")[0]
    }.csv`;

    res.header("Content-Type", "text/csv; charset=utf-8");
    res.attachment(filename);
    res.send(csv);
  } catch (err) {
    console.error("CSV Export Error:", err.message);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
