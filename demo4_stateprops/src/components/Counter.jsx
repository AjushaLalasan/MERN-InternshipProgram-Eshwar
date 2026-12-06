import { useState } from "react";

function Counter({ pusername }) {
  const [count, setCount] = useState(0);
  function increment() {
    setCount(count + 1);
  }
  const decrement = () => {
    setCount(count - 1);
  };
  return (
    <>
      <p>Welcome {pusername}</p>
      <h1>Counter App</h1>
      <p>Count {count}</p>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
    </>
  );
}
export default Counter;
