import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export const uploadDocument = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await API.post("/upload", formData);

  return response.data;
};

export const askDocumentQuestion = async (question, attachmentId) => {
  const response = await API.post("/document-qa/ask", {
    question,
    attachmentId,
  });

  return response.data;
};
