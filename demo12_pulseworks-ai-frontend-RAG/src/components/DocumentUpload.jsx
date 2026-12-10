import { useState } from "react";
import { uploadDocument } from "../services/documentService";

const DocumentUpload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setMessage("Please select a PDF file.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const data = await uploadDocument(file);

      setMessage("PDF uploaded and indexed successfully!");

      onUploadSuccess(data.file);

      setFile(null);
      e.target.reset();
    } catch (error) {
      setMessage(error.response?.data?.message || "PDF upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Upload Document</h2>

      <form onSubmit={handleUpload}>
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Uploading..." : "Upload PDF"}
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
};

export default DocumentUpload;
