require("dotenv").config();

const { Pinecone } = require("@pinecone-database/pinecone");

const pc = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

const createIndex = async () => {
  try {
    await pc.indexes.create({
      name: "pulseworks-vectors-2048",

      schema: {
        fields: {
          _values: {
            type: "dense_vector",
            dimension: 2048,
            metric: "cosine",
          },
        },
      },

      deployment: {
        deploymentType: "managed",
        cloud: "aws",
        region: "us-east-1",
      },

      waitUntilReady: true,
    });

    console.log("Vector index created successfully!");
  } catch (error) {
    console.error("Index creation failed:", error);
  }
};

createIndex();
