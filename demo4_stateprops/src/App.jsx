import { useState } from "react";
import "./App.css";
import Counter from "./components/Counter";
import StateDemo from "./components/StateDemo";
import Login from "./components/Login";
import LoginForm from "./components/LoginForm";

// State & props
function App() {
  const [username, setUserName] = useState("John");
  return (
    <>
      {/* <Counter pusername={username} /> */}
      <LoginForm />
      <Counter />
    </>
  );
}

export default App;
