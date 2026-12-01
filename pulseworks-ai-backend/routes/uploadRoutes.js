const express = require("express");

const router = express.Router();

const upload = require("../middleware/uploadMiddleware");

const { uploadFile } = require("../controllers/uploadController");

// Single file upload
router.post("/", upload.single("file"), uploadFile);

module.exports = router;
