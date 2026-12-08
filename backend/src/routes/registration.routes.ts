import { Router } from "express";

import {
  cancel,
  getParticipants,
  register,
} from "../controllers/registration.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validateRegistration } from "../middleware/validation.middleware.js";

const router = Router();

// Этот router подключается в app.ts как:
// app.use("/api/events", registrationRoutes)
// Поэтому итоговые URL начинаются с /api/events/:id/...

router.post(
  "/:id/register",
  authMiddleware,
  validateRegistration,
  register
);

router.delete(
  "/:id/register",
  authMiddleware,
  cancel
);

router.get(
  "/:id/participants",
  authMiddleware,
  getParticipants
);

export default router;
