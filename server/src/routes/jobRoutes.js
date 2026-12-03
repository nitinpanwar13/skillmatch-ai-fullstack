import express from "express";
import Job from "../models/Job.js";

const router = express.Router();

// Get all jobs
router.get("/", async (_req, res) => {
  try {
    const jobs = await Job.find().sort({
      createdAt: -1,
    });

    res.json({
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Get single job by ID
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(
      req.params.id
    );

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.json({
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// Create a new job
router.post("/", async (req, res) => {
  try {
    const job = await Job.create(
      req.body
    );

    res.status(201).json({
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

export default router;