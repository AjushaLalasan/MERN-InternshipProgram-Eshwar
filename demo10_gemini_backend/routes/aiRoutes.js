const express = require("express");

const router = express.Router();

const { generateAIResponse } = require("../controllers/aiController");

const aiRateLimiter = require("../middleware/aiRateLimiter");

// Apply rate limiter to AI endpoint
router.post("/generate", aiRateLimiter, generateAIResponse);

module.exports = router;
