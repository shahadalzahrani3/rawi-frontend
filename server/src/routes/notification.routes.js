import { Router } from "express";
import {
  getMyNotifications,
  markNotificationRead,
  deleteNotification,
} from "../controllers/notification.controller.js";

import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get("/", getMyNotifications);

router.patch(
  "/:id/read",
  markNotificationRead
);

router.delete(
  "/:id",
  deleteNotification
);

export default router;