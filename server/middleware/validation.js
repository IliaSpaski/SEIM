const { body, validationResult } = require("express-validator");

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      msg: "Validation Error",
      errors: errors
        .array()
        .map((err) => ({ field: err.path, message: err.msg })),
    });
  }
  next();
};

const registerCompanyRules = [
  body("name").trim().notEmpty().withMessage("Company name is required"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please include a valid email")
    .toLowerCase(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
];

const loginRules = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please include a valid email")
    .toLowerCase(),
  body("password").exists().withMessage("Password is required"),
];

const projectRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Project name is required")
    .isLength({ max: 100 })
    .withMessage("Project name too long"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description too long"),
];

const addEmployeeRules = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please include a valid email")
    .toLowerCase(),
  body("name")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Name too long"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
];

const formRules = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Form title is required")
    .isLength({ max: 200 })
    .withMessage("Title too long"),
  body("description").optional().trim(),
  body("status")
    .optional()
    .isIn(["draft", "active", "completed"])
    .withMessage("Invalid status"),
  body("questions")
    .optional()
    .isArray()
    .withMessage("Questions must be an array"),
  body("questions.*.text")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Question text cannot be empty"),
  body("questions.*.type")
    .optional()
    .isIn([
      "short-text",
      "long-text",
      "single-choice",
      "multiple-choice",
      "dropdown",
      "scale",
      "date",
      "time",
      "file-upload",
      "section",
      "description",
      "image-video",
    ])
    .withMessage("Invalid question type"),
];

module.exports = {
  validate,
  registerCompanyRules,
  loginRules,
  projectRules,
  addEmployeeRules,
  formRules,
};
