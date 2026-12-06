
import express from "express";
import { GoogleGenAI } from "@google/genai";
import { auth } from "../middleware/auth.js";
import User from "../models/User.js";
import Job from "../models/Job.js";

const router = express.Router();

router.use(auth);

// Gemini configuration
function getAI() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API is not configured.");
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });
}

async function generateAI(contents) {
  const ai = getAI();

  const result = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents,
  });

  return result.text || "I could not generate a response.";
}

// Normalize skill names to avoid naming mismatches
function normalizeSkill(skill) {
  if (typeof skill !== "string") return "";

  const value = skill
    .toLowerCase()
    .trim()
    .replace(/[.\s_-]+/g, "");

  const aliases = {
    "express": "express",
    "expressjs": "express",
    "node": "nodejs",
    "nodejs": "nodejs",
    "react": "react",
    "reactjs": "react",
    "reactnative": "reactnative",
    "javascript": "javascript",
    "js": "javascript",
    "typescript": "typescript",
    "ts": "typescript",
    "mongodb": "mongodb",
    "mongo": "mongodb",
    "mongoose": "mongoose",
    "html5": "html",
    "html": "html",
    "css3": "css",
    "css": "css",
    "postgresql": "postgresql",
    "postgres": "postgresql",
    "mysql": "mysql",
    "nextjs": "nextjs",
    "next": "nextjs",
    "vuejs": "vue",
    "vue": "vue",
    "angularjs": "angular",
    "angular": "angular"
  };

  return aliases[value] || value;
}

function uniqueSkills(skills = []) {
  return [
    ...new Set(
      skills
        .map(normalizeSkill)
        .filter(Boolean)
    )
  ];
}

// Career chatbot
router.post("/chat", async (req, res) => {
  try {
    const message = req.body.message?.trim();

    if (!message || message.length > 3000) {
      return res.status(400).json({
        message: "Enter a message of up to 3000 characters.",
      });
    }

    const user = await User.findById(req.user._id)
      .select("name headline skills education experience location");

    const prompt = `
You are SkillMatch AI, a helpful career assistant.

Help with:
- Career planning
- Job search
- Resume improvement
- Interview preparation
- Skill development

User profile:
${JSON.stringify(user)}

User question:
${message}

Give practical, clear and honest guidance.
Use Markdown headings, bullet points and numbered lists where useful.
Do not invent job openings, salaries or qualifications.
`;

    const reply = await generateAI(prompt);

    res.json({ reply });
  } catch (error) {
    console.error("AI chat error:", error);

    res.status(503).json({
      message: "AI assistant is temporarily unavailable.",
    });
  }
});

// AI job matching
router.get("/match", async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("name skills education experience headline");

    if (!user) {
      return res.status(404).json({
        message: "User profile not found.",
      });
    }

    const jobs = await Job.find({
      isActive: true,
    }).limit(100);

    if (!jobs.length) {
      return res.json({
        matches: [],
        aiAdvice: "",
        message: "No active jobs are available.",
      });
    }

    const userSkills = new Set(
      uniqueSkills(user.skills || [])
    );

    const matches = jobs.map((job) => {
      const jobSkills = uniqueSkills(job.skills || []);

      const matchedSkills = jobSkills.filter(
        (skill) => userSkills.has(skill)
      );

      const missingSkills = jobSkills.filter(
        (skill) => !userSkills.has(skill)
      );

      const score = jobSkills.length
        ? Math.round(
            (matchedSkills.length / jobSkills.length) * 100
          )
        : 0;

      return {
        job,
        score,
        matchedSkills,
        missingSkills,
      };
    });

    matches.sort((a, b) => b.score - a.score);

    let aiAdvice = "";

    try {
      aiAdvice = await generateAI(`
You are SkillMatch AI, a professional career advisor.

Analyze this candidate's actual profile and job matching results.

Candidate:
${JSON.stringify({
  name: user.name,
  skills: [...userSkills],
  education: user.education,
  experience: user.experience,
  headline: user.headline,
})}

Matching results:
${JSON.stringify(
  matches.slice(0, 10).map((item) => ({
    title: item.job.title,
    company: item.job.company,
    score: item.score,
    matchedSkills: item.matchedSkills,
    missingSkills: item.missingSkills,
  }))
)}

Create a practical skill improvement plan.

Use:
- Clear Markdown headings
- Numbered action steps
- Short bullet points
- Specific missing skills
- Project recommendations
- Beginner-friendly learning priorities

Be realistic for a fresher.
Do not invent experience or change calculated match scores.
`);

    } catch (error) {
      console.error(
        "AI matching advice unavailable:",
        error.message
      );
    }

    res.json({
      matches,
      aiAdvice,
    });

  } catch (error) {
    console.error("Job matching error:", error);

    res.status(500).json({
      message: "Could not calculate job matches.",
    });
  }
});

export default router;
