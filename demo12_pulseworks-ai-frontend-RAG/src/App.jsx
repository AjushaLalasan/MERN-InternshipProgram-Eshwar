import { Routes, Route } from "react-router-dom";
import DocumentQA from "./pages/DocumentQA";
import "./App.css";
function App() {
  return (
    <Routes>
      <Route path="/document-qa" element={<DocumentQA />} />
    </Routes>
  );
}

export default App;
