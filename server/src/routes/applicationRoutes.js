import express from "express";
import { auth } from "../middleware/auth.js";
import Application from "../models/Application.js";

const router = express.Router();

router.use(auth);

// Apply for a job
router.post("/", async (req, res) => {
  try {
    const application = await Application.create({
      user: req.user._id,
      job: req.body.jobId,
    });

    res.status(201).json({
      application,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Already applied",
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
});

// Get current user's applications
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find({
      user: req.user._id,
    })
      .populate("job")
      .sort({
        createdAt: -1,
      });

    res.json({
      applications,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

export default router;