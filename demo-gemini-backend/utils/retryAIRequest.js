const retryAIRequest = async (apiCall, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await apiCall();
    } catch (error) {
      const retryableErrors = [429, 500, 502, 503, 504];

      // Do not retry non-temporary errors
      if (!retryableErrors.includes(error.status)) {
        throw error;
      }

      // All retry attempts exhausted
      if (attempt === maxRetries) {
        throw error;
      }

      // Exponential backoff: 2s, 4s
      const delay = 2000 * Math.pow(2, attempt - 1);

      console.log(
        `Gemini request failed (${error.status}). ` +
          `Retrying ${attempt}/${maxRetries - 1} after ${delay}ms`,
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
};

module.exports = retryAIRequest;
