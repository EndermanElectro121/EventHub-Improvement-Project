
import type { Request, Response } from "express";
import {
  loginUser,
  registerUser,
} from "../services/auth.service.js";
import logger from "../logger.js";

export async function register(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
      return;
    }

    /*if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters",
      });
      return;
    }*/

    const result = await registerUser({
      name,
      email,
      password,
    });

    res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "USER_ALREADY_EXISTS"
    ) {
      res.status(409).json({
        success: false,
        message: "User with this email already exists",
      });
      return;
    }

    logger.error("User registration error", {
      errorMessage: error instanceof Error
        ? error.message
        : String(error),
      stack: error instanceof Error
        ? error.stack
        : "Stack trace unavailable"
    });

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function login(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    const result = await loginUser({
      email,
      password,
    });

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INVALID_CREDENTIALS"
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    logger.error("User login error", {
      errorMessage: error instanceof Error
        ? error.message
        : String(error),
      stack: error instanceof Error
        ? error.stack
        : "Stack trace unavailable"
    });

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
