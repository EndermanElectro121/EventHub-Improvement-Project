
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { setEventPublished } from "../services/event-status.service.js";
import logger from "../logger.js";

export async function updateStatus(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const eventId = String(req.params.id ?? "").trim();
    const published = req.body?.published;

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Event id is required",
      });
      return;
    }

    if (typeof published !== "boolean") {
      res.status(400).json({
        success: false,
        message: "published must be boolean",
      });
      return;
    }

    const event = await setEventPublished(
      req.userId,
      eventId,
      published
    );

    if (!event) {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    res.json({
      success: true,
      event,
    });
  } catch (error) {
    logger.error("Event status update error", {
      errorMessage: error instanceof Error
        ? error.message
        : String(error),
      stack: error instanceof Error
        ? error.stack
        : "Stack trace unavailable"
    });

    res.status(500).json({
      success: false,
      message: "Failed to update event status",
    });
  }
}
