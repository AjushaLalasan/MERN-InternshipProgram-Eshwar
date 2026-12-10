const { gemini } = require("../config/aiConfig");

const generateEmbedding = async (text) => {
  try {
    const result = await gemini.models.embedContent({
      model: "gemini-embedding-001",
      contents: text,
      config: {
        outputDimensionality: 2048,
      },
    });

    return result.embeddings[0].values;
  } catch (error) {
    console.error("Embedding Error:", error);
    throw error;
  }
};

const generateEmbeddings = async (chunks) => {
  const embeddings = [];

  for (const chunk of chunks) {
    const vector = await generateEmbedding(chunk);
    embeddings.push(vector);
  }

  return embeddings;
};

module.exports = {
  generateEmbedding,
  generateEmbeddings,
};
