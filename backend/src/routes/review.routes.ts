import { Router } from "express";

import {
  create,
  getAll,
  remove,
} from "../controllers/review.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validateReview } from "../middleware/validation.middleware.js";

const router = Router();

// Этот router подключается в app.ts как:
// app.use("/api/events", reviewRoutes)
// Поэтому итоговый URL: /api/events/:id/reviews

router.get(
  "/:id/reviews",
  getAll
);

router.post(
  "/:id/reviews",
  authMiddleware,
  validateReview,
  create
);

router.delete(
  "/:id/reviews",
  authMiddleware,
  remove
);

export default router;
