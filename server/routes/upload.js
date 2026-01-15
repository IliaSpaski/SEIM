const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        const uploadDir = path.join(__dirname, '../uploads/responses/');

        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function(req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `resp-${uniqueSuffix}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg', 'image/png', 'image/gif', 'image/webp',
        'application/pdf',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/plain'
    ];


    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only images and documents are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 1024 * 1024 * 10 }
});
const getBaseUrl = (req) => {
    return process.env.NODE_ENV === 'production' && process.env.PUBLIC_DOMAIN ?
        process.env.PUBLIC_DOMAIN :
        `${req.protocol}://${req.get('host')}`;
};


router.post('/response', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ msg: 'No file uploaded' });
        }
        const relativePath = `uploads/responses/${req.file.filename}`;


        const fullUrl = `${getBaseUrl(req)}/${relativePath}`;

        res.json({
            msg: 'File uploaded successfully',
            filePath: relativePath,
            url: fullUrl
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ msg: 'Server Error during file upload', error: err.message });
    }
});


module.exports = router;