import { Audition, Project } from "../models/index.js";
import AppError from "../utils/AppError.js";
import { requireFields, checkId } from "../utils/validate.js";

// Narrator submits an audition
export async function createAudition(req, res) {
  requireFields(req.body, ["project", "audioUrl"]);

  checkId(req.body.project);

  const project = await Project.findById(req.body.project);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  if (project.status !== "approved" || !project.visible) {
    throw new AppError(
      "This project is not open for auditions",
      409
    );
  }

  const existing = await Audition.findOne({
    project: project._id,
    narrator: req.user._id,
  });

  if (existing) {
    throw new AppError(
      "You already submitted an audition for this project",
      409
    );
  }

  const audition = await Audition.create({
    project: project._id,
    narrator: req.user._id,
    audioUrl: req.body.audioUrl,
    note: req.body.note,
  });

  res.status(201).json({
    status: "success",
    data: { audition },
  });
}

// Narrator sees their own auditions
export async function getMyAuditions(req, res) {
  const auditions = await Audition.find({
    narrator: req.user._id,
  })
    .populate("project", "title status")
    .sort({ createdAt: -1 });

  res.json({
    status: "success",
    data: { auditions },
  });
}

// Author sees auditions submitted to their projects
export async function getAuthorAuditions(req, res) {
  const projects = await Project.find({
    author: req.user._id,
  }).select("_id");

  const projectIds = projects.map((project) => project._id);

  const auditions = await Audition.find({
    project: { $in: projectIds },
  })
    .populate("project", "title")
    .populate("narrator", "fullName email")
    .sort({ createdAt: -1 });

  res.json({
    status: "success",
    data: { auditions },
  });
}

// Author accepts or rejects an audition
export async function reviewAudition(req, res) {
  checkId(req.params.id);

  const { status } = req.body;

  if (!["accepted", "rejected"].includes(status)) {
    throw new AppError(
      "Status must be accepted or rejected",
      400
    );
  }

  const audition = await Audition.findById(req.params.id);

  if (!audition) {
    throw new AppError("Audition not found", 404);
  }

  const project = await Project.findById(audition.project);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  if (!project.author.equals(req.user._id)) {
    throw new AppError(
      "You cannot review auditions for this project",
      403
    );
  }

  if (audition.status !== "pending") {
    throw new AppError(
      "This audition has already been reviewed",
      409
    );
  }

  audition.status = status;
  await audition.save();

  if (status === "accepted") {
    project.selectedNarrator = audition.narrator;
    project.status = "in-progress";
    await project.save();

    await Audition.updateMany(
      {
        project: project._id,
        _id: { $ne: audition._id },
        status: "pending",
      },
      { status: "rejected" }
    );
  }

  res.json({
    status: "success",
    data: { audition },
  });
}