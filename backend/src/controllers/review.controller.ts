
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createReview,
  deleteReview,
  getEventReviews,
} from "../services/review.service.js";

import logger from "../logger.js";

function getIdParam(req: AuthRequest): string | null {
  const id = req.params.id;
  return typeof id === "string" ? id : null;
}

function logReviewError(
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

    const eventId = getIdParam(req);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const { rating, comment } = req.body;
    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      res.status(400).json({
        success: false,
        message: "Rating must be an integer from 1 to 5",
      });
      return;
    }

    if (
      typeof comment !== "string" ||
      !comment.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Comment is required",
      });
      return;
    }

    const review = await createReview(
      eventId,
      req.userId,
      {
        rating: numericRating,
        comment,
      }
    );

    res.status(201).json({
      success: true,
      review,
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

      if (error.message === "EVENT_NOT_FINISHED") {
        res.status(409).json({
          success: false,
          message: "A review can only be added after the event has finished",
        });
        return;
      }

      if (error.message === "REVIEW_ALREADY_EXISTS") {
        res.status(409).json({
          success: false,
          message: "You have already reviewed this event",
        });
        return;
      }
    }

    logReviewError("Create review error", error);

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
    const eventId = getIdParam(req);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const reviews = await getEventReviews(eventId);

    res.json({
      success: true,
      reviews,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "EVENT_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    logReviewError("Get event reviews error", error);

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

    await deleteReview(
      eventId,
      req.userId
    );

    res.json({
      success: true,
      message: "Review deleted",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "REVIEW_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Review not found",
      });
      return;
    }

    logReviewError("Delete review error", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
