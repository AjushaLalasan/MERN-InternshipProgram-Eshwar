import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

function LoginForm() {
  //step 1: npm install react-hook-form zod @hookform/resolvers
  // step 2: Define validation schema
  const schema = z.object({
    email: z.email({ error: "Enter a valid email" }),
    password: z
      .string()
      .min(6, { error: "Password must be min 6 characters" })
      .max(20, { error: "Password must be max 20 characters" })
      .regex(/[A-Z]/, {
        error: "Password must contain and upper case character",
      })
      .regex(/[a-z]/, {
        error: "Password must contain a lower case character",
      }),
  });
  //step 3: Connect Zod with React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  const onSubmit = (data) => {
    console.log(data);
  };
  return (
    <div>
      <h3>Pulseworks-ai</h3>
      {/* Display error message */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <input type="email" placeholder="Email" {...register("email")}></input>
        <p>{errors.email?.message}</p>

        <br></br>
        <input
          type="password"
          placeholder="Password"
          {...register("password")}
        ></input>
        <p>{errors.password?.message}</p>
        <br></br>
        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default LoginForm;
