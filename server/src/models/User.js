import mongoose from "mongoose";

// One collection for every account. "role" decides what the user can do.
// Used by: auth (register / login), profiles, admin user management.
const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["author", "narrator", "admin"],
      required: [true, "Role is required"]
    },
    fullName: { type: String, required: [true, "Full name is required"], trim: true, maxlength: 100 },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email is not valid"]
    },
    phone: { type: String, trim: true },
    // Only the hashed password is stored, never the real one. select:false hides it from queries.
    passwordHash: { type: String, required: true, select: false },

    // active = normal, inactive = waiting for the activation link,
    // suspended / deactivated = set by the admin
    status: {
      type: String,
      enum: ["inactive", "active", "suspended", "deactivated"],
      default: "inactive"
    },
    statusReason: { type: String, trim: true },

    // Failed-login lock (Phase 3 login rules)
    failedLogins: { type: Number, default: 0 },
    lockedUntil: { type: Date },

    // Profile fields (narrators use most of these, authors use bio / city / photo)
    bio: { type: String, trim: true, maxlength: 1000 },
    city: { type: String, trim: true },
    photoUrl: { type: String, trim: true },
    gender: { type: String, enum: ["male", "female", ""], default: "" },
    dialects: [{ type: String, trim: true }],
    voiceStyles: [{ type: String, trim: true }],
    experienceYears: { type: Number, min: 0, default: 0 }
  },
  { timestamps: true }
);

// Never send the password hash back in a JSON response
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  }
});

export default mongoose.model("User", userSchema);