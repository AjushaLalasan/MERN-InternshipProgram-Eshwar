const splitIntoChunks = (text, chunkSize = 2000, overlap = 200) => {
  const chunks = [];

  for (let i = 0; i < text.length; i += chunkSize - overlap) {
    const chunk = text.slice(i, i + chunkSize).trim();

    if (chunk) {
      chunks.push(chunk);
    }
  }

  return chunks;
};

module.exports = splitIntoChunks;
