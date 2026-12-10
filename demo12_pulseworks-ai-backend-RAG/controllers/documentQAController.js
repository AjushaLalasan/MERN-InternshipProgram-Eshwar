const index = require("../config/pinecone");

const { generateEmbedding } = require("../services/embeddingService");

const { gemini } = require("../config/aiConfig");

// Same tenant ID used during PDF upload
const tenantId = "tenant-test-001";

const askDocument = async (req, res) => {
  try {
    const { question, attachmentId } = req.body;

    if (!question || !attachmentId) {
      return res.status(400).json({
        success: false,
        message: "Question and attachmentId are required",
      });
    }

    // 1. Generate question embedding
    const questionEmbedding = await generateEmbedding(question);

    // 2. Search Pinecone with tenant and attachment filtering
    const results = await index.query({
      vector: questionEmbedding,
      topK: 5,
      filter: {
        tenantId: {
          $eq: tenantId,
        },
        attachmentId: {
          $eq: String(attachmentId),
        },
      },
      includeMetadata: true,
    });

    // 3. Retrieve relevant text
    const context = (results.matches || [])
      .map((match) => match.metadata?.text)
      .filter(Boolean)
      .join("\n\n");

    if (!context) {
      return res.status(404).json({
        success: false,
        message: "No relevant document content found",
      });
    }

    // 4. Prepare Gemini prompt
    const prompt = `
      Answer using only the following document content.

      Document Content:
      ${context}

      Question:
      ${question}

      If the answer is not available,
      say that the document does not contain
      the requested information.
    `;

    // 5. Generate answer using Gemini
    const response = await gemini.models.generateContent({
      model: process.env.GEMINI_MODEL,
      contents: prompt,
    });

    return res.json({
      success: true,
      answer: response.text,
      retrievedChunks: results.matches.length,
    });
  } catch (error) {
    console.error("Document QA Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process document question",
      error: error.message,
    });
  }
};

module.exports = { askDocument };
