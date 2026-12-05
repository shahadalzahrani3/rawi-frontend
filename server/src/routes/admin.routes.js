import { Router } from "express";
import {
  getUsers,
  updateUserStatus,
  getProjects,
  reviewProject,
  updateProjectVisibility,
} from "../controllers/admin.controller.js";

import {
  requireAuth,
  requireRole,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);
router.use(requireRole("admin"));

router.get("/users", getUsers);
router.patch("/users/:id/status", updateUserStatus);

router.get("/projects", getProjects);
router.patch("/projects/:id/review", reviewProject);
router.patch(
  "/projects/:id/visibility",
  updateProjectVisibility
);

export default router;