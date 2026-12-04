require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");

// Database
const connectDB = require("./config/dbConfig");

// Configuration
const corsConfig = require("./config/corsConfig");

// Models
const User = require("./models/User");

// Routes
const authRoutes = require("./routes/authRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");

const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");
const activityRoutes = require("./routes/activityRoutes");
const app = express();

const PORT = process.env.PORT || 3000;

// Create HTTP server
const server = http.createServer(app);

// Configure Socket.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// Make Socket.IO available in controllers
app.set("io", io);

// --------------------------------------
// SOCKET.IO JWT COOKIE AUTHENTICATION
// --------------------------------------

io.use(async (socket, next) => {
  try {
    // Read cookie header
    const cookieHeader = socket.handshake.headers.cookie || "";

    // Extract token cookie
    const tokenCookie = cookieHeader
      .split(";")
      .find((item) => item.trim().startsWith("token="));

    const token = tokenCookie
      ? decodeURIComponent(tokenCookie.trim().substring(6))
      : null;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "pulseworks-api",
      audience: "pulseworks-client",
    });

    // Find user
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new Error("User not found"));
    }

    if (!user.isActive) {
      return next(new Error("Account is deactivated"));
    }

    // Attach authenticated user details
    socket.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    console.error("Socket authentication failed:", error.message);

    next(new Error("Invalid or expired authentication token"));
  }
});

// --------------------------------------
// SOCKET CONNECTION
// --------------------------------------

io.on("connection", (socket) => {
  console.log(
    "Authenticated user connected:",
    socket.user.name,
    socket.user.role,
  );

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.user.name);
  });
});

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
