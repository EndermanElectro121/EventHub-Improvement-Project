import { Router } from "express";
import {
  create,
  getAll,
} from "../controllers/calendar.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.get(
  "/",
  authMiddleware,
  getAll
);

router.post(
  "/",
  authMiddleware,
  create
);

export default router;
