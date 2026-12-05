import { Router } from "express";
import authRoutes from "./auth.routes.js";
import healthRoutes from "./health.routes.js";
import projectRoutes from "./project.routes.js";
import adminRoutes from "./admin.routes.js";
import auditionRoutes from "./audition.routes.js";
import voiceSampleRoutes from "./voiceSample.routes.js";
import deliveryRoutes from "./delivery.routes.js";
import paymentRoutes from "./payment.routes.js";
import notificationRoutes from "./notification.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/projects", projectRoutes);
router.use("/admin", adminRoutes);
router.use("/auditions", auditionRoutes);
router.use("/voice-samples", voiceSampleRoutes);
router.use("/deliveries", deliveryRoutes);
router.use("/payments", paymentRoutes);
router.use("/notifications", notificationRoutes);

export default router;