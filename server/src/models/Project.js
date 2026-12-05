import mongoose from "mongoose";

// A book project posted by an author (FR-A3 to FR-A5) and reviewed by the admin (FR-D4, FR-D5).
// Narrators browse the approved, open ones (FR-N3 to FR-N5).
const projectSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Basic information (FR-A3)
    title: { type: String, required: [true, "Title is required"], trim: true, maxlength: 200 },
    description: { type: String, required: [true, "Description is required"], trim: true, maxlength: 3000 },
    genre: { type: String, required: [true, "Genre is required"], trim: true },
    language: { type: String, default: "Arabic", trim: true },
    chapters: { type: Number, min: 1 },
    estimatedHours: { type: Number, min: 0 },
    budget: { type: Number, required: [true, "Budget is required"], min: [1, "Budget must be a positive number"] },

    // Book details and audition passage (FR-A4)
    bookFileUrl: { type: String, trim: true },
    coverUrl: { type: String, trim: true },
    passage: { type: String, trim: true, maxlength: [2000, "Audition passage is too long"] },

    // Narration requirements (FR-A5)
    dialect: { type: String, trim: true },
    tone: { type: String, trim: true },
    voiceStyle: { type: String, trim: true },
    gender: { type: String, enum: ["male", "female", "any"], default: "any" },
    instructions: { type: String, trim: true, maxlength: 2000 },
    deadline: { type: Date },

    // Draft -> Pending (submitted) -> Approved / Rejected by admin
    // -> In Progress (narrator selected) -> Completed
    status: {
      type: String,
      enum: ["draft", "pending", "approved", "rejected", "in-progress", "completed"],
      default: "draft"
    },
    rejectionReason: { type: String, trim: true },
    visible: { type: Boolean, default: true }, // admin can hide a listing (FR-D5)
    selectedNarrator: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  },
  { timestamps: true }
);

// Makes browsing / filtering projects faster
projectSchema.index({ status: 1, visible: 1, genre: 1, dialect: 1 });

export default mongoose.model("Project", projectSchema);