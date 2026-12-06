
import express from "express";
import mongoose from "mongoose";
import User from "../models/User.js";
import { auth, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.use(auth, adminOnly);

// List users
router.get("/users", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

    const [users, total] = await Promise.all([
      User.find()
        .select("-password")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(),
    ]);

    res.json({
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not fetch users.",
    });
  }
});

// Change user role
router.patch("/users/:id/role", async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role.",
      });
    }

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot change your own role.",
      });
    }

    const target = await User.findById(id);

    if (!target) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (target.role === "admin" && role === "user") {
      const adminCount = await User.countDocuments({
        role: "admin",
        isActive: true,
      });

      if (adminCount <= 1) {
        return res.status(400).json({
          message: "The last active admin cannot be demoted.",
        });
      }
    }

    target.role = role;
    await target.save();

    res.json({
      message: "User role updated.",
      user: {
        id: target._id,
        name: target.name,
        email: target.email,
        role: target.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not update user role.",
    });
  }
});

// Activate or deactivate a user
router.patch("/users/:id/active", async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false.",
      });
    }

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot deactivate your own account.",
      });
    }

    const target = await User.findById(id);

    if (!target) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (target.role === "admin" && !isActive) {
      const adminCount = await User.countDocuments({
        role: "admin",
        isActive: true,
      });

      if (adminCount <= 1) {
        return res.status(400).json({
          message: "The last active admin cannot be deactivated.",
        });
      }
    }

    target.isActive = isActive;
    await target.save();

    res.json({
      message: isActive ? "Account activated." : "Account deactivated.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not update account.",
    });
  }
});

export default router;
