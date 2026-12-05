import mongoose from "mongoose";

// Payment from the author to the narrator for a project (FR-A11, FR-N10).
// commission and narratorAmount are worked out automatically from the rate.
const paymentSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    narrator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: [1, "Amount must be positive"] },
    commissionRate: { type: Number, default: 0.15, min: 0, max: 1 },
    commission: { type: Number, min: 0 },
    narratorAmount: { type: Number, min: 0 },
    status: { type: String, enum: ["pending", "paid", "refunded"], default: "pending" },
    paidAt: { type: Date }
  },
  { timestamps: true }
);

// Before saving, calculate the platform commission and what the narrator receives
paymentSchema.pre("save", function () {
  this.commission = Math.round(this.amount * this.commissionRate * 100) / 100;
  this.narratorAmount = Math.round((this.amount - this.commission) * 100) / 100;
});

export default mongoose.model("Payment", paymentSchema);