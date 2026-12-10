require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const aiConfig = {
  provider: "gemini",
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
};

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Gemini API key is missing.");
}

const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

module.exports = { aiConfig, gemini };
