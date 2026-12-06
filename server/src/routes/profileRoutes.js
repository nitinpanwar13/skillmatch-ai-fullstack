
import express from "express";
import multer from "multer";
import { auth } from "../middleware/auth.js";
import User from "../models/User.js";
import cloudinary from "../config/cloudinary.js";

const router = express.Router();
router.use(auth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const valid =
      file.mimetype === "application/pdf" &&
      file.originalname.toLowerCase().endsWith(".pdf");

    if (!valid) return cb(new Error("Only PDF resumes are allowed."));
    cb(null, true);
  },
});

function uploadToCloudinary(buffer, userId) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "skillmatch/resumes",
        resource_type: "raw",
        type: "authenticated",
        public_id: `${userId}-${Date.now()}.pdf`,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

router.get("/", async (req, res) => {
  try {
    const profile = await User.findById(req.user._id);
    if (!profile) {
      return res.status(404).json({ message: "Profile not found." });
    }
    res.json({ profile });
  } catch {
    res.status(500).json({ message: "Failed to fetch profile." });
  }
});

router.put("/", async (req, res) => {
  try {
    const {
      name, headline, phone, location,
      skills, education, experience,
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "Name cannot be empty." });
      }
      updates.name = name.trim();
    }

    for (const [key, value] of Object.entries({
      headline, phone, location, education, experience,
    })) {
      if (value !== undefined) {
        if (typeof value !== "string") {
          return res.status(400).json({ message: `${key} must be text.` });
        }
        updates[key] = value.trim();
      }
    }

    if (skills !== undefined) {
      const list = Array.isArray(skills)
        ? skills
        : typeof skills === "string" ? skills.split(",") : null;

      if (!list) {
        return res.status(400).json({
          message: "Skills must be a list or comma-separated text.",
        });
      }

      updates.skills = [...new Set(
        list.filter((s) => typeof s === "string")
          .map((s) => s.trim()).filter(Boolean)
      )];
    }

    const profile = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({ message: "Profile updated successfully.", profile });
  } catch {
    res.status(400).json({ message: "Could not update profile." });
  }
});

// Upload new private resume
router.post("/resume", (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (error) {
      return res.status(400).json({ message: error.message });
    }
    next();
  });
}, async (req, res) => {
  let uploadedPublicId;

  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please select a PDF resume." });
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.user._id.toString()
    );

    uploadedPublicId = result.public_id;

    const oldPublicId = req.user.resume?.publicId;

    const profile = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          resume: {
            name: req.file.originalname,
            url: "",
            publicId: result.public_id,
          },
        },
      },
      { new: true }
    );

    if (oldPublicId && oldPublicId !== result.public_id) {
      await cloudinary.uploader.destroy(oldPublicId, {
        resource_type: "raw",
        type: "upload",
      }).catch(async () => {
        await cloudinary.uploader.destroy(oldPublicId, {
          resource_type: "raw",
          type: "authenticated",
        }).catch((e) => console.error("Old resume cleanup:", e.message));
      });
    }

    res.json({
      message: "Private resume uploaded successfully.",
      profile,
    });
  } catch (error) {
    if (uploadedPublicId) {
      await cloudinary.uploader.destroy(uploadedPublicId, {
        resource_type: "raw",
        type: "authenticated",
      }).catch(() => {});
    }

    console.error("Resume upload error:", error.message);
    res.status(500).json({ message: "Resume upload failed." });
  }
});

// Generate short-lived private download URL.
// Also migrates the user's existing public resume to authenticated delivery.
router.get("/resume/access", async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const resume = user?.resume;

    if (!resume?.publicId) {
      return res.status(404).json({ message: "No resume uploaded." });
    }

    let publicId = resume.publicId;

    // Migrate old public upload to authenticated delivery once.
    if (resume.url && resume.url.includes("/raw/upload/")) {
      const newPublicId = `${publicId}-private-${Date.now()}`;

      await cloudinary.uploader.rename(publicId, newPublicId, {
        resource_type: "raw",
        type: "upload",
        to_type: "authenticated",
        invalidate: true,
      });

      publicId = newPublicId;

      user.resume.publicId = newPublicId;
      user.resume.url = "";
      await user.save();
    }

    const expiresAt = Math.floor(Date.now() / 1000) + 300;

    const url = cloudinary.utils.private_download_url(
      publicId,
      "pdf",
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: expiresAt,
        attachment: false,
      }
    );

    res.json({ url, expiresAt });
  } catch (error) {
    console.error("Resume access error:", error.message);
    res.status(500).json({
      message: "Could not generate secure resume link.",
    });
  }
});

export default router;
