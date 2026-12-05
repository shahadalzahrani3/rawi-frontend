import { Router } from "express";
import {
  browseProjects, createProject, deleteProject, getMyProjects,
  getProject, submitProject, updateProject
} from "../controllers/project.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRole("narrator", "admin"), browseProjects);
router.post("/", requireRole("author"), createProject);
router.get("/mine", requireRole("author"), getMyProjects); // must stay above /:id
router.get("/:id", getProject);
router.put("/:id", requireRole("author"), updateProject);
router.patch("/:id/submit", requireRole("author"), submitProject);
router.delete("/:id", requireRole("author"), deleteProject);

export default router;