
import type {
  NextFunction,
  Request,
  Response,
} from "express";

import logger from "../logger.js";

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (error instanceof Error) {
    logger.error("API error", {
      errorMessage: error.message,
      stack: error.stack
    });
  } else {
    logger.error("API error", {
      errorMessage: String(error),
      stack: "Stack trace unavailable"
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
