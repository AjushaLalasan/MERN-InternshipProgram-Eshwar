require("dotenv").config();

const express = require("express");
const helmet = require("helmet");

const connectDB = require("./config/dbConfig");
const corsConfig = require("./config/corsConfig");

const authRoutes = require("./routes/authRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");

const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");
const cookieParser = require("cookie-parser");
const app = express();

const PORT = process.env.PORT || 3000;

// Security and global middleware
app.use(helmet());
app.use(corsConfig);

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "PulseWorks API is running",
  });
});

// Authentication APIs
app.use("/api/auth", authRoutes);

// Admin user management APIs
app.use("/api/admin/users", adminUserRoutes);

// 404
app.use(notFoundMiddleware);

// Centralized error handler
app.use(errorMiddleware);

// Start server after DB connection
const startServer = async () => {
  try {
    if (
      !process.env.JWT_SECRET ||
      !process.env.MONGO_URI ||
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      throw new Error("Required environment variables are missing");
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`PulseWorks server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
