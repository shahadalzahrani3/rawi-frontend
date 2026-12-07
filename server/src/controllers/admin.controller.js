import {
  User,
  Project,
  Audition,
  Delivery,
  Payment,
} from "../models/index.js";

import AppError from "../utils/AppError.js";
import { checkId } from "../utils/validate.js";

// Get all users for admin management
export async function getUsers(req, res) {
  const filter = {};

  if (typeof req.query.role === "string" && req.query.role) {
    filter.role = req.query.role;
  }

  if (typeof req.query.status === "string" && req.query.status) {
    filter.status = req.query.status;
  }

  const users = await User.find(filter)
    .select("-passwordHash")
    .sort({ createdAt: -1 });

  res.json({
    status: "success",
    data: { users },
  });
}

// Suspend or reactivate a user account
export async function updateUserStatus(req, res) {
  checkId(req.params.id);

  const { status } = req.body;

  if (!["active", "suspended"].includes(status)) {
    throw new AppError(
      "Status must be active or suspended",
      400
    );
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.role === "admin") {
    throw new AppError(
      "Admin accounts cannot be suspended here",
      403
    );
  }

  user.status = status;
  await user.save();

  res.json({
    status: "success",
    data: { user },
  });
}

// Get projects for admin review and monitoring
export async function getProjects(req, res) {
  const filter = {};

  if (typeof req.query.status === "string" && req.query.status) {
    filter.status = req.query.status;
  }

  const projects = await Project.find(filter)
    .populate("author", "fullName email")
    .populate("selectedNarrator", "fullName email")
    .sort({ createdAt: -1 });

  res.json({
    status: "success",
    data: { projects },
  });
}

// Approve or reject a submitted project
export async function reviewProject(req, res) {
  checkId(req.params.id);

  const { decision, rejectionReason } = req.body;

  if (!["approved", "rejected"].includes(decision)) {
    throw new AppError(
      "Decision must be approved or rejected",
      400
    );
  }

  const project = await Project.findById(req.params.id);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  if (project.status !== "pending") {
    throw new AppError(
      "Only pending projects can be reviewed",
      409
    );
  }

  if (
    decision === "rejected" &&
    (!rejectionReason || !rejectionReason.trim())
  ) {
    throw new AppError(
      "Rejection reason is required",
      400
    );
  }

  project.status = decision;

  project.rejectionReason =
    decision === "rejected"
      ? rejectionReason.trim()
      : undefined;

  await project.save();

  res.json({
    status: "success",
    data: { project },
  });
}

// Show or hide a project listing
export async function updateProjectVisibility(req, res) {
  checkId(req.params.id);

  const { visible } = req.body;

  if (typeof visible !== "boolean") {
    throw new AppError(
      "Visible must be true or false",
      400
    );
  }

  const project = await Project.findById(req.params.id);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  project.visible = visible;
  await project.save();

  res.json({
    status: "success",
    data: { project },
  });
}

// Get all auditions for admin monitoring
export async function getAuditions(req, res) {
  const filter = {};

  if (typeof req.query.status === "string" && req.query.status) {
    filter.status = req.query.status;
  }

  const auditions = await Audition.find(filter)
    .populate("project", "title status")
    .populate("narrator", "fullName email")
    .sort({ createdAt: -1 });

  res.json({
    status: "success",
    data: { auditions },
  });
}

// Get all deliveries for admin monitoring
export async function getDeliveries(req, res) {
  const filter = {};

  if (typeof req.query.status === "string" && req.query.status) {
    filter.status = req.query.status;
  }

  const deliveries = await Delivery.find(filter)
    .populate("project", "title status")
    .populate("author", "fullName email")
    .populate("narrator", "fullName email")
    .sort({ updatedAt: -1 });

  res.json({
    status: "success",
    data: { deliveries },
  });
}

// Get all transactions for admin monitoring
export async function getTransactions(req, res) {
  const filter = {};

  if (typeof req.query.status === "string" && req.query.status) {
    filter.status = req.query.status;
  }

  const payments = await Payment.find(filter)
    .populate("project", "title")
    .populate("author", "fullName email")
    .populate("narrator", "fullName email")
    .sort({ createdAt: -1 });

  res.json({
    status: "success",
    data: { payments },
  });
}

// Get platform commission summary
export async function getCommission(req, res) {
  const [summary] = await Payment.aggregate([
    {
      $match: {
        status: "paid",
      },
    },
    {
      $group: {
        _id: null,
        totalPayments: { $sum: "$amount" },
        totalCommission: { $sum: "$commission" },
        totalNarratorEarnings: { $sum: "$narratorAmount" },
        transactionCount: { $sum: 1 },
      },
    },
  ]);

  res.json({
    status: "success",
    data: {
      commissionRate: 0.15,
      commissionPercentage: 15,
      totalPayments: summary?.totalPayments || 0,
      totalCommission: summary?.totalCommission || 0,
      totalNarratorEarnings:
        summary?.totalNarratorEarnings || 0,
      transactionCount: summary?.transactionCount || 0,
    },
  });
}