import { Router } from "express";

import {
  login,
  register,
} from "../controllers/auth.controller.js";

import {
  authMiddleware,
  type AuthRequest,
} from "../middleware/auth.middleware.js";

import {
  validateLogin,
  validateRegister,
} from "../middleware/validation.middleware.js";

const router = Router();

router.post(
  "/register",
  validateRegister,
  register
);

router.post(
  "/login",
  validateLogin,
  login
);

router.get(
  "/me",
  authMiddleware,
  (req: AuthRequest, res) => {
    res.json({
      success: true,
      userId: req.userId,
    });
  }
);

export default router;
