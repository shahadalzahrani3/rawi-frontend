import mongoose from "mongoose";

// The work after a narrator is selected: uploaded chapter recordings (FR-N9),
// the author's review, and the final audiobook (FR-A11).
const recordingSchema = new mongoose.Schema(
  {
    chapter: { type: Number, min: 1, required: true },
    audioUrl: { type: String, required: true, trim: true },
    uploadedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const deliverySchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, unique: true },
    narrator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recordings: [recordingSchema],
    status: {
      type: String,
      enum: ["in-progress", "delivered", "changes-requested", "completed", "declined"],
      default: "in-progress"
    },
    authorComment: { type: String, trim: true, maxlength: 1000 }
  },
  { timestamps: true }
);

export default mongoose.model("Delivery", deliverySchema);
