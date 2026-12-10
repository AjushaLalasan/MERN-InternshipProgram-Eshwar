import { useState } from "react";
import { askDocumentQuestion } from "../services/documentService";

const AskDocument = ({ attachmentId }) => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAsk = async (e) => {
    e.preventDefault();

    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setAnswer("");

      const data = await askDocumentQuestion(question, attachmentId);

      setAnswer(data.answer);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to get an answer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Ask Questions About Document</h2>

      <form onSubmit={handleAsk}>
        <input
          type="text"
          placeholder="Ask something about your PDF..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />

        <button type="submit" disabled={loading || !attachmentId}>
          {loading ? "Generating Answer..." : "Ask AI"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {answer && (
        <div>
          <h3>AI Answer</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{answer}</p>
        </div>
      )}
    </div>
  );
};

export default AskDocument;
