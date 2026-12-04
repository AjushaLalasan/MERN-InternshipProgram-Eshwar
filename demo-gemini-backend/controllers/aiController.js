const { aiConfig, gemini } = require("../config/aiConfig");
const retryAIRequest = require("../utils/retryAIRequest");
const sanitizeAIOutput = require("../utils/sanitizeAIOutput");

// Generate AI response
const generateAIResponse = async (req, res, next) => {
  try {
    const { prompt } = req.body;

    // Validate prompt
    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required.",
      });
    }

    if (prompt.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Prompt cannot exceed 2000 characters.",
      });
    }

    // Gemini API call with retry mechanism
    const response = await retryAIRequest(() =>
      gemini.models.generateContent({
        model: aiConfig.model,
        contents: prompt.trim(),
      }),
    );

    const aiResponse = response.text || "";

    if (!aiResponse.trim()) {
      throw new Error("AI returned an empty response.");
    }

    // Sanitize AI output
    const cleanResponse = sanitizeAIOutput(aiResponse);

    return res.status(200).json({
      success: true,
      provider: aiConfig.provider,
      prompt: prompt.trim(),
      response: cleanResponse,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateAIResponse,
};
