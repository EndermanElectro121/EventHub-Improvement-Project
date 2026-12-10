import type {
  NextFunction,
  Request,
  Response,
} from "express";
const MAX_NAME_LENGTH = 100;
export function validateRegisterInput(
  name: unknown,
  email: unknown,
  password: unknown
): string | null {

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return "Name, email and password are required";
  }

  if (name.length > MAX_NAME_LENGTH) {
    return "Name must not exceed 100 characters";
  }

  return null;
}
export function validateRegister(
  req: Request,
  res: Response,
  next: NextFunction
): void {

  const error = validateRegisterInput(
    req.body.name,
    req.body.email,
    req.body.password
  );

  if (error) {
    res.status(400).json({
      success: false,
      message: error,
    });
    return;
  }

  next();
}

export function validateLogin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
    return;
  }

  next();
}

export function validateEvent(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const {
    eventName,
    startTime,
    endTime,
    capacity,
  } = req.body;

  if (
    typeof eventName !== "string" ||
    !eventName.trim()
  ) {
    res.status(400).json({
      success: false,
      message: "Event name is required",
    });
    return;
  }

  if (
    typeof startTime !== "string" ||
    Number.isNaN(Date.parse(startTime)) ||
    typeof endTime !== "string" ||
    Number.isNaN(Date.parse(endTime))
  ) {
    res.status(400).json({
      success: false,
      message: "Valid start time and end time are required",
    });
    return;
  }

  if (new Date(endTime) <= new Date(startTime)) {
    res.status(400).json({
      success: false,
      message: "End time must be later than start time",
    });
    return;
  }

  if (
    capacity !== undefined &&
    capacity !== null &&
    (
      !Number.isInteger(Number(capacity)) ||
      Number(capacity) < 1
    )
  ) {
    res.status(400).json({
      success: false,
      message: "Capacity must be a positive integer",
    });
    return;
  }

  next();
}

export function validateRegistration(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const { name, email } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim()
  ) {
    res.status(400).json({
      success: false,
      message: "Name and email are required",
    });
    return;
  }

  next();
}

export function validateReview(
  req: Request,
  res: Response,
  next: NextFunction
): void {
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

  next();
}
