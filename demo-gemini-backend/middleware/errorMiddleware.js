const errorMiddleware = (err, req, res, next) => {
  console.error("Error:", err);

  // Default status code
  let statusCode = err.statusCode || err.status || 500;

  // Default error message
  let message = err.message || "Internal Server Error";

  // Gemini API errors
  if (statusCode === 429) {
    message = "AI request limit exceeded. Please try again later.";
  } else if (statusCode === 503) {
    message = "AI service is temporarily unavailable. Please try again later.";
  } else if (statusCode >= 500) {
    message = "Something went wrong. Please try again later.";
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorMiddleware;
