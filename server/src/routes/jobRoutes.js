
import express from "express";
import mongoose from "mongoose";
import Job from "../models/Job.js";
import { auth, adminOnly } from "../middleware/auth.js";

const router = express.Router();

// Get jobs with search, filters and pagination
router.get("/", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const skip = (page - 1) * limit;

    const filter = { isActive: true };

    if (req.query.q?.trim()) {
      filter.$text = { $search: req.query.q.trim() };
    }

    if (req.query.jobType) {
      filter.jobType = req.query.jobType;
    }

    if (req.query.workMode) {
      filter.workMode = req.query.workMode;
    }

    if (req.query.location) {
      filter.location = {
        $regex: req.query.location.trim(),
        $options: "i",
      };
    }

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Job.countDocuments(filter),
    ]);

    res.json({
      jobs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Failed to fetch jobs.",
    });
  }
});

// Get single job
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid job ID.",
      });
    }

    const job = await Job.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found.",
      });
    }

    res.json({ job });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch job.",
    });
  }
});

// Create job - admin only
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      description,
      skills,
      salary,
      jobType,
      experience,
      workMode,
      applicationDeadline,
    } = req.body;

    if (!title?.trim() || !company?.trim() || !location?.trim()) {
      return res.status(400).json({
        message: "Title, company and location are required.",
      });
    }

    const job = await Job.create({
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      description,
      skills: Array.isArray(skills) ? skills : [],
      salary,
      jobType,
      experience,
      workMode,
      applicationDeadline: applicationDeadline || null,
    });

    res.status(201).json({ job });
  } catch (error) {
    res.status(400).json({
      message: "Could not create job. Check the submitted fields.",
    });
  }
});

// Update job - admin only
router.put("/:id", auth, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid job ID.",
      });
    }

    const allowed = [
      "title", "company", "location", "description",
      "skills", "salary", "jobType", "experience",
      "workMode", "applicationDeadline", "isActive",
    ];

    const updates = {};

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({
        message: "Job not found.",
      });
    }

    res.json({ job });
  } catch (error) {
    res.status(400).json({
      message: "Could not update job.",
    });
  }
});

// Delete job - admin only
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!job) {
      return res.status(404).json({
        message: "Job not found.",
      });
    }

    res.json({
      message: "Job deactivated successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not deactivate job.",
    });
  }
});

export default router;
