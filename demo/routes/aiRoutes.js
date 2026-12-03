const express = require("express");

const { generateResponse } = require("../controllers/aiController");

const router = express.Router();

router.post("/generate", generateResponse);

module.exports = router;
