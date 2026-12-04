import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../config/api";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users", {
        params: {
          search,
          role,
          status,
          page,
          limit: 5,
        },
      });

      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to fetch users");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, role, status, page]);

  const toggleStatus = async (user) => {
    try {
      await api.patch(`/admin/users/${user._id}/status`, {
        isActive: !user.isActive,
      });

      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || "Status update failed");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      await api.delete(`/admin/users/${id}`);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">User Management</h1>

        <Link
          to="/admin/users/create"
          className="bg-blue-600 text-white px-5 py-3 rounded"
        >
          + Add User
        </Link>
      </div>

      {/* Search and Filters */}

      <div className="bg-white p-5 rounded-lg shadow mb-6 grid md:grid-cols-3 gap-4">
        <input
          type="text"
          placeholder="Search name or email"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="border p-3 rounded"
        />

        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="border p-3 rounded"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="border p-3 rounded"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Users Table */}

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-4">Profile</th>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-6 text-center">
                  No users found
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user._id} className="border-b">
                  <td className="p-4">
                    <img
                      src={user.profileImage}
                      alt=""
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  </td>

                  <td className="p-4">{user.name}</td>

                  <td className="p-4">{user.email}</td>

                  <td className="p-4">{user.role}</td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded text-sm ${
                        user.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="p-4 space-x-3 whitespace-nowrap">
                    <Link
                      to={`/admin/users/${user._id}`}
                      className="text-blue-600"
                    >
                      View
                    </Link>

                    <Link
                      to={`/admin/users/edit/${user._id}`}
                      className="text-orange-600"
                    >
                      Edit
                    </Link>

                    <button
                      onClick={() => toggleStatus(user)}
                      className="text-purple-600"
                    >
                      {user.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      onClick={() => deleteUser(user._id)}
                      className="text-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}

      <div className="flex justify-between items-center mt-6">
        <p>Total Users: {pagination.totalUsers || 0}</p>

        <div className="flex gap-3">
          <button
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="bg-gray-300 px-4 py-2 rounded disabled:opacity-40"
          >
            Previous
          </button>

          <span className="p-2">
            Page {pagination.currentPage || 1} of {pagination.totalPages || 1}
          </span>

          <button
            disabled={page >= (pagination.totalPages || 1)}
            onClick={() => setPage(page + 1)}
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default Users;
