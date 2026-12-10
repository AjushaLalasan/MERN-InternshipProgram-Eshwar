const express = require("express");
const router = express.Router();

const { askDocument } = require("../controllers/documentQAController");

// Ask questions about uploaded documents
router.post("/ask", askDocument);

module.exports = router;
