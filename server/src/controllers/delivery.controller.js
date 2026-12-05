import { Delivery, Project } from "../models/index.js";
import AppError from "../utils/AppError.js";
import { requireFields, checkId } from "../utils/validate.js";

// Narrator uploads a chapter recording
export async function uploadRecording(req, res) {
  requireFields(req.body, ["project", "chapter", "audioUrl"]);
  checkId(req.body.project);

  const project = await Project.findById(req.body.project);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  if (
    !project.selectedNarrator ||
    !project.selectedNarrator.equals(req.user._id)
  ) {
    throw new AppError(
      "You are not the selected narrator for this project",
      403
    );
  }

  if (project.status !== "in-progress") {
    throw new AppError(
      "This project is not currently in progress",
      409
    );
  }

  let delivery = await Delivery.findOne({
    project: project._id,
  });

  if (!delivery) {
    delivery = await Delivery.create({
      project: project._id,
      narrator: req.user._id,
      author: project.author,
      recordings: [],
    });
  }

  if (!["in-progress", "changes-requested"].includes(delivery.status)) {
    throw new AppError(
      "This delivery cannot be changed",
      409
    );
  }

  const chapter = Number(req.body.chapter);

  if (!Number.isInteger(chapter) || chapter < 1) {
    throw new AppError(
      "Chapter must be a positive integer",
      400
    );
  }

  const existingRecording = delivery.recordings.find(
    (recording) => recording.chapter === chapter
  );

  if (existingRecording) {
    existingRecording.audioUrl = req.body.audioUrl;
    existingRecording.uploadedAt = new Date();
  } else {
    delivery.recordings.push({
      chapter,
      audioUrl: req.body.audioUrl,
    });
  }

  delivery.status = "in-progress";
  await delivery.save();

  res.json({
    status: "success",
    data: { delivery },
  });
}

// Narrator views their deliveries
export async function getMyDeliveries(req, res) {
  const deliveries = await Delivery.find({
    narrator: req.user._id,
  })
    .populate("project", "title status")
    .populate("author", "fullName")
    .sort({ updatedAt: -1 });

  res.json({
    status: "success",
    data: { deliveries },
  });
}

// Narrator submits recordings to the author
export async function submitDelivery(req, res) {
  checkId(req.params.id);

  const delivery = await Delivery.findById(req.params.id);

  if (!delivery) {
    throw new AppError("Delivery not found", 404);
  }

  if (!delivery.narrator.equals(req.user._id)) {
    throw new AppError(
      "This is not your delivery",
      403
    );
  }

  if (delivery.recordings.length === 0) {
    throw new AppError(
      "Upload at least one recording before submitting",
      400
    );
  }

  if (!["in-progress", "changes-requested"].includes(delivery.status)) {
    throw new AppError(
      "This delivery cannot be submitted",
      409
    );
  }

  delivery.status = "delivered";
  await delivery.save();

  res.json({
    status: "success",
    data: { delivery },
  });
}

// Author views deliveries for their projects
export async function getAuthorDeliveries(req, res) {
  const deliveries = await Delivery.find({
    author: req.user._id,
  })
    .populate("project", "title status")
    .populate("narrator", "fullName email")
    .sort({ updatedAt: -1 });

  res.json({
    status: "success",
    data: { deliveries },
  });
}

// Author approves, requests changes, or declines
export async function reviewDelivery(req, res) {
  checkId(req.params.id);

  const { status, authorComment } = req.body;

  if (
    !["completed", "changes-requested", "declined"].includes(status)
  ) {
    throw new AppError(
      "Status must be completed, changes-requested, or declined",
      400
    );
  }

  const delivery = await Delivery.findById(req.params.id);

  if (!delivery) {
    throw new AppError("Delivery not found", 404);
  }

  if (!delivery.author.equals(req.user._id)) {
    throw new AppError(
      "You cannot review this delivery",
      403
    );
  }

  if (delivery.status !== "delivered") {
    throw new AppError(
      "Only delivered work can be reviewed",
      409
    );
  }

  delivery.status = status;
  delivery.authorComment = authorComment;
  await delivery.save();

  if (status === "completed") {
    await Project.findByIdAndUpdate(delivery.project, {
      status: "completed",
    });
  }

  res.json({
    status: "success",
    data: { delivery },
  });
}