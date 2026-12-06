import React, { useEffect, useState } from "react";
import axios from "axios";
function EmployeeLists() {
  const [users, setUsers] = useState([]); //create state

  useEffect(() => {
    axios
      .get("https://jsonplaceholder.typicode.com/users")
      .then((res) => {
        setUsers(res.data); //add data to state
      })
      .catch((err) => console.log(err));
  }, []);
  function showEmployees() {
    axios
      .get("https://jsonplaceholder.typicode.com/users")
      .then((res) => {
        setUsers(res.data); //add data to state
      })
      .catch((err) => console.log(err));
  }

  return (
    <div>
      <h1>List of Employees</h1>
      <button onClick={showEmployees}>Show List</button>
      {/* display the data from state */}
      {users.map((user) => (
        <div key={user.id}>
          <p>
            {user.id}. {user.name} {user.email}
          </p>
        </div>
      ))}
    </div>
  );
}

export default EmployeeLists;
