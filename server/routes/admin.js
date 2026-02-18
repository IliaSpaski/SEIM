const express = require("express");
const router = express.Router();
const Form = require("../models/Form");
const Sponsor = require("../models/Sponsor");
const Company = require("../models/Company");
const Project = require("../models/Project");
const User = require("../models/User");
const Response = require("../models/Response");
const AuthLog = require("../models/AuthLog");
const AdClick = require("../models/AdClick");
const jwt = require("jsonwebtoken");
const adminAuth = require("../middleware/adminAuth");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const mongoose = require('mongoose'); 

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, "../uploads/banners/");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "banner-" + uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

const getBaseUrl = (req) => {
  return process.env.NODE_ENV === "production" && process.env.PUBLIC_DOMAIN
    ? process.env.PUBLIC_DOMAIN
    : `${req.protocol}://${req.get("host")}`;
};

router.use(adminAuth);
router.get("/all-forms", async (req, res) => {
  try {
    const forms = await Form.find()
      .select(
        "title shareSlug adIndicator owner project createdAt status systemQuestionEnabled systemQuestionText",
      )
      .populate("owner", "email name")
      .populate("project", "name")
      .populate("responsesCount")
      .sort({ createdAt: -1 });
    res.json(forms);
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.get("/companies", async (req, res) => {
  try {
    const companies = await Company.find()
      .select("-password")
      .populate("projectsCount")
      .sort({ createdAt: -1 });
    res.json(companies);
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.get("/auth-logs", async (req, res) => {
  try {
    const logs = await AuthLog.find().sort({ timestamp: -1 }).limit(500);
    res.json(logs);
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.get("/advanced-analytics", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    let dateFilter = {};
    let responseDateFilter = {};

    if (startDate || endDate) {
      const start = startDate ? new Date(startDate) : new Date(0);
      const end = endDate ? new Date(endDate) : new Date();
      end.setHours(23, 59, 59, 999);

      dateFilter = { timestamp: { $gte: start, $lte: end } };
      responseDateFilter = { submittedAt: { $gte: start, $lte: end } };
    }

    const analytics = await Company.aggregate([
      {
        $lookup: {
          from: "projects",
          localField: "_id",
          foreignField: "company",
          as: "projects",
        },
      },
      { $unwind: { path: "$projects", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "forms",
          localField: "projects._id",
          foreignField: "project",
          as: "forms",
        },
      },
      { $unwind: { path: "$forms", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "adclicks",
          let: { formId: "$forms._id" },
          pipeline: [
            {
              $match: { $expr: { $eq: ["$form", "$$formId"] }, ...dateFilter },
            },
          ],
          as: "clicks",
        },
      },
      {
        $lookup: {
          from: "responses",
          let: { formId: "$forms._id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$form", "$$formId"] },
                ...responseDateFilter,
              },
            },
          ],
          as: "responsesData",
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "forms.adIndicator",
          foreignField: "adIndicator",
          as: "sponsorDetails",
        },
      },
      {
        $group: {
          _id: "$_id",
          companyName: { $first: "$name" },
          companyCreatedAt: { $first: "$createdAt" },
          formsData: {
            $push: {
              _id: "$forms._id",
              title: "$forms.title",
              createdAt: "$forms.createdAt",
              adIndicator: "$forms.adIndicator",
              sponsorName: { $arrayElemAt: ["$sponsorDetails.name", 0] },
              clicksCount: { $size: "$clicks" },
              responsesCount: { $size: "$responsesData" },
            },
          },
        },
      },
      { $sort: { companyName: 1 } },
    ]);

    const cleanedAnalytics = analytics.map((comp) => ({
      ...comp,
      formsData: comp.formsData.filter((f) => f._id),
    }));

    res.json(cleanedAnalytics);
  } catch (err) {
    console.error("Analytics Error:", err);
    res.status(500).send("Server Error");
  }
});

router.delete("/companies/mass-delete", async (req, res) => {
  const { startDate, endDate } = req.body;
  if (!startDate) return res.status(400).send("Start date required");

  try {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = endDate ? new Date(endDate) : new Date(startDate);
    end.setHours(23, 59, 59, 999);

    const companies = await Company.find({
      createdAt: { $gte: start, $lte: end },
    }).select("_id");
    const companyIds = companies.map((c) => c._id);

    if (companyIds.length === 0) return res.json({ msg: "No companies found" });

    const projects = await Project.find({ company: { $in: companyIds } });
    const projectIds = projects.map((p) => p._id);
    const forms = await Form.find({ project: { $in: projectIds } });
    const formIds = forms.map((f) => f._id);

    await AdClick.deleteMany({ form: { $in: formIds } });
    await Response.deleteMany({ form: { $in: formIds } });
    await Form.deleteMany({ project: { $in: projectIds } });
    await Project.deleteMany({ company: { $in: companyIds } });
    await User.deleteMany({ company: { $in: companyIds } });
    const result = await Company.deleteMany({ _id: { $in: companyIds } });

    res.json({ msg: `Deleted ${result.deletedCount} companies.` });
  } catch (err) {
    console.error("Mass delete error:", err);
    res.status(500).send("Server Error");
  }
});

router.post("/companies/impersonate", async (req, res) => {
  const { companyId, secret } = req.body;
  if (secret !== process.env.ADMIN_IMPERSONATION_KEY) {
    return res.status(401).json({ msg: "Invalid impersonation secret" });
  }
  try {
    const company = await Company.findById(companyId);
    if (!company) return res.status(404).json({ msg: "Company not found" });
    const payload = { company: { id: company.id } };
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
      (err, token) => {
        if (err) throw err;
        res.json({ token, authEntityType: "company" });
      },
    );
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.delete("/companies/:id", async (req, res) => {
  try {
    const companyId = req.params.id;
    const projects = await Project.find({ company: companyId });
    const projectIds = projects.map((p) => p._id);
    const forms = await Form.find({ project: { $in: projectIds } });
    const formIds = forms.map((f) => f._id);

    await Response.deleteMany({ form: { $in: formIds } });
    await Form.deleteMany({ project: { $in: projectIds } });
    await Project.deleteMany({ company: companyId });
    await User.deleteMany({ company: companyId });
    await Company.findByIdAndDelete(companyId);

    res.json({ msg: "Company deleted" });
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.delete("/forms/:id/responses-cleanup", async (req, res) => {
  const { startDate, endDate } = req.body;
  const inputId = req.params.id;

  try {
    let form;
    if (mongoose.Types.ObjectId.isValid(inputId)) {
      form = await Form.findById(inputId);
    }

    if (!form) {
      form = await Form.findOne({ shareSlug: inputId });
    }

    if (!form) {
      return res
        .status(404)
        .json({ msg: "Form not found by provided ID or Slug" });
    }

    const query = { form: form._id };

    if (startDate || endDate) {
      query.submittedAt = {};
      if (startDate) query.submittedAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.submittedAt.$lte = end;
      }
    }

    const result = await Response.deleteMany(query);
    res.json({
      msg: `Deleted ${result.deletedCount} responses for form "${form.title}".`,
    });
  } catch (err) {
    console.error("Response cleanup error:", err);
    res.status(500).send("Server Error");
  }
});

router.put("/forms/:id/admin-settings", async (req, res) => {
  const { adIndicator, systemQuestionEnabled, systemQuestionText } = req.body;
  try {
    const updateData = {};

    if (adIndicator !== undefined) {
      const sponsor = await Sponsor.findOne({ adIndicator });
      if (!sponsor && adIndicator !== "")
        return res.status(400).json({ msg: "Invalid sponsor" });
      updateData.adIndicator = adIndicator;
    }

    if (systemQuestionEnabled !== undefined)
      updateData.systemQuestionEnabled = systemQuestionEnabled;
    if (systemQuestionText !== undefined)
      updateData.systemQuestionText = systemQuestionText;

    await Form.findByIdAndUpdate(req.params.id, { $set: updateData });
    res.json({ msg: "Form settings updated" });
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.put("/forms/:id/ad-indicator", async (req, res) => {
  const { adIndicator } = req.body;
  try {
    const sponsor = await Sponsor.findOne({ adIndicator });
    if (!sponsor) return res.status(400).json({ msg: "Invalid sponsor" });

    await Form.findByIdAndUpdate(req.params.id, { $set: { adIndicator } });
    res.json({ msg: "Updated" });
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.get("/sponsors", async (req, res) => {
  try {
    const sponsors = await Sponsor.find().sort({ createdAt: -1 });
    const sponsorsWithUrls = sponsors.map((s) => ({
      ...s.toObject(),
      smallBannerUrl: s.smallBannerUrl
        ? s.smallBannerUrl.startsWith("http")
          ? s.smallBannerUrl
          : `${getBaseUrl(req)}/${s.smallBannerUrl}`
        : null,
      largeBannerUrl: s.largeBannerUrl
        ? s.largeBannerUrl.startsWith("http")
          ? s.largeBannerUrl
          : `${getBaseUrl(req)}/${s.largeBannerUrl}`
        : null,
      smallBannerDarkUrl: s.smallBannerDarkUrl
        ? s.smallBannerDarkUrl.startsWith("http")
          ? s.smallBannerDarkUrl
          : `${getBaseUrl(req)}/${s.smallBannerDarkUrl}`
        : null,
      largeBannerDarkUrl: s.largeBannerDarkUrl
        ? s.largeBannerDarkUrl.startsWith("http")
          ? s.largeBannerDarkUrl
          : `${getBaseUrl(req)}/${s.largeBannerDarkUrl}`
        : null,
    }));
    res.json(sponsorsWithUrls);
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.post(
  "/sponsors",
  upload.fields([
    { name: "smallBanner", maxCount: 1 },
    { name: "largeBanner", maxCount: 1 },
    { name: "smallBannerDark", maxCount: 1 },
    { name: "largeBannerDark", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { name, url, adIndicator, isAdActive, showInFooter } = req.body;

      let smallBannerUrl = req.files["smallBanner"]
        ? `uploads/banners/${req.files["smallBanner"][0].filename}`
        : "";
      let largeBannerUrl = req.files["largeBanner"]
        ? `uploads/banners/${req.files["largeBanner"][0].filename}`
        : "";
      let smallBannerDarkUrl = req.files["smallBannerDark"]
        ? `uploads/banners/${req.files["smallBannerDark"][0].filename}`
        : "";
      let largeBannerDarkUrl = req.files["largeBannerDark"]
        ? `uploads/banners/${req.files["largeBannerDark"][0].filename}`
        : "";

      const newSponsor = new Sponsor({
        name,
        url,
        adIndicator,
        isAdActive: isAdActive === "true",
        showInFooter: showInFooter === "true",
        smallBannerUrl,
        largeBannerUrl,
        smallBannerDarkUrl,
        largeBannerDarkUrl,
      });
      await newSponsor.save();
      res.json(newSponsor);
    } catch (err) {
      res.status(500).send(err.message);
    }
  },
);

router.put("/sponsors/:id", async (req, res) => {
  try {
    await Sponsor.findByIdAndUpdate(req.params.id, req.body);
    res.json({ msg: "Updated" });
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.delete("/sponsors/:id", async (req, res) => {
  try {
    await Sponsor.findByIdAndDelete(req.params.id);
    res.json({ msg: "Deleted" });
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.get("/system-answers", async (req, res) => {
  try {
    const data = await Response.aggregate([
      { $unwind: "$answers" },
      { $match: { "answers.isSystem": true } },
      {
        $lookup: {
          from: "forms",
          localField: "form",
          foreignField: "_id",
          as: "formInfo",
        },
      },
      { $unwind: "$formInfo" },
      {
        $lookup: {
          from: "projects",
          localField: "formInfo.project",
          foreignField: "_id",
          as: "projectInfo",
        },
      },
      { $unwind: "$projectInfo" },
      {
        $lookup: {
          from: "companies",
          localField: "projectInfo.company",
          foreignField: "_id",
          as: "companyInfo",
        },
      },
      { $unwind: "$companyInfo" },
      {
        $project: {
          companyName: "$companyInfo.name",
          formTitle: "$formInfo.title",
          questionText: "$formInfo.systemQuestionText",
          answer: "$answers.answer",
          submittedAt: "$submittedAt",
        },
      },
      { $sort: { submittedAt: -1 } },
    ]);

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

const { Parser } = require("json2csv");

router.get("/system-answers/csv", async (req, res) => {
  try {
    const data = await Response.aggregate([
      { $unwind: "$answers" },
      { $match: { "answers.isSystem": true } },
      {
        $lookup: {
          from: "forms",
          localField: "form",
          foreignField: "_id",
          as: "formInfo",
        },
      },
      { $unwind: "$formInfo" },
      {
        $lookup: {
          from: "projects",
          localField: "formInfo.project",
          foreignField: "_id",
          as: "projectInfo",
        },
      },
      { $unwind: "$projectInfo" },
      {
        $lookup: {
          from: "companies",
          localField: "projectInfo.company",
          foreignField: "_id",
          as: "companyInfo",
        },
      },
      { $unwind: "$companyInfo" },
      {
        $project: {
          Company: "$companyInfo.name",
          Form: "$formInfo.title",
          Question: "$formInfo.systemQuestionText",
          Answer: "$answers.answer",
          Date: {
            $dateToString: {
              format: "%Y-%m-%d %H:%M:%S",
              date: "$submittedAt",
            },
          },
        },
      },
      { $sort: { Date: -1 } },
    ]);

    const json2csvParser = new Parser({ withBOM: true, delimiter: ";" });
    const csv = json2csvParser.parse(data);

    res.header("Content-Type", "text/csv; charset=utf-8");
    res.attachment("system_answers_report.csv");
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

router.get('/stats', async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({}); 
        const totalCompanies = await Company.countDocuments({});
        const totalForms = await Form.countDocuments({});
        const totalResponses = await Response.countDocuments({});

        res.json({
            users: totalUsers,
            companies: totalCompanies,
            forms: totalForms,
            responses: totalResponses
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});


module.exports = router;
