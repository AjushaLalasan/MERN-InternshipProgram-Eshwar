require("dotenv").config();
const express = require("express");
const app = express();

const path = require("path");

const employeeRoutes = require("./routes/employeeRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const helmetConfig = require("./config/helmetConfig");
const corsConfig = require("./config/corsConfig");

const connectDB = require("./config/dbConfig");

let port = process.env.PORT || 3000;

// Connect to MongoDB Atlas
connectDB();

// Middleware
app.use(express.json());
app.use(helmetConfig);
app.use(corsConfig);

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API routes
app.use("/api/employees", employeeRoutes);
app.use("/api/upload", uploadRoutes);

// Start server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
//CRUD & Cloudinary File Upload
