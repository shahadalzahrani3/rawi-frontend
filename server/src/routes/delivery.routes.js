import { Router } from "express";
import {
  uploadRecording,
  getMyDeliveries,
  submitDelivery,
  getAuthorDeliveries,
  reviewDelivery,
} from "../controllers/delivery.controller.js";

import {
  requireAuth,
  requireRole,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.post(
  "/recordings",
  requireRole("narrator"),
  uploadRecording
);

router.get(
  "/mine",
  requireRole("narrator"),
  getMyDeliveries
);

router.patch(
  "/:id/submit",
  requireRole("narrator"),
  submitDelivery
);

router.get(
  "/received",
  requireRole("author"),
  getAuthorDeliveries
);

router.patch(
  "/:id/review",
  requireRole("author"),
  reviewDelivery
);

export default router;