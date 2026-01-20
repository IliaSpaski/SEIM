const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const Company = require("../models/Company");
const PasswordResetToken = require("../models/PasswordResetToken");
const {
  validate,
  registerCompanyRules,
  loginRules,
} = require("../middleware/validation");
const { sendEmail } = require("../utils/emailService");
const { body } = require("express-validator");
const AuthLog = require("../models/AuthLog");

const USER_MAX_LOGIN_ATTEMPTS = 5;
const USER_LOCK_TIME = 10 * 60 * 1000;

const COMPANY_MAX_LOGIN_ATTEMPTS = 7;
const COMPANY_LOCK_TIME = 15 * 60 * 1000;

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
  const userAgent = req.get("User-Agent");
  const logAuth = async (role, status, details) => {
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

  try {
    let entity = await Company.findOne({ email });
    let entityType = "company";

    if (entity) {
      if (entity.lockUntil && entity.lockUntil > Date.now()) {
        const timeLeft = Math.ceil(
          (entity.lockUntil.getTime() - Date.now()) / (1000 * 60),
        );
        return res
          .status(423)
          .json({ msg: `Account locked. Try again in ${timeLeft} minutes.` });
      }

      const isMatch = await entity.comparePassword(password);
      if (!isMatch) {
        entity.loginAttempts = (entity.loginAttempts || 0) + 1;
        if (entity.loginAttempts >= COMPANY_MAX_LOGIN_ATTEMPTS) {
          entity.lockUntil = new Date(Date.now() + COMPANY_LOCK_TIME);
          entity.loginAttempts = 0;
          await entity.save();
          const timeLeft = Math.ceil(COMPANY_LOCK_TIME / (1000 * 60));
          return res.status(423).json({
            msg: `Too many failed login attempts. Account locked for ${timeLeft} minutes.`,
          });
        }
        await entity.save();
        await logAuth('company', 'failed', 'Invalid Password');
        return res.status(400).json({ msg: "Invalid Credentials" });
      }

      entity.loginAttempts = 0;
      entity.lockUntil = null;
      await entity.save();
      await logAuth('company', 'success', 'Login successful'); 

      const payload = {
        company: { id: entity.id },
      };
      jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: "5h" },
        (err, token) => {
          if (err) throw err;
          res.json({ token, authEntityType: entityType });
        },
      );
      return;
    }
    entity = await User.findOne({ email });
    entityType = "user";

    if (entity) {
      if (!entity.isActive) {
        await logAuth('user', 'failed', 'Account Deactivated'); 
        return res.status(403).json({
          msg: "Your account is deactivated. Please contact your company administrator.",
        });
      }
      if (entity.lockUntil && entity.lockUntil > Date.now()) {
        const timeLeft = Math.ceil(
          (entity.lockUntil.getTime() - Date.now()) / (1000 * 60),
        );
        return res
          .status(423)
          .json({ msg: `Account locked. Try again in ${timeLeft} minutes.` });
      }

      const isMatch = await entity.comparePassword(password);
      if (!isMatch) {
        entity.loginAttempts = (entity.loginAttempts || 0) + 1;
        if (entity.loginAttempts >= USER_MAX_LOGIN_ATTEMPTS) {
          entity.lockUntil = new Date(Date.now() + USER_LOCK_TIME);
          entity.loginAttempts = 0;
          await entity.save();
          const timeLeft = Math.ceil(USER_LOCK_TIME / (1000 * 60));
          return res.status(423).json({
            msg: `Too many failed login attempts. Account locked for ${timeLeft} minutes.`,
          });
        }
        await logAuth('user', 'failed', 'Invalid Password');
        await entity.save();
        return res.status(400).json({ msg: "Invalid Credentials" });
      }

      entity.loginAttempts = 0;
      entity.lockUntil = null;
      await entity.save();
      await logAuth('user', 'success', 'Login successful'); 

      const payload = {
        user: { id: entity.id },
      };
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
      return;
    }
    await logAuth('unknown', 'failed', 'User not found'); 
    return res.status(400).json({ msg: "Invalid Credentials" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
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
