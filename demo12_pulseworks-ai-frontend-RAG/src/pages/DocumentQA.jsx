import { useState } from "react";
import DocumentUpload from "../components/DocumentUpload";
import AskDocument from "../components/AskDocument";

const DocumentQA = () => {
  const [uploadedFile, setUploadedFile] = useState(null);

  return (
    <div style={{ padding: "30px" }}>
      <h1>PulseWorks AI - Document Assistant</h1>

      <DocumentUpload onUploadSuccess={setUploadedFile} />

      {uploadedFile && (
        <div>
          <h3>Uploaded Document</h3>

          <p>{uploadedFile.originalName}</p>

          <p>Document ID: {uploadedFile._id}</p>

          <AskDocument attachmentId={uploadedFile._id} />
        </div>
      )}
    </div>
  );
};

export default DocumentQA;
