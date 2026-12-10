const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");
const { uploadFile } = require("../controllers/uploadController");

// Upload PDF and index it in Pinecone
router.post("/", upload.single("file"), uploadFile);

module.exports = router;
