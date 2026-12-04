const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Activity = require("../models/Activity");

// ==========================================
// SAFE USER RESPONSE
// ==========================================

const safeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  profileImage: user.profileImage,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// ==========================================
// VALIDATE MONGODB OBJECT ID
// ==========================================

const validateUserId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Invalid user ID.");
    error.statusCode = 400;
    throw error;
  }
};

// ==========================================
// REUSABLE ACTIVITY LOGGING
// ==========================================

const logActivity = async ({ req, action, description, targetUser }) => {
  const activity = await Activity.create({
    user: req.user._id,
    actorName: req.user.name || req.user.email || "Admin",
    action,
    description,
    targetUser: targetUser._id,
    targetUserName: targetUser.name,
    targetUserEmail: targetUser.email,
  });

  // Get Socket.IO instance
  const io = req.app.get("io");

  // Broadcast activity to connected clients
  if (io) {
    io.emit("activity:new", activity.toObject());
  }

  console.log("Activity saved:", action);

  return activity;
};

// ==========================================
// SAFELY LOG ACTIVITY
// ==========================================

const safelyLogActivity = async (activityData) => {
  try {
    return await logActivity(activityData);
  } catch (error) {
    console.error("Activity logging failed:", error);
    return null;
  }
};

// ==========================================
// GET ALL USERS
// GET /api/admin/users
// ==========================================

const getAllUsers = async (req, res, next) => {
  try {
    let page = Math.max(1, parseInt(req.query.page, 10) || 1);

    let limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));

    const search = (req.query.search || "").trim();
    const { role, status } = req.query;

    const filter = {};

    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(escapedSearch, "i");

      filter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    if (role) {
      if (!["user", "admin"].includes(role)) {
        const error = new Error("Invalid role filter.");
        error.statusCode = 400;
        throw error;
      }

      filter.role = role;
    }

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    } else if (status && status !== "all") {
      const error = new Error("Invalid status filter.");
      error.statusCode = 400;
      throw error;
    }

    const totalUsers = await User.countDocuments(filter);

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        limit,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// GET USER BY ID
// GET /api/admin/users/:id
// ==========================================

const getUserById = async (req, res, next) => {
  try {
    validateUserId(req.params.id);

    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      user: safeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// CREATE USER
// POST /api/admin/users
// ==========================================

const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      const error = new Error("Name, email and password are required.");
      error.statusCode = 400;
      throw error;
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      const error = new Error("Please provide a valid email.");
      error.statusCode = 400;
      throw error;
    }

    // Validate name
    if (name.trim().length < 2 || name.trim().length > 50) {
      const error = new Error("Name must contain between 2 and 50 characters.");
      error.statusCode = 400;
      throw error;
    }

    // Validate password
    if (password.length < 8) {
      const error = new Error("Password must contain at least 8 characters.");
      error.statusCode = 400;
      throw error;
    }

    // Validate role
    if (role && !["user", "admin"].includes(role)) {
      const error = new Error("Invalid user role.");
      error.statusCode = 400;
      throw error;
    }

    // Check duplicate email
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      const error = new Error("Email already exists.");
      error.statusCode = 409;
      throw error;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Save user in MongoDB
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: role || "user",
      isActive: true,
    });

    console.log("User saved successfully:", user.email);

    // Save and broadcast activity
    const activity = await safelyLogActivity({
      req,
      action: "USER_CREATED",
      description: `${req.user.name} created a new user`,
      targetUser: user,
    });

    res.status(201).json({
      success: true,
      message: "User created successfully.",
      activityLogged: Boolean(activity),
      user: safeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      error.statusCode = 409;
      error.message = "Email already exists.";
    }

    next(error);
  }
};

// ==========================================
// UPDATE USER
// PUT /api/admin/users/:id
// ==========================================

const updateUser = async (req, res, next) => {
  try {
    validateUserId(req.params.id);

    const user = await User.findById(req.params.id);

    if (!user) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    const { name, email, password, role } = req.body;

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 50
      ) {
        const error = new Error("Invalid name.");
        error.statusCode = 400;
        throw error;
      }

      user.name = name.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string") {
        const error = new Error("Invalid email.");
        error.statusCode = 400;
        throw error;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(normalizedEmail)) {
        const error = new Error("Please provide a valid email.");
        error.statusCode = 400;
        throw error;
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });

      if (existingUser) {
        const error = new Error("Email already exists.");
        error.statusCode = 409;
        throw error;
      }

      user.email = normalizedEmail;
    }

    if (password !== undefined && password !== "") {
      if (typeof password !== "string" || password.length < 8) {
        const error = new Error("Password must contain at least 8 characters.");
        error.statusCode = 400;
        throw error;
      }

      user.password = await bcrypt.hash(password, 12);
    }

    if (role !== undefined) {
      if (!["user", "admin"].includes(role)) {
        const error = new Error("Invalid role.");
        error.statusCode = 400;
        throw error;
      }

      const isSelf = user._id.toString() === req.user._id.toString();

      if (isSelf && role !== "admin") {
        const error = new Error("You cannot remove your own admin role.");
        error.statusCode = 400;
        throw error;
      }

      if (user.role === "admin" && role === "user" && user.isActive) {
        const activeAdmins = await User.countDocuments({
          role: "admin",
          isActive: true,
        });

        if (activeAdmins <= 1) {
          const error = new Error(
            "Cannot demote the last active administrator.",
          );
          error.statusCode = 400;
          throw error;
        }
      }

      user.role = role;
    }

    // Save updated user
    await user.save();

    console.log("User updated successfully:", user.email);

    // Save and broadcast activity
    const activity = await safelyLogActivity({
      req,
      action: "USER_UPDATED",
      description: `${req.user.name} updated user ${user.name}`,
      targetUser: user,
    });

    res.status(200).json({
      success: true,
      message: "User updated successfully.",
      activityLogged: Boolean(activity),
      user: safeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      error.statusCode = 409;
      error.message = "Email already exists.";
    }

    next(error);
  }
};

// ==========================================
// DELETE USER
// DELETE /api/admin/users/:id
// ==========================================

const deleteUser = async (req, res, next) => {
  try {
    validateUserId(req.params.id);

    const user = await User.findById(req.params.id);

    if (!user) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    const isSelf = user._id.toString() === req.user._id.toString();

    if (isSelf) {
      const error = new Error(
        "You cannot delete your own account from user management.",
      );
      error.statusCode = 400;
      throw error;
    }

    if (user.role === "admin" && user.isActive) {
      const activeAdmins = await User.countDocuments({
        role: "admin",
        isActive: true,
      });

      if (activeAdmins <= 1) {
        const error = new Error("Cannot delete the last active administrator.");
        error.statusCode = 400;
        throw error;
      }
    }

    // Preserve user details before deletion
    const deletedUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
    };

    // Delete user from MongoDB
    await user.deleteOne();

    console.log("User deleted successfully:", deletedUser.email);

    // Save and broadcast activity
    const activity = await safelyLogActivity({
      req,
      action: "USER_DELETED",
      description: `${req.user.name} deleted user ${deletedUser.name}`,
      targetUser: deletedUser,
    });

    res.status(200).json({
      success: true,
      message: "User deleted successfully.",
      activityLogged: Boolean(activity),
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ACTIVATE / DEACTIVATE USER
// PATCH /api/admin/users/:id/status
// ==========================================

const updateUserStatus = async (req, res, next) => {
  try {
    validateUserId(req.params.id);

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      const error = new Error("isActive must be true or false.");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      const error = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    const isSelf = user._id.toString() === req.user._id.toString();

    if (isSelf && !isActive) {
      const error = new Error("You cannot deactivate your own account.");
      error.statusCode = 400;
      throw error;
    }

    if (user.role === "admin" && user.isActive && !isActive) {
      const activeAdmins = await User.countDocuments({
        role: "admin",
        isActive: true,
      });

      if (activeAdmins <= 1) {
        const error = new Error(
          "Cannot deactivate the last active administrator.",
        );
        error.statusCode = 400;
        throw error;
      }
    }

    // Check whether status actually changes
    const statusChanged = user.isActive !== isActive;

    user.isActive = isActive;

    // Save updated status
    await user.save();

    console.log(
      isActive
        ? "User activated successfully:"
        : "User deactivated successfully:",
      user.email,
    );

    let activity = null;

    // Log only when status changes
    if (statusChanged) {
      activity = await safelyLogActivity({
        req,
        action: isActive ? "USER_ACTIVATED" : "USER_DEACTIVATED",

        description: isActive
          ? `${req.user.name} activated user ${user.name}`
          : `${req.user.name} deactivated user ${user.name}`,

        targetUser: user,
      });
    }

    res.status(200).json({
      success: true,
      message: isActive
        ? "User activated successfully."
        : "User deactivated successfully.",
      activityLogged: Boolean(activity),
      user: safeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateUserStatus,
};
