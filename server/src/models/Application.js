import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Applied",
        "Shortlisted",
        "Rejected",
        "Interview",
      ],
      default: "Applied",
    },
  },
  {
    timestamps: true,
  }
);

schema.index(
  {
    user: 1,
    job: 1,
  },
  {
    unique: true,
  }
);

export default mongoose.model(
  "Application",
  schema
);