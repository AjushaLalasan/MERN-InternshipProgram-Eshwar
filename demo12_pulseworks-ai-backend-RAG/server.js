require("dotenv").config();

const express = require("express");
const app = express();

const path = require("path");

// Routes
const uploadRoutes = require("./routes/uploadRoutes");
const documentQARoutes = require("./routes/documentQARoutes");

// Configurations
const corsConfig = require("./config/corsConfig");
const connectDB = require("./config/dbConfig");

const port = process.env.PORT || 3000;

// Connect to MongoDB Atlas
connectDB();

// Middleware
app.use(express.json());
app.use(corsConfig);

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// PDF Upload and Pinecone Indexing
app.use("/api/upload", uploadRoutes);

// Document Question Answering
app.use("/api/document-qa", documentQARoutes);

// Start Server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
