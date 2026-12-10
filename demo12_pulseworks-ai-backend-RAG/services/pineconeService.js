const index = require("../config/pinecone");

const storeChunks = async (chunks, embeddings, attachmentId, tenantId) => {
  const records = chunks.map((chunk, i) => ({
    id: `${attachmentId}-chunk-${i}`,
    values: embeddings[i],

    metadata: {
      attachmentId: String(attachmentId),
      tenantId: String(tenantId),
      chunkIndex: i,
      text: chunk,
    },
  }));

  await index.upsert({
    records,
  });
};

module.exports = storeChunks;
