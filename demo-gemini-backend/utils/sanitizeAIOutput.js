const sanitizeHtml = require("sanitize-html");

const sanitizeAIOutput = (output) => {
  if (typeof output !== "string") {
    return "";
  }

  const cleanOutput = sanitizeHtml(output, {
    allowedTags: [],
    allowedAttributes: {},
  });

  return cleanOutput.trim();
};

module.exports = sanitizeAIOutput;
