import { describe, it, expect, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";

import {
  validateRegisterInput,
  validateRegister,
  validateLogin,
  validateEvent,
  validateRegistration,
  validateReview,
} from "../validation.middleware";

function createMocks(body: Record<string, unknown> = {}) {
  const req = { body } as Request;

  const json = vi.fn();
  const status = vi.fn().mockReturnValue({ json });
  const next = vi.fn();

  const res = { status } as unknown as Response;

  return { req, res, next, status, json };
}

describe("validateRegisterInput", () => {
  it("should successfully validate correct registration data", () => {
    expect(
      validateRegisterInput(
        "Volodymyr",
        "test@example.com",
        "Password123"
      )
    ).toBeNull();
  });

  it("should reject empty fields", () => {
    expect(
      validateRegisterInput("", "", "")
    ).toBe("Name, email and password are required");
  });

  it("should reject fields containing only spaces", () => {
    expect(
      validateRegisterInput("   ", "   ", " ")
    ).toBe("Name, email and password are required");
  });

  it.each([
    [null, "test@example.com", "Password123"],
    [123, "test@example.com", "Password123"],
    ["Volodymyr", null, "Password123"],
    ["Volodymyr", 123, "Password123"],
    ["Volodymyr", "test@example.com", null],
    ["Volodymyr", "test@example.com", 123],
  ])("should reject non-string registration fields", (name, email, password) => {
    expect(
      validateRegisterInput(name, email, password)
    ).toBe("Name, email and password are required");
  });

  it("should accept a name with exactly 100 characters", () => {
    expect(
      validateRegisterInput(
        "A".repeat(100),
        "test@example.com",
        "Password123"
      )
    ).toBeNull();
  });

  it("should reject a name with 101 characters", () => {
    expect(
      validateRegisterInput(
        "A".repeat(101),
        "test@example.com",
        "Password123"
      )
    ).toBe("Name must not exceed 100 characters");
  });
});

describe("validateRegister", () => {
  it("should call next for valid registration data", () => {
    const { req, res, next, status } = createMocks({
      name: "Volodymyr",
      email: "test@example.com",
      password: "Password123",
    });

    validateRegister(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(status).not.toHaveBeenCalled();
  });

  it("should return 400 for invalid registration data", () => {
    const { req, res, next, status, json } = createMocks({
      name: "",
      email: "test@example.com",
      password: "Password123",
    });

    validateRegister(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: "Name, email and password are required",
    });
    expect(next).not.toHaveBeenCalled();
  });
});

describe("validateLogin", () => {
  it("should call next for valid login data", () => {
    const { req, res, next, status } = createMocks({
      email: "test@example.com",
      password: "Password123",
    });

    validateLogin(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(status).not.toHaveBeenCalled();
  });

  it.each([
    { email: "", password: "Password123" },
    { email: "   ", password: "Password123" },
    { email: null, password: "Password123" },
    { email: "test@example.com", password: "" },
    { email: "test@example.com", password: null },
    { email: "test@example.com", password: 123 },
  ])("should reject invalid login data", (body) => {
    const { req, res, next, status, json } = createMocks(body);

    validateLogin(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: "Email and password are required",
    });
    expect(next).not.toHaveBeenCalled();
  });
});

describe("validateEvent", () => {
  const validEvent = {
    eventName: "Technology Conference",
    startTime: "2027-01-10T10:00:00.000Z",
    endTime: "2027-01-10T12:00:00.000Z",
  };

  it("should call next for valid event data", () => {
    const { req, res, next, status } = createMocks(validEvent);

    validateEvent(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(status).not.toHaveBeenCalled();
  });

  it("should accept a valid positive integer capacity", () => {
    const { req, res, next } = createMocks({
      ...validEvent,
      capacity: 50,
    });

    validateEvent(req, res, next);

    expect(next).toHaveBeenCalledOnce();
  });

  it("should accept capacity provided as a numeric string", () => {
    const { req, res, next } = createMocks({
      ...validEvent,
      capacity: "50",
    });

    validateEvent(req, res, next);

    expect(next).toHaveBeenCalledOnce();
  });

  it.each([undefined, null])(
    "should accept an event without capacity",
    (capacity) => {
      const { req, res, next } = createMocks({
        ...validEvent,
        capacity,
      });

      validateEvent(req, res, next);

      expect(next).toHaveBeenCalledOnce();
    }
  );

  it("should reject an empty event name", () => {
    const { req, res, next, status, json } = createMocks({
      ...validEvent,
      eventName: "   ",
    });

    validateEvent(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: "Event name is required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject a non-string event name", () => {
    const { req, res, next, status } = createMocks({
      ...validEvent,
      eventName: 123,
    });

    validateEvent(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject an invalid start time", () => {
    const { req, res, next, status, json } = createMocks({
      ...validEvent,
      startTime: "invalid-date",
    });

    validateEvent(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: "Valid start time and end time are required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject an invalid end time", () => {
    const { req, res, next, status, json } = createMocks({
      ...validEvent,
      endTime: "invalid-date",
    });

    validateEvent(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: "Valid start time and end time are required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject an end time earlier than the start time", () => {
    const { req, res, next, status, json } = createMocks({
      ...validEvent,
      startTime: "2027-01-10T12:00:00.000Z",
      endTime: "2027-01-10T10:00:00.000Z",
    });

    validateEvent(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: "End time must be later than start time",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject equal start and end times", () => {
    const { req, res, next, status } = createMocks({
      ...validEvent,
      endTime: validEvent.startTime,
    });

    validateEvent(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it.each(["1.5", 1.5, "abc", 0, -1])(
    "should reject invalid capacity: %s",
    (capacity) => {
      const { req, res, next, status, json } = createMocks({
        ...validEvent,
        capacity,
      });

      validateEvent(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        success: false,
        message: "Capacity must be a positive integer",
      });
      expect(next).not.toHaveBeenCalled();
    }
  );
});

describe("validateRegistration", () => {
  it("should call next for valid registration data", () => {
    const { req, res, next, status } = createMocks({
      name: "Volodymyr",
      email: "test@example.com",
    });

    validateRegistration(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(status).not.toHaveBeenCalled();
  });

  it.each([
    { name: "", email: "test@example.com" },
    { name: "   ", email: "test@example.com" },
    { name: null, email: "test@example.com" },
    { name: "Volodymyr", email: "" },
    { name: "Volodymyr", email: "   " },
    { name: "Volodymyr", email: null },
  ])("should reject invalid registration data", (body) => {
    const { req, res, next, status, json } = createMocks(body);

    validateRegistration(req, res, next);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: "Name and email are required",
    });
    expect(next).not.toHaveBeenCalled();
  });
});

describe("validateReview", () => {
  it("should call next for valid review data", () => {
    const { req, res, next, status } = createMocks({
      rating: 5,
      comment: "Excellent event!",
    });

    validateReview(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(status).not.toHaveBeenCalled();
  });

  it("should accept a numeric string rating", () => {
    const { req, res, next } = createMocks({
      rating: "4",
      comment: "Very good event!",
    });

    validateReview(req, res, next);

    expect(next).toHaveBeenCalledOnce();
  });

  it.each(["abc", 1.5, 0, 6, -1, null])(
    "should reject invalid rating: %s",
    (rating) => {
      const { req, res, next, status, json } = createMocks({
        rating,
        comment: "Review comment",
      });

      validateReview(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        success: false,
        message: "Rating must be an integer from 1 to 5",
      });
      expect(next).not.toHaveBeenCalled();
    }
  );

  it.each(["", "   ", null, 123])(
    "should reject invalid comment: %s",
    (comment) => {
      const { req, res, next, status, json } = createMocks({
        rating: 5,
        comment,
      });

      validateReview(req, res, next);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith({
        success: false,
        message: "Comment is required",
      });
      expect(next).not.toHaveBeenCalled();
    }
  );
});
