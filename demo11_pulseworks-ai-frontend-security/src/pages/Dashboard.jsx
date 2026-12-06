import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import socket from "../config/socket";
import ActivityFeed from "../components/ActivityFeed";
function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Connect to Socket.IO
  useEffect(() => {
    if (!user) return;

    socket.connect();

    socket.on("connect", () => {
      console.log("Connected to workspace:", socket.id);
    });

    socket.on("disconnect", () => {
      console.log("Disconnected from workspace");
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.disconnect();
    };
  }, [user]);

  // Logout
  const handleLogout = async () => {
    try {
      socket.disconnect();
      await logout();
      navigate("/login");
    } catch (error) {
      alert("Logout failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow p-4 flex justify-between">
        <h1 className="text-xl font-bold">PulseWorks-AI</h1>
        <ActivityFeed />
        <button onClick={handleLogout} className="text-red-600">
          Logout
        </button>
      </nav>

      {/* Dashboard */}
      <div className="p-8">
        <div className="bg-white rounded-xl p-6 shadow">
          <img
            src={user?.profileImage}
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover"
          />

          <h2 className="text-2xl font-bold mt-4">Welcome, {user?.name}</h2>

          <p>Email: {user?.email}</p>
          <p>Role: {user?.role}</p>

          {user?.role === "admin" && (
            <Link
              to="/admin/users"
              className="inline-block bg-blue-600 text-white px-5 py-3 rounded mt-5"
            >
              Manage Users
            </Link>
          )}
        </div>

        {/* Workspace Activity */}
        <div className="bg-white rounded-xl p-6 shadow mt-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Workspace Activity</h2>

            <span className="text-sm text-green-600">
              Socket connection test
            </span>
          </div>

          <p className="text-gray-500 mt-3">
            Real-time workspace activity will appear here.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
