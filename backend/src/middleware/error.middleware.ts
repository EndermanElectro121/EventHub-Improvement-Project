
import type {
  NextFunction,
  Request,
  Response,
} from "express";

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  // Express requires four parameters for error middleware.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  console.error("[ERROR]", error);

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
