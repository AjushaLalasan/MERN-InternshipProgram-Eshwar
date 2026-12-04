import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../config/api";

function UserForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (id) {
      api
        .get(`/admin/users/${id}`)
        .then((res) => {
          reset({
            name: res.data.user.name,
            email: res.data.user.email,
            role: res.data.user.role,
          });
        })
        .catch((error) => {
          alert(error.response?.data?.message || "Unable to load user");
          navigate("/admin/users");
        });
    }
  }, [id, reset, navigate]);

  const onSubmit = async (data) => {
    try {
      if (!data.password) {
        delete data.password;
      }

      if (id) {
        await api.put(`/admin/users/${id}`, data);
        alert("User updated successfully");
      } else {
        await api.post("/admin/users", data);
        alert("User created successfully");
      }

      navigate("/admin/users");
    } catch (error) {
      alert(error.response?.data?.message || "Operation failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center p-8">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-8 rounded-xl shadow w-full max-w-lg"
      >
        <h2 className="text-2xl font-bold mb-6">
          {id ? "Edit User" : "Create User"}
        </h2>

        <label>Name</label>
        <input
          {...register("name", {
            required: "Name is required",
            minLength: 2,
            maxLength: 50,
          })}
          className="w-full border p-3 rounded mb-2"
          placeholder="Name"
        />
        <p className="text-red-500">{errors.name?.message}</p>

        <label>Email</label>
        <input
          {...register("email", {
            required: "Email is required",
          })}
          className="w-full border p-3 rounded mb-2"
          placeholder="Email"
        />
        <p className="text-red-500">{errors.email?.message}</p>

        <label>Password {id && "(Leave empty to keep current password)"}</label>
        <input
          type="password"
          {...register("password", {
            validate: (value) =>
              !value ||
              value.length >= 8 ||
              "Password must contain at least 8 characters",
          })}
          className="w-full border p-3 rounded mb-2"
          placeholder="Password"
        />
        <p className="text-red-500">{errors.password?.message}</p>

        <label>Role</label>
        <select
          {...register("role", { required: true })}
          className="w-full border p-3 rounded mb-5"
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <button className="bg-blue-600 text-white px-6 py-3 rounded">
          {id ? "Update User" : "Create User"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/admin/users")}
          className="ml-3 bg-gray-300 px-6 py-3 rounded"
        >
          Cancel
        </button>
      </form>
    </div>
  );
}

export default UserForm;
