import { Router } from "express";
import {
  createAudition,
  getMyAuditions,
  getAuthorAuditions,
  reviewAudition,
} from "../controllers/audition.controller.js";

import {
  requireAuth,
  requireRole,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.post(
  "/",
  requireRole("narrator"),
  createAudition
);

router.get(
  "/mine",
  requireRole("narrator"),
  getMyAuditions
);

router.get(
  "/received",
  requireRole("author"),
  getAuthorAuditions
);

router.patch(
  "/:id/status",
  requireRole("author"),
  reviewAudition
);

export default router;