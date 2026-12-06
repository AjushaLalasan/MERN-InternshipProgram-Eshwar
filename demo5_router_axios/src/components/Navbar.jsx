import React from "react";
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/tasks">Tasks</Link>
      <Link to="/projects">Projects</Link>
      <Link to="/employees">Employees</Link>
    </nav>
  );
}

export default Navbar;
