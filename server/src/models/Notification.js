import mongoose from "mongoose";

// In-app notifications (e.g. "Your audition was accepted", "Project approved").
const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["audition", "project", "delivery", "payment", "account", "general"],
      default: "general"
    },
    message: { type: String, required: true, trim: true, maxlength: 300 },
    link: { type: String, trim: true }, // front-end page to open, e.g. /narrator/auditions
    read: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);