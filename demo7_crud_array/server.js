const express = require("express");

const app = express();

// Middleware to read JSON request body
app.use(express.json());

// Temporary employee data (In-memory array)
let employees = [
  { id: 1, name: "Arun", designation: "Developer", salary: 30000 },
  { id: 2, name: "Priya", designation: "Tester", salary: 25000 },
  { id: 3, name: "Rahul", designation: "Manager", salary: 45000 },
];

// 1. GET - Retrieve all employees
app.get("/employees", (req, res) => {
  res.status(200).json(employees);
});

// 2. GET - Retrieve employee by ID
app.get("/employees/:id", (req, res) => {
  const id = Number(req.params.id);

  const employee = employees.find((emp) => emp.id === id);

  if (!employee) {
    return res.status(404).json({ message: "Employee not found" });
  }

  res.status(200).json(employee);
});

// 3. POST - Add a new employee
app.post("/employees", (req, res) => {
  const { name, designation, salary } = req.body;

  const newEmployee = {
    id:
      employees.length > 0
        ? Math.max(...employees.map((emp) => emp.id)) + 1
        : 1,
    name,
    designation,
    salary,
  };

  employees.push(newEmployee);

  res.status(201).json({
    message: "Employee added successfully",
    employee: newEmployee,
  });
});

// 4. PUT - Update an employee
app.put("/employees/:id", (req, res) => {
  const id = Number(req.params.id);

  const employee = employees.find((emp) => emp.id === id);

  if (!employee) {
    return res.status(404).json({ message: "Employee not found" });
  }

  employee.name = req.body.name;
  employee.designation = req.body.designation;
  employee.salary = req.body.salary;

  res.status(200).json({
    message: "Employee updated successfully",
    employee,
  });
});

// 5. DELETE - Delete an employee
app.delete("/employees/:id", (req, res) => {
  const id = Number(req.params.id);

  const index = employees.findIndex((emp) => emp.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Employee not found" });
  }

  employees.splice(index, 1);

  res.status(200).json({
    message: "Employee deleted successfully",
  });
});

// Start the server
app.listen(3000, () => {
  console.log("Employee API running on port 5000");
});
//CRUD Array
