import { Route, Routes } from "react-router-dom";
import "./App.css";
import Home from "./pages/Home";
import CreateTask from "./pages/CreateTask";
import Projects from "./pages/Projects";
import Navbar from "./components/Navbar";
import Employees from "./pages/Employees";
import EmployeeLists from "./pages/EmployeeLists";
// Router & Axios
function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />}></Route>
        <Route path="/tasks" element={<CreateTask />}></Route>
        <Route path="/projects" element={<Projects />}></Route>
        <Route path="/employees" element={<Employees />}></Route>
      </Routes>
    </>
  );
}

export default App;
