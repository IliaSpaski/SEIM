const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const speakeasy = require("speakeasy");
const User = require("../models/User");
const Company = require("../models/Company");
const PasswordResetToken = require("../models/PasswordResetToken");
const AuthLog = require("../models/AuthLog");
const {
  validate,
  registerCompanyRules,
  loginRules,
} = require("../middleware/validation");
const { sendEmail } = require("../utils/emailService");
const { body } = require("express-validator");

const logAuth = async (email, role, ip, userAgent, status, details) => {
  try {
    await new AuthLog({
      email,
      role: role || "unknown",
      ip,
      userAgent,
      status,
      details,
    }).save();
  } catch (e) {
    console.error("Auth log error", e);
  }
};

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */

/**
 * @swagger
 * /auth/register-company:
 *   post:
 *     summary: Register a new company
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Company registered successfully
 *       400:
 *         description: Validation error or company exists
 */
router.post(
  "/register-company",
  registerCompanyRules,
  validate,
  async (req, res) => {
    const { email, password, name } = req.body;

    try {
      let company = await Company.findOne({ email });

      if (company) {
        return res
          .status(400)
          .json({ msg: "Company with this email already exists" });
      }

      company = new Company({
        email,
        password,
        name,
        settings: {
          theme: "light",
          language: "ru",
          twoFactorAuthEnabled: false,
        },
      });

      await company.save();

      const payload = {
        company: {
          id: company.id,
        },
      };

      jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: "5h" },
        (err, token) => {
          if (err) throw err;
          res.json({ token, authEntityType: "company" });
        },
      );
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server error");
    }
  },
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login user or company
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful, returns JWT
 *       400:
 *         description: Invalid credentials
 */
router.post("/login", loginRules, validate, async (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip || req.connection.remoteAddress;
  const userAgent = req.get("User-Agent") || "Unknown";

  try {
    let entity = await Company.findOne({ email });
    let entityType = "company";

    if (!entity) {
      entity = await User.findOne({ email });
      entityType = "user";
    }

    if (!entity) {
      await logAuth(
        email,
        "unknown",
        ip,
        userAgent,
        "failed",
        "User not found",
      ); 
      return res.status(400).json({ msg: "Invalid Credentials" });
    }

    if (entityType === "user" && !entity.isActive) {
      await logAuth(
        email,
        entityType,
        ip,
        userAgent,
        "failed",
        "Account Deactivated",
      ); 
      return res.status(403).json({ msg: "Your account is deactivated." });
    }

    if (entity.lockUntil && entity.lockUntil > Date.now()) {
      await logAuth(
        email,
        entityType,
        ip,
        userAgent,
        "failed",
        "Account Locked",
      ); 
      return res.status(423).json({ msg: `Account locked.` });
    }

    const isMatch = await entity.comparePassword(password);
    if (!isMatch) {
      await logAuth(
        email,
        entityType,
        ip,
        userAgent,
        "failed",
        "Invalid Password",
      ); 
      return res.status(400).json({ msg: "Invalid Credentials" });
    }

    entity.loginAttempts = 0;
    entity.lockUntil = null;
    await entity.save();

    if (entity.settings && entity.settings.twoFactorAuthEnabled) {
      await logAuth(
        email,
        entityType,
        ip,
        userAgent,
        "success",
        "2FA Required",
      ); 
      return res.json({
        require2fa: true,
        tempId: entity._id,
        role: entityType,
      });
    }

    await logAuth(
      email,
      entityType,
      ip,
      userAgent,
      "success",
      "Login successful",
    ); 

    const payload =
      entityType === "user"
        ? { user: { id: entity.id } }
        : { company: { id: entity.id } };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "5h" },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          authEntityType: entityType,
          companyId: entity.company,
        });
      },
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

router.post("/login/verify-2fa", async (req, res) => {
  const { tempId, role, token } = req.body;
  const ip = req.ip || req.connection.remoteAddress;
  const userAgent = req.get("User-Agent") || "Unknown";

  try {
    let entity;
    if (role === "user") {
      entity = await User.findById(tempId);
    } else if (role === "company") {
      entity = await Company.findById(tempId);
    }

    if (!entity) {
      return res.status(400).json({ msg: "User not found" });
    }

    const verified = speakeasy.totp.verify({
      secret: entity.twoFactorSecret,
      encoding: "base32",
      token: token,
      window: 1,
    });

    if (verified) {
      await logAuth(
        entity.email,
        role,
        ip,
        userAgent,
        "success",
        "2FA Verified",
      ); 

      const payload =
        role === "user"
          ? { user: { id: entity.id } }
          : { company: { id: entity.id } };

      jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: "5h" },
        (err, jwtToken) => {
          if (err) throw err;
          res.json({
            token: jwtToken,
            authEntityType: role,
            companyId: entity.company,
          });
        },
      );
    } else {
      await logAuth(
        entity.email,
        role,
        ip,
        userAgent,
        "failed",
        "Invalid 2FA Code",
      ); 
      return res.status(400).json({ msg: "Invalid 2FA Code" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

router.post(
  "/forgot-password",
  [
    body("email")
      .trim()
      .isEmail()
      .withMessage("Please include a valid email")
      .toLowerCase(),
    validate,
  ],
  async (req, res) => {
    const { email } = req.body;

    try {
      let entity = await User.findOne({ email });
      let type = "User";

      if (!entity) {
        entity = await Company.findOne({ email });
        type = "Company";
      }

      if (!entity) {
        return res.json({
          msg: "If an account with that email exists, a reset link has been sent.",
        });
      }
      const token = crypto.randomBytes(32).toString("hex");

      await PasswordResetToken.deleteMany({ email });

      await new PasswordResetToken({
        email,
        token,
      }).save();

      const resetUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/reset-password/${token}`;

      await sendEmail(
        email,
        "Сброс пароля SEIM",
        `
            <h3>Запрос на сброс пароля</h3>
            <p>Вы (или кто-то другой) запросили сброс пароля для аккаунта ${email}.</p>
            <p>Нажмите на ссылку ниже, чтобы задать новый пароль:</p>
            <a href="${resetUrl}">${resetUrl}</a>
            <p>Ссылка действительна 1 час.</p>
            <p>Если вы не запрашивали сброс, просто проигнорируйте это письмо.</p>
            `,
      );

      res.json({
        msg: "If an account with that email exists, a reset link has been sent.",
      });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server error");
    }
  },
);

router.post(
  "/reset-password",
  [
    body("token").notEmpty().withMessage("Token is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),
    validate,
  ],
  async (req, res) => {
    const { token, password } = req.body;

    try {
      const resetRecord = await PasswordResetToken.findOne({ token });
      if (!resetRecord) {
        return res.status(400).json({ msg: "Invalid or expired token" });
      }

      let entity = await User.findOne({ email: resetRecord.email });

      if (!entity) {
        entity = await Company.findOne({ email: resetRecord.email });
      }

      if (!entity) {
        return res.status(400).json({ msg: "User not found" });
      }

      entity.password = password;
      entity.loginAttempts = 0;
      entity.lockUntil = null;

      await entity.save();

      await PasswordResetToken.deleteOne({ _id: resetRecord._id });

      res.json({ msg: "Password has been reset successfully" });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server error");
    }
  },
);

module.exports = router;
