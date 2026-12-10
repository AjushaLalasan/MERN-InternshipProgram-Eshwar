require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const corsConfig = require("./config/corsConfig");

const app = express();

app.use(corsConfig);
app.use(helmet());
app.use(express.json());

// Routes
const aiRoutes = require("./routes/aiRoutes");

app.use("/api/ai", aiRoutes);

// Centralized error handling (must be last)
const errorMiddleware = require("./middleware/errorMiddleware");

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

//AI Task Auto-Summarizer"
