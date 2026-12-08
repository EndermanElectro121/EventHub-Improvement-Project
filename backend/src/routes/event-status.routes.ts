import { Router } from "express";
import { updateStatus } from "../controllers/event-status.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.patch(
  "/:id/status",
  authMiddleware,
  updateStatus
);

export default router;
