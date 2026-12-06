
import express from "express";
import multer from "multer";
import { auth } from "../middleware/auth.js";
import User from "../models/User.js";
import cloudinary from "../config/cloudinary.js";

const router = express.Router();

router.use(auth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" &&
      file.originalname.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return cb(new Error("Only PDF resumes are allowed."));
    }

    cb(null, true);
  },
});

function uploadToCloudinary(buffer, userId) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "skillmatch/resumes",
        resource_type: "raw",
        public_id: `${userId}-${Date.now()}`,
        format: "pdf",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

// Get current profile
router.get("/", async (req, res) => {
  try {
    const profile = await User.findById(req.user._id);

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found.",
      });
    }

    res.json({ profile });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch profile.",
    });
  }
});

// Update profile
router.put("/", async (req, res) => {
  try {
    const {
      name,
      headline,
      phone,
      location,
      skills,
      education,
      experience,
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Name cannot be empty.",
        });
      }
      updates.name = name.trim();
    }

    for (const [key, value] of Object.entries({
      headline,
      phone,
      location,
      education,
      experience,
    })) {
      if (value !== undefined) {
        if (typeof value !== "string") {
          return res.status(400).json({
            message: `${key} must be text.`,
          });
        }
        updates[key] = value.trim();
      }
    }

    if (skills !== undefined) {
      const skillList = Array.isArray(skills)
        ? skills
        : typeof skills === "string"
          ? skills.split(",")
          : null;

      if (!skillList) {
        return res.status(400).json({
          message: "Skills must be a list or comma-separated text.",
        });
      }

      updates.skills = [...new Set(
        skillList
          .filter((skill) => typeof skill === "string")
          .map((skill) => skill.trim())
          .filter(Boolean)
      )];
    }

    const profile = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({
      message: "Profile updated successfully.",
      profile,
    });
  } catch (error) {
    res.status(400).json({
      message: "Could not update profile.",
    });
  }
});

// Upload PDF resume
router.post("/resume", (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message,
      });
    }

    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a PDF resume.",
      });
    }

    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return res.status(503).json({
        message: "Resume storage is not configured.",
      });
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.user._id.toString()
    );

    const oldPublicId = req.user.resume?.publicId;

    const profile = await User.findByIdAndUpdate(
      req.user._id,
      {
        resume: {
          name: req.file.originalname,
          url: result.secure_url,
          publicId: result.public_id,
        },
      },
      { new: true }
    );

    if (oldPublicId) {
      await cloudinary.uploader.destroy(oldPublicId, {
        resource_type: "raw",
      }).catch((error) => {
        console.error("Old resume cleanup failed:", error.message);
      });
    }

    res.json({
      message: "Resume uploaded successfully.",
      profile,
    });
  } catch (error) {
    console.error("Resume upload error:", error);
    res.status(500).json({
      message: "Resume upload failed.",
    });
  }
});

export default router;
