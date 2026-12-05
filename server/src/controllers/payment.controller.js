import { Payment, Project } from "../models/index.js";
import AppError from "../utils/AppError.js";
import { requireFields, checkId } from "../utils/validate.js";

// Author creates a payment for the selected narrator
export async function createPayment(req, res) {
  requireFields(req.body, ["project", "amount"]);
  checkId(req.body.project);

  const project = await Project.findById(req.body.project);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  if (!project.author.equals(req.user._id)) {
    throw new AppError(
      "You cannot create a payment for this project",
      403
    );
  }

  if (!project.selectedNarrator) {
    throw new AppError(
      "This project does not have a selected narrator",
      409
    );
  }

  const amount = Number(req.body.amount);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new AppError(
      "Amount must be a positive number",
      400
    );
  }

  const existing = await Payment.findOne({
    project: project._id,
  });

  if (existing) {
    throw new AppError(
      "A payment already exists for this project",
      409
    );
  }

  const payment = await Payment.create({
    project: project._id,
    author: req.user._id,
    narrator: project.selectedNarrator,
    amount,
  });

  res.status(201).json({
    status: "success",
    data: { payment },
  });
}

// Author or narrator views their payments
export async function getMyPayments(req, res) {
  const filter =
    req.user.role === "author"
      ? { author: req.user._id }
      : { narrator: req.user._id };

  const payments = await Payment.find(filter)
    .populate("project", "title")
    .populate("author", "fullName")
    .populate("narrator", "fullName")
    .sort({ createdAt: -1 });

  res.json({
    status: "success",
    data: { payments },
  });
}

// View one payment
export async function getPayment(req, res) {
  checkId(req.params.id);

  const payment = await Payment.findById(req.params.id)
    .populate("project", "title")
    .populate("author", "fullName")
    .populate("narrator", "fullName");

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

  const allowed =
    req.user.role === "admin" ||
    payment.author._id.equals(req.user._id) ||
    payment.narrator._id.equals(req.user._id);

  if (!allowed) {
    throw new AppError(
      "You cannot view this payment",
      403
    );
  }

  res.json({
    status: "success",
    data: { payment },
  });
}