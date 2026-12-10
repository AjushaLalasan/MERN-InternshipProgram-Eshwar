const File = require("../models/File");
const cloudinary = require("../config/cloudinaryConfig");

// Services
const extractPDFText = require("../services/pdfExtractor");
const chunkText = require("../services/textChunkService");
const { generateEmbeddings } = require("../services/embeddingService");
const storeChunks = require("../services/pineconeService");

// Temporary tenant ID for local testing
const tenantId = "tenant-test-001";

const uploadFile = async (req, res) => {
  try {
    // 1. Validate uploaded file
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a file",
      });
    }

    // 2. Validate PDF format
    if (req.file.mimetype !== "application/pdf") {
      return res.status(400).json({
        message: "Only PDF files are supported",
      });
    }

    // 3. Upload PDF to Cloudinary
    const result = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
      {
        folder: "pulseworks/files",
        resource_type: "raw",
      },
    );

    console.log("PDF uploaded to Cloudinary");

    // 4. Extract text from PDF
    const extractedText = await extractPDFText(req.file.buffer);

    if (!extractedText || !extractedText.trim()) {
      return res.status(400).json({
        message: "No readable text found in PDF",
      });
    }

    console.log("PDF text extracted successfully");

    // 5. Split text into chunks
    const chunks = chunkText(extractedText);

    if (!chunks.length) {
      throw new Error("Unable to generate text chunks");
    }

    console.log("Total chunks:", chunks.length);

    // 6. Generate Gemini embeddings
    const embeddings = await generateEmbeddings(chunks);

    if (embeddings.length !== chunks.length) {
      throw new Error("Embedding count does not match chunk count");
    }

    console.log("Total embeddings:", embeddings.length);

    // 7. Save file details in MongoDB
    const fileData = new File({
      filename: result.public_id,
      originalName: req.file.originalname,
      url: result.secure_url,
      publicId: result.public_id,
      size: req.file.size,
      mimetype: req.file.mimetype,
      tenantId: tenantId,
    });

    await fileData.save();

    console.log("File metadata saved in MongoDB");

    // 8. Store vectors in Pinecone
    await storeChunks(chunks, embeddings, fileData._id, tenantId);

    console.log("Vectors stored in Pinecone");

    // 9. Send response
    return res.status(201).json({
      message: "File uploaded and indexed successfully",

      file: fileData,

      indexing: {
        totalChunks: chunks.length,
        totalEmbeddings: embeddings.length,
        vectorDimension: 2048,
      },
    });
  } catch (error) {
    console.error("File Upload Error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = { uploadFile };
