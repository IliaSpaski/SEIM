const multer = require("multer");
const path = require("path");
const fs = require("fs");

const createUploader = (subFolder, allowedTypes, maxSizeMB) => {
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      const dir = path.join(__dirname, `../uploads/${subFolder}/`);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const prefix = subFolder === 'avatars' && req.authEntityType ? 
                     (req.user ? req.user.id : req.company.id) : 
                     `file`;
      cb(null, `${prefix}-${uniqueSuffix}${path.extname(file.originalname)}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Only ${allowedTypes.join(', ')} are allowed.`), false);
    }
  };

  return multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: maxSizeMB * 1024 * 1024 }, 
  });
};

const imageTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const documentTypes = [
  "application/pdf", "application/msword", "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
];

module.exports = {
  uploadAvatar: createUploader("avatars", imageTypes, 5), 
  uploadBanner: createUploader("banners", imageTypes, 15),
  uploadResponse: createUploader("responses", [...imageTypes, ...documentTypes], 10)
};