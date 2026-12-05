import mongoose from "mongoose";

// Voice samples on a narrator's profile (FR-N2), listened to by authors (FR-A7).
const voiceSampleSchema = new mongoose.Schema(
  {
    narrator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: [true, "Sample title is required"], trim: true, maxlength: 100 },
    audioUrl: { type: String, required: [true, "Audio file is required"], trim: true },
    durationSeconds: { type: Number, min: 0 },
    primary: { type: Boolean, default: false } // the sample shown first on the profile
  },
  { timestamps: true }
);

export default mongoose.model("VoiceSample", voiceSampleSchema);