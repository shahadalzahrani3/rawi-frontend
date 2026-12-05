import { Router } from "express";
import { activate, getMe, login, register } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validateActivate, validateLogin, validateRegister } from "../middleware/auth.validation.js";

const router = Router();

router.post("/register", validateRegister, register);
router.post("/activate", validateActivate, activate);
router.post("/login", validateLogin, login);
router.get("/me", requireAuth, getMe);

export default router;