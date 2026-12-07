require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const http = require("http");
const cookieParser = require("cookie-parser");

// Database
const connectDB = require("./config/dbConfig");

// Configuration
const corsConfig = require("./config/corsConfig");
const initializeSocket = require("./config/socketConfig");

// Routes
const authRoutes = require("./routes/authRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");
const activityRoutes = require("./routes/activityRoutes");

// Error handling middleware
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

const PORT = process.env.PORT || 3000;

// --------------------------------------
// CREATE HTTP SERVER
// --------------------------------------

const server = http.createServer(app);

// --------------------------------------
// INITIALIZE SOCKET.IO
// --------------------------------------

const io = initializeSocket(server);

// Make Socket.IO available in controllers
app.set("io", io);

// --------------------------------------
// EXPRESS MIDDLEWARES
// --------------------------------------

app.use(helmet());

app.use(corsConfig);

app.use(express.json({ limit: "10kb" }));

app.use(cookieParser());

// --------------------------------------
// HEALTH CHECK
// --------------------------------------

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "PulseWorks API is running",
  });
});

// --------------------------------------
// API ROUTES
// --------------------------------------

app.use("/api/auth", authRoutes);

app.use("/api/admin/users", adminUserRoutes);

app.use("/api/activity", activityRoutes);

// --------------------------------------
// ERROR HANDLING
// --------------------------------------

app.use(notFoundMiddleware);

app.use(errorMiddleware);

// --------------------------------------
// START SERVER
// --------------------------------------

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

    server.listen(PORT, () => {
      console.log(`PulseWorks server running on port ${PORT}`);

      console.log("Socket.IO server is ready");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);

    process.exit(1);
  }
};

startServer();
