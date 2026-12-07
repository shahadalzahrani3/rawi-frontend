import { Router } from "express";
import {
  createPayment,
  getMyPayments,
  getPayment,
} from "../controllers/payment.controller.js";

import {
  requireAuth,
  requireRole,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.post(
  "/",
  requireRole("author"),
  createPayment
);

router.get(
  "/mine",
  requireRole("author", "narrator"),
  getMyPayments
);

router.get(
  "/:id",
  getPayment
);

export default router;