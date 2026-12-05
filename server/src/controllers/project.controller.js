import { Project, Audition } from "../models/index.js";
import AppError from "../utils/AppError.js";
import { requireFields, checkId } from "../utils/validate.js";

// Only these fields can be set by the author. status, author and visible are never taken from the request.
const EDITABLE_FIELDS = [
  "title", "description", "genre", "language", "chapters", "estimatedHours", "budget",
  "bookFileUrl", "coverUrl", "passage", "dialect", "tone", "voiceStyle", "gender",
  "instructions", "deadline"
];

function pickFields(body = {}) {
  return Object.fromEntries(
    EDITABLE_FIELDS.filter((field) => body[field] !== undefined).map((field) => [field, body[field]])
  );
}

function checkDeadline(deadline) {
  if (deadline && new Date(deadline) < new Date()) {
    throw new AppError("Deadline must be in the future", 400);
  }
}

// Finds a project and makes sure the logged-in author owns it
async function findOwnProject(req) {
  checkId(req.params.id);
  const project = await Project.findById(req.params.id);

  if (!project) throw new AppError("Project not found", 404);
  if (!project.author.equals(req.user._id)) {
    throw new AppError("This is not your project", 403);
  }

  return project;
}

export async function createProject(req, res) {
  requireFields(req.body, ["title", "description", "genre", "budget"]);
  const data = pickFields(req.body);
  checkDeadline(data.deadline);

  const project = await Project.create({ ...data, author: req.user._id });
  res.status(201).json({ status: "success", data: { project } });
}

export async function getMyProjects(req, res) {
  const projects = await Project.find({ author: req.user._id }).sort({ updatedAt: -1 });
  res.json({ status: "success", data: { projects } });
}

export async function browseProjects(req, res) {
  const filter = { status: "approved", visible: true };

  // Only plain text is accepted as a filter value
  for (const field of ["genre", "dialect"]) {
    if (typeof req.query[field] === "string" && req.query[field]) {
      filter[field] = req.query[field];
    }
  }

  const projects = await Project.find(filter)
    .populate("author", "fullName")
    .sort({ createdAt: -1 });
  res.json({ status: "success", data: { projects } });
}

export async function getProject(req, res) {
  checkId(req.params.id);
  const project = await Project.findById(req.params.id);
  if (!project) throw new AppError("Project not found", 404);

  const { _id: userId, role } = req.user;
  const allowed =
    role === "admin" ||
    project.author.equals(userId) ||
    (role === "narrator" &&
      ((project.status === "approved" && project.visible) ||
        Boolean(project.selectedNarrator?.equals(userId))));

  // 404 so that hidden drafts are not revealed
  if (!allowed) throw new AppError("Project not found", 404);

  await project.populate("author", "fullName");
  res.json({ status: "success", data: { project } });
}

export async function updateProject(req, res) {
  const project = await findOwnProject(req);

  if (!["draft", "pending", "rejected"].includes(project.status)) {
    throw new AppError(`A project that is ${project.status} cannot be edited`, 409);
  }

  const data = pickFields(req.body);
  if (Object.keys(data).length === 0) throw new AppError("Nothing to update", 400);
  checkDeadline(data.deadline);

  // An edited project goes back to draft, so the admin reviews the new version
  project.set({ ...data, status: "draft", rejectionReason: undefined });
  await project.save();
  res.json({ status: "success", data: { project } });
}

export async function submitProject(req, res) {
  const project = await findOwnProject(req);

  if (!["draft", "rejected"].includes(project.status)) {
    throw new AppError(`A project that is ${project.status} cannot be submitted`, 409);
  }

  project.set({ status: "pending", rejectionReason: undefined });
  await project.save();
  res.json({ status: "success", data: { project } });
}

export async function deleteProject(req, res) {
  const project = await findOwnProject(req);

  if (["in-progress", "completed"].includes(project.status)) {
    throw new AppError(`A project that is ${project.status} cannot be deleted`, 409);
  }

  await Audition.deleteMany({ project: project._id });
  await project.deleteOne();
  res.status(204).end();
}