import React, { useState } from "react";

function StateDemo() {
  const [username, setUsername] = useState("Mike");
  const [age, setAge] = useState(0);
  return (
    <div>
      StateDemo
      <p>Username:{username}</p>
      <p>Age:{age}</p>
    </div>
  );
}

export default StateDemo;
