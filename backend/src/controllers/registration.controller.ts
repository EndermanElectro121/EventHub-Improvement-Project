
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  cancelRegistration,
  getEventRegistrations,
  registerForEvent,
} from "../services/registration.service.js";

import logger from "../logger.js";

function logRegistrationError(
  context: string,
  error: unknown
): void {
  logger.error(context, {
    errorMessage: error instanceof Error
      ? error.message
      : String(error),
    stack: error instanceof Error
      ? error.stack
      : "Stack trace unavailable"
  });
}

function getIdParam(req: AuthRequest): string | null {
  const id = req.params.id;

  return typeof id === "string" ? id : null;
}

export async function register(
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

    const eventId = getIdParam(req);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const {
      name,
      email,
      phone,
      comment,
    } = req.body;

    if (!name || !email) {
      res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
      return;
    }

    const registration = await registerForEvent(
      eventId,
      req.userId,
      {
        name,
        email,
        phone,
        comment,
      }
    );

    res.status(201).json({
      success: true,
      registration,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "EVENT_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "Event not found",
        });
        return;
      }

      if (error.message === "ALREADY_REGISTERED") {
        res.status(409).json({
          success: false,
          message: "You are already registered for this event",
        });
        return;
      }

      if (error.message === "EVENT_FULL") {
        res.status(409).json({
          success: false,
          message: "Event capacity has been reached",
        });
        return;
      }
    }

    logRegistrationError("Event registration error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function getParticipants(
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

    const eventId = getIdParam(req);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const registrations = await getEventRegistrations(
      eventId,
      req.userId
    );

    res.json({
      success: true,
      registrations,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "EVENT_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "Event not found",
        });
        return;
      }

      if (error.message === "FORBIDDEN") {
        res.status(403).json({
          success: false,
          message: "Only the event owner can view participants",
        });
        return;
      }
    }

    logRegistrationError("Get event participants error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function cancel(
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

    const eventId = getIdParam(req);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    await cancelRegistration(
      eventId,
      req.userId
    );

    res.json({
      success: true,
      message: "Registration cancelled",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "REGISTRATION_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Registration not found",
      });
      return;
    }

    logRegistrationError("Cancel registration error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
