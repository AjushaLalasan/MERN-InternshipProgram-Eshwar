import { useState } from "react";

function StateDemo() {
  const [username, setUsername] = useState("John");
  function clickHandler() {
    setUsername("Mike");
  }
  return (
    <div>
      <p>username: {username}</p>
      <button onClick={clickHandler}>Change Name</button>
    </div>
  );
}
export default StateDemo;
