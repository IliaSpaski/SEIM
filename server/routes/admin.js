const express = require("express");
const router = express.Router();
const Form = require("../models/Form");
const Sponsor = require("../models/Sponsor");
const Company = require("../models/Company");
const AdClick = require("../models/AdClick");
const adminAuth = require("../middleware/adminAuth");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Project = require("../models/Project");
const User = require("../models/User");
const Response = require("../models/Response");
const AuthLog = require("../models/AuthLog");
const jwt = require("jsonwebtoken");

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
      .select("title shareSlug adIndicator owner project createdAt status")
      .populate("owner", "email name")
      .populate("project", "name")
      .populate("responsesCount")
      .sort({ createdAt: -1 });
    res.json(forms);
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

router.get("/ad-stats", async (req, res) => {
  try {
    // Агрегация: Группируем по Спонсору и Форме
    const stats = await AdClick.aggregate([
      {
        $group: {
          _id: { sponsor: "$sponsor", form: "$form" },
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "sponsors",
          localField: "_id.sponsor",
          foreignField: "_id",
          as: "sponsorInfo",
        },
      },
      {
        $lookup: {
          from: "forms",
          localField: "_id.form",
          foreignField: "_id",
          as: "formInfo",
        },
      },
      {
        $project: {
          sponsorName: { $arrayElemAt: ["$sponsorInfo.name", 0] },
          formTitle: { $arrayElemAt: ["$formInfo.title", 0] },
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

router.put("/forms/:id/ad-indicator", async (req, res) => {
  const { adIndicator } = req.body;
  try {
    const sponsor = await Sponsor.findOne({ adIndicator });
    if (!sponsor) {
      return res.status(400).json({ msg: "Invalid sponsor indicator" });
    }
    if (!sponsor.isAdActive) {
      return res
        .status(400)
        .json({ msg: "This sponsor is not active for ads" });
    }
    const form = await Form.findByIdAndUpdate(
      req.params.id,
      { $set: { adIndicator } },
      { new: true },
    );
    res.json(form);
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
  ]),
  async (req, res) => {
    try {
      const { name, url, adIndicator, isAdActive, showInFooter } = req.body;
      let smallBannerUrl = "";
      let largeBannerUrl = "";
      if (req.files["smallBanner"]) {
        smallBannerUrl = `uploads/banners/${req.files["smallBanner"][0].filename}`;
      }
      if (req.files["largeBanner"]) {
        largeBannerUrl = `uploads/banners/${req.files["largeBanner"][0].filename}`;
      }
      const newSponsor = new Sponsor({
        name,
        url,
        adIndicator,
        isAdActive: isAdActive === "true",
        showInFooter: showInFooter === "true",
        smallBannerUrl,
        largeBannerUrl,
      });
      await newSponsor.save();
      res.json(newSponsor);
    } catch (err) {
      console.error(err);
      res.status(500).send(err.message);
    }
  },
);
router.put(
  "/sponsors/:id",
  upload.fields([
    { name: "smallBanner", maxCount: 1 },
    { name: "largeBanner", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { name, url, adIndicator, isAdActive, showInFooter } = req.body;

      const sponsor = await Sponsor.findById(req.params.id);
      if (!sponsor) return res.status(404).json({ msg: "Sponsor not found" });

      if (name) sponsor.name = name;
      if (url) sponsor.url = url;
      if (adIndicator) sponsor.adIndicator = adIndicator;

      if (isAdActive !== undefined) sponsor.isAdActive = isAdActive === "true";
      if (showInFooter !== undefined)
        sponsor.showInFooter = showInFooter === "true";

      if (req.files["smallBanner"]) {
        sponsor.smallBannerUrl = `uploads/banners/${req.files["smallBanner"][0].filename}`;
      }
      if (req.files["largeBanner"]) {
        sponsor.largeBannerUrl = `uploads/banners/${req.files["largeBanner"][0].filename}`;
      }

      await sponsor.save();
      res.json(sponsor);
    } catch (err) {
      console.error(err);
      res.status(500).send("Server Error");
    }
  },
);

router.delete("/sponsors/:id", async (req, res) => {
  try {
    await Sponsor.findByIdAndDelete(req.params.id);
    res.json({ msg: "Sponsor removed" });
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

    res.json({ msg: "Company and all related data deleted" });
  } catch (err) {
    console.error(err);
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

router.get("/auth-logs", async (req, res) => {
  try {
    const logs = await AuthLog.find().sort({ timestamp: -1 }).limit(500);
    res.json(logs);
  } catch (err) {
    res.status(500).send("Server Error");
  }
});

module.exports = router;
