import React from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    try {
      await login(data);
      navigate("/dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6">Login</h2>

        <label>Email</label>
        <input
          {...register("email", { required: "Email is required" })}
          className="w-full border p-3 rounded mb-2"
          placeholder="Enter email"
        />
        <p className="text-red-500">{errors.email?.message}</p>

        <label>Password</label>
        <input
          type="password"
          {...register("password", { required: "Password is required" })}
          className="w-full border p-3 rounded mb-2"
          placeholder="Enter password"
        />
        <p className="text-red-500">{errors.password?.message}</p>

        <button className="w-full bg-blue-600 text-white p-3 rounded mt-4">
          Login
        </button>

        <p className="mt-4 text-center">
          Don't have an account?
          <Link to="/register" className="text-blue-600 ml-1">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
