import { Router } from "express";
import {
  createVoiceSample,
  getMyVoiceSamples,
  getNarratorVoiceSamples,
  deleteVoiceSample,
} from "../controllers/voiceSample.controller.js";

import {
  requireAuth,
  requireRole,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.post(
  "/",
  requireRole("narrator"),
  createVoiceSample
);

router.get(
  "/mine",
  requireRole("narrator"),
  getMyVoiceSamples
);

router.get(
  "/narrator/:narratorId",
  getNarratorVoiceSamples
);

router.delete(
  "/:id",
  requireRole("narrator"),
  deleteVoiceSample
);

export default router;