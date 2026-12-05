import mongoose from "mongoose";

// A narrator's recorded audition for a project (FR-N6, FR-N7, FR-A8 to FR-A10).
const auditionSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    narrator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    audioUrl: { type: String, required: [true, "Audition recording is required"], trim: true },
    note: { type: String, trim: true, maxlength: 500 },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" }
  },
  { timestamps: true } // createdAt = submitted, updatedAt = last status change
);

// A narrator can audition for the same project only once
auditionSchema.index({ project: 1, narrator: 1 }, { unique: true });

export default mongoose.model("Audition", auditionSchema);