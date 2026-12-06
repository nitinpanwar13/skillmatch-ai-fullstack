
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "./models/User.js";
import Job from "./models/Job.js";

dotenv.config();

const jobs = [
  {
    title: "React Developer",
    company: "Tech Solutions",
    location: "Delhi",
    skills: ["React", "JavaScript", "CSS"],
    description:
      "Build modern user interfaces and collaborate with a product engineering team.",
    salary: "₹3–6 LPA",
    jobType: "Full-time",
    experience: "0–2 years",
    workMode: "Hybrid",
  },
  {
    title: "Node.js Developer",
    company: "Code Labs",
    location: "Gurgaon",
    skills: ["Node.js", "Express", "MongoDB"],
    description:
      "Develop REST APIs and backend services for production applications.",
    salary: "₹4–7 LPA",
    jobType: "Full-time",
    experience: "0–2 years",
    workMode: "On-site",
  },
  {
    title: "Full Stack Developer",
    company: "Digital India",
    location: "Noida",
    skills: ["React", "Node.js", "MongoDB"],
    description:
      "Own features across frontend, backend and database layers.",
    salary: "₹4–8 LPA",
    jobType: "Full-time",
    experience: "Fresher",
    workMode: "Remote",
  },
];

async function seedDatabase() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing.");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.");

    for (const job of jobs) {
      await Job.updateOne(
        {
          title: job.title,
          company: job.company,
          location: job.location,
        },
        {
          $set: {
            isActive: true,
          },
          $setOnInsert: {
            ...job,
          },
        },
        {
          upsert: true,
        }
      );
    }

    console.log("Demo jobs checked successfully.");

    const existingUser = await User.findOne({
      email: "demo@skillmatch.ai",
    });

    if (!existingUser) {
      await User.create({
        name: "Demo User",
        email: "demo@skillmatch.ai",
        password: await bcrypt.hash("Demo123!", 10),
        skills: ["React", "JavaScript", "Node.js"],
        education: "B.Com",
        experience: "Fresher",
        role: "user",
      });

      console.log("Demo user created.");
    } else {
      console.log("Demo user already exists.");
    }

    console.log("SkillMatch AI seeding completed.");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    console.log("MongoDB connection closed.");
  }
}

seedDatabase();
