
import express from "express";
import mongoose from "mongoose";
import { auth, adminOnly } from "../middleware/auth.js";
import Application from "../models/Application.js";
import Job from "../models/Job.js";

const router = express.Router();

router.use(auth);

// Apply for a job
router.post("/", async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!mongoose.isValidObjectId(jobId)) {
      return res.status(400).json({
        message: "Valid job ID is required.",
      });
    }

    const job = await Job.findOne({
      _id: jobId,
      isActive: true,
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found or inactive.",
      });
    }

    const application = await Application.create({
      user: req.user._id,
      job: job._id,
    });

    res.status(201).json({
      message: "Application submitted successfully.",
      application,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already applied for this job.",
      });
    }

    res.status(500).json({
      message: "Application failed.",
    });
  }
});

// Current user's applications
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find({
      user: req.user._id,
    })
      .populate("job")
      .sort({ createdAt: -1 });

    res.json({ applications });
  } catch (error) {
    res.status(500).json({
      message: "Could not fetch applications.",
    });
  }
});

// Admin: all applications
router.get("/admin/all", adminOnly, async (_req, res) => {
  try {
    const applications = await Application.find()
      .populate("job")
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({ applications });
  } catch (error) {
    res.status(500).json({
      message: "Could not fetch applications.",
    });
  }
});

// Admin: update application status
router.patch("/:id/status", adminOnly, async (req, res) => {
  try {
    const allowedStatuses = [
      "Applied",
      "Shortlisted",
      "Rejected",
      "Interview",
    ];

    if (!allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({
        message: "Invalid application status.",
      });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found.",
      });
    }

    res.json({ application });
  } catch (error) {
    res.status(500).json({
      message: "Could not update application.",
    });
  }
});

export default router;
