import { useState } from "react";
import api from "../config/api";

function AIChat() {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResponse("");

      const result = await api.post("/ai/generate", {
        prompt: prompt.trim(),
      });

      setResponse(result.data.response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Gemini AI Prompt Generator</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Enter your prompt:</label>
          <br />

          <textarea
            rows="5"
            cols="50"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask Gemini something..."
            maxLength={2000}
          />
        </div>

        <p>{prompt.length}/2000 characters</p>

        <button type="submit" disabled={loading}>
          {loading ? "Generating..." : "Generate Response"}
        </button>
      </form>

      {error && (
        <div>
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      )}

      {response && (
        <div>
          <h2>Gemini Response</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{response}</p>
        </div>
      )}
    </div>
  );
}

export default AIChat;
