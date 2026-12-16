
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import {
  createCalendar,
  getUserCalendars,
  type CalendarLocationMode,
} from "../services/calendar.service.js";
import logger from "../logger.js";

function getAuthenticatedUserId(req: AuthRequest): string | null {
  const extendedRequest = req as AuthRequest & {
    user?: { id?: string };
    auth?: { userId?: string };
  };

  return (
    req.userId ??
    extendedRequest.user?.id ??
    extendedRequest.auth?.userId ??
    null
  );
}

export async function getAll(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const calendars = await getUserCalendars(userId);

    res.json({
      success: true,
      calendars,
    });
  } catch (error) {
    logger.error("Get calendars error", {
      errorMessage: error instanceof Error
        ? error.message
        : String(error),
      stack: error instanceof Error
        ? error.stack
        : "Stack trace unavailable"
    });

    res.status(500).json({
      success: false,
      message: "Failed to load calendars",
    });
  }
}

export async function create(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const {
      calendarName,
      calendarDescription,
      color,
      publicLink,
      locationMode,
    } = req.body ?? {};

    if (
      typeof calendarName !== "string" ||
      !calendarName.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Calendar name is required",
      });
      return;
    }

    const normalizedLocationMode: CalendarLocationMode =
      locationMode === "city" ? "city" : "global";

    const calendar = await createCalendar(userId, {
      calendarName: calendarName.trim(),
      calendarDescription:
        typeof calendarDescription === "string"
          ? calendarDescription.trim()
          : "",
      color:
        typeof color === "string" && color.trim()
          ? color.trim()
          : "#d9d9d9",
      publicLink:
        typeof publicLink === "string"
          ? publicLink.trim()
          : "",
      locationMode: normalizedLocationMode,
    });

    res.status(201).json({
      success: true,
      calendar,
    });
  } catch (error) {
    logger.error("Create calendar error", {
      errorMessage: error instanceof Error
        ? error.message
        : String(error),
      stack: error instanceof Error
        ? error.stack
        : "Stack trace unavailable"
    });

    res.status(500).json({
      success: false,
      message: "Failed to create calendar",
    });
  }
}
