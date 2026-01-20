const express = require("express");
const router = express.Router();
const Form = require("../models/Form");
const Sponsor = require("../models/Sponsor");
const Company = require('../models/Company');
const adminAuth = require("../middleware/adminAuth");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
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
      .select("title shareSlug adIndicator owner project")
      .populate("owner", "email name")
      .sort({ createdAt: -1 });
    res.json(forms);
  } catch (err) {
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

router.get('/companies', async (req, res) => {
    try {
        const companies = await Company.find()
            .select('-password')
            .populate('projectsCount') 
            .sort({ createdAt: -1 });
        res.json(companies);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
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
router.put("/sponsors/:id", async (req, res) => {
  try {
    const updatedSponsor = await Sponsor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );
    res.json(updatedSponsor);
  } catch (err) {
    res.status(500).send("Server Error");
  }
});
router.delete("/sponsors/:id", async (req, res) => {
  try {
    await Sponsor.findByIdAndDelete(req.params.id);
    res.json({ msg: "Sponsor removed" });
  } catch (err) {
    res.status(500).send("Server Error");
  }
});
module.exports = router;
