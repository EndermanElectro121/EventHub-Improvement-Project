
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getPublishedEvents,
  publishEvent as publishEventService,
  updateEvent,
} from "../services/event.service.js";
import logger from "../logger.js";

function logControllerError(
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

export async function create(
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

    const {
      eventName,
      startTime,
      endTime,
      location,
      description,
      timezone,
      capacity,
      approvalRequired,
      price,
      currency,
      address,
      imageUrl,
    } = req.body;

    if (!eventName || !startTime || !endTime) {
      res.status(400).json({
        success: false,
        message: "eventName, startTime and endTime are required",
      });
      return;
    }

    const event = await createEvent(req.userId, {
      eventName,
      startTime,
      endTime,
      location: location ?? "",
      address: address ?? "",
      description: description ?? "",
      timezone: timezone ?? "Europe/Warsaw",
      capacity: capacity ?? null,
      approvalRequired: approvalRequired ?? false,
      price: price ?? 0,
      currency: currency ?? "PLN",
      imageUrl: imageUrl ?? null,
    });

    res.status(201).json({
      success: true,
      event,
    });
  } catch (error) {
    logControllerError("Create event error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function getAll(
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

    const events = await getEvents(req.userId);

    res.json({
      success: true,
      events,
    });
  } catch (error) {
    logControllerError("Get events error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function getOne(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const eventId = getIdParam(req);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const event = await getEventById(eventId);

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
    logControllerError("Get event error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function remove(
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

    await deleteEvent(eventId, req.userId);

    res.json({
      success: true,
      message: "Event deleted successfully",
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
          message: "You cannot delete this event",
        });
        return;
      }
    }

    logControllerError("Delete event error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function update(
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
      eventName,
      startTime,
      endTime,
      location,
      address,
      description,
      timezone,
      capacity,
      approvalRequired,
      price,
      currency,
      imageUrl,
    } = req.body;

    const event = await updateEvent(
      eventId,
      req.userId,
      {
        eventName,
        startTime,
        endTime,
        location,
        address,
        description,
        timezone,
        capacity,
        approvalRequired,
        price,
        currency,
        imageUrl,
      }
    );

    res.json({
      success: true,
      event,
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
          message: "You cannot edit this event",
        });
        return;
      }
    }

    logControllerError("Update event error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function getPublished(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const events = await getPublishedEvents();

    res.json({
      success: true,
      events,
    });
  } catch (error) {
    logControllerError("Get published events error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function publish(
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

    const event = await publishEventService(
      eventId,
      req.userId
    );

    res.json({
      success: true,
      event,
    });
  } catch (error) {
    logControllerError("Publish event error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
