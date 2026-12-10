const cors = require("cors");

// CORS configuration
const corsConfig = cors({
  origin: "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
});

// Export configuration
module.exports = corsConfig;
