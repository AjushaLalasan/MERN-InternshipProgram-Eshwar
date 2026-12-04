import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../config/api";

function UserDetails() {
  const { id } = useParams();
  const [user, setUser] = useState(null);

  useEffect(() => {
    api
      .get(`/admin/users/${id}`)
      .then((res) => setUser(res.data.user))
      .catch((error) =>
        alert(error.response?.data?.message || "Unable to fetch user"),
      );
  }, [id]);

  if (!user) return <p className="p-8">Loading user...</p>;

  return (
    <div className="max-w-xl mx-auto mt-10 bg-white shadow rounded-xl p-8">
      <img
        src={user.profileImage}
        alt="Profile"
        className="w-24 h-24 rounded-full object-cover"
      />

      <h2 className="text-2xl font-bold mt-4">{user.name}</h2>

      <p>Email: {user.email}</p>
      <p>Role: {user.role}</p>
      <p>Status: {user.isActive ? "Active" : "Inactive"}</p>
      <p>Created: {new Date(user.createdAt).toLocaleDateString()}</p>

      <Link
        to={`/admin/users/edit/${user._id}`}
        className="inline-block bg-blue-600 text-white p-3 rounded mt-5"
      >
        Edit User
      </Link>

      <Link
        to="/admin/users"
        className="inline-block bg-gray-300 p-3 rounded mt-5 ml-3"
      >
        Back
      </Link>
    </div>
  );
}

export default UserDetails;
